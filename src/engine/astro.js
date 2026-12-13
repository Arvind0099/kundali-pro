// Astronomical core: sidereal planet positions, lagna, houses, rise/set.
import * as A from 'astronomy-engine';

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;
export const norm = (x) => ((x % 360) + 360) % 360;
export const DAY = 86400000;
/** signed shortest difference a-b in (-180,180] */
export const diff = (a, b) => { let d = norm(a - b); return d > 180 ? d - 360 : d; };
/** angular separation 0..180 */
export const sep = (a, b) => Math.abs(diff(a, b));

const AYANAMSA = {
  lahiri: { t0: 2435553.5, a0: 23.250182778 - 0.004658035, label: 'Lahiri (Chitrapaksha)' },
  kp: { t0: 2415020.0, a0: 22.363889, label: 'Krishnamurti (KP)' },
  raman: { t0: 2415020.0, a0: 21.014444, label: 'B.V. Raman' },
};
// Lieske (IAU 1976) general precession in longitude, arcsec
const pA = (T) => 5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T;

export function ayanamsa(jde, kind = 'lahiri') {
  const a = AYANAMSA[kind] || AYANAMSA.lahiri;
  const T = (jde - 2451545) / 36525;
  const T0 = (a.t0 - 2451545) / 36525;
  return a.a0 + (pA(T) - pA(T0)) / 3600;
}
export const ayanamsaLabel = (k) => (AYANAMSA[k] || AYANAMSA.lahiri).label;

export const astroTime = (date) => A.MakeTime(date instanceof Date ? date : new Date(date));
export const jdUT = (date) => date.getTime() / DAY + 2440587.5;

/** context for a moment: nutation, obliquity, ayanamsa */
export function frame(time, ayanKind) {
  const tilt = A.e_tilt(time);
  const jde = time.tt + 2451545;
  return { time, jde, dpsi: tilt.dpsi / 3600, eps: tilt.tobl, epsMean: tilt.mobl, ayan: ayanamsa(jde, ayanKind) };
}

const BODY = { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn' };

/** tropical apparent position, true ecliptic & equinox of date */
function tropical(pid, time) {
  if (pid === 'Mo') { const m = A.EclipticGeoMoon(time); return { lon: m.lon, lat: m.lat, dist: m.dist }; }
  if (pid === 'Su') { const s = A.SunPosition(time); return { lon: s.elon, lat: s.elat, dist: s.vec.Length() }; }
  const v = A.GeoVector(BODY[pid], time, true);
  const e = A.Ecliptic(v);
  return { lon: e.elon, lat: e.elat, dist: v.Length() };
}

function nodeLon(jde, type) {
  const T = (jde - 2451545) / 36525;
  let om = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441 - (T * T * T * T) / 60616000;
  if (type === 'true') {
    const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * D2R;
    const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * D2R;
    const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * D2R;
    const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * D2R;
    om += -1.4979 * Math.sin(2 * (D - F)) - 0.15 * Math.sin(M) - 0.1226 * Math.sin(2 * D) + 0.1176 * Math.sin(2 * F) + 0.0801 * Math.sin(2 * (Mp - F));
  }
  return norm(om); // mean equinox of date
}

/** sidereal longitude of a graha at a given time (degrees) */
export function siderealLon(pid, date, ayanKind = 'lahiri', nodeType = 'mean') {
  const time = astroTime(date);
  const f = frame(time, ayanKind);
  if (pid === 'Ra' || pid === 'Ke') {
    const r = norm(nodeLon(f.jde, nodeType) - f.ayan);
    return pid === 'Ra' ? r : norm(r + 180);
  }
  return norm(tropical(pid, time).lon - f.dpsi - f.ayan);
}

/** fast sidereal longitude for slow-planet scanning (no light-time iteration) */
export function siderealLonFast(pid, date, ayanKind = 'lahiri') {
  const time = astroTime(date);
  const jde = time.tt + 2451545;
  if (pid === 'Ra' || pid === 'Ke') {
    const r = norm(nodeLon(jde, 'mean') - ayanamsa(jde, ayanKind));
    return pid === 'Ra' ? r : norm(r + 180);
  }
  if (pid === 'Su' || pid === 'Mo') return siderealLon(pid, date, ayanKind);
  const p = A.HelioVector(BODY[pid], time);
  const e = A.HelioVector('Earth', time);
  const v = new A.Vector(p.x - e.x, p.y - e.y, p.z - e.z, time);
  const ec = A.Ecliptic(v);
  const tilt = A.e_tilt(time);
  return norm(ec.elon - tilt.dpsi / 3600 - ayanamsa(jde, ayanKind));
}

/** Full planetary state for all nine grahas */
export function grahaPositions(date, ayanKind = 'lahiri', nodeType = 'mean') {
  const time = astroTime(date);
  const f = frame(time, ayanKind);
  const t1 = astroTime(new Date(date.getTime() - DAY / 2));
  const t2 = astroTime(new Date(date.getTime() + DAY / 2));
  const f1 = frame(t1, ayanKind), f2 = frame(t2, ayanKind);
  const out = {};
  for (const pid of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa']) {
    const p = tropical(pid, time);
    const a = tropical(pid, t1).lon - f1.dpsi - f1.ayan;
    const b = tropical(pid, t2).lon - f2.dpsi - f2.ayan;
    const lon = norm(p.lon - f.dpsi - f.ayan);
    const speed = diff(b, a); // deg/day
    // declination from tropical (sayana) coordinates, used by Ayana bala
    const l = p.lon * D2R, bt = p.lat * D2R, e = f.eps * D2R;
    const dec = Math.asin(Math.sin(bt) * Math.cos(e) + Math.cos(bt) * Math.sin(e) * Math.sin(l)) * R2D;
    out[pid] = { lon, lat: p.lat, dist: p.dist, speed, dec, tropLon: p.lon };
  }
  const rahu = norm(nodeLon(f.jde, nodeType) - f.ayan);
  const rahu1 = norm(nodeLon(f1.jde, nodeType) - f1.ayan), rahu2 = norm(nodeLon(f2.jde, nodeType) - f2.ayan);
  const ns = diff(rahu2, rahu1);
  out.Ra = { lon: rahu, lat: 0, dist: 0, speed: ns, dec: 0 };
  out.Ke = { lon: norm(rahu + 180), lat: 0, dist: 0, speed: ns, dec: 0 };
  // heliocentric longitudes for cheshta bala (true equinox of date)
  const earthHelio = A.EclipticLongitude('Earth', time);
  for (const pid of ['Ma', 'Me', 'Ju', 'Ve', 'Sa']) out[pid].helioLon = A.EclipticLongitude(BODY[pid], time);
  out.Su.helioLon = norm(earthHelio + 180);
  return { planets: out, frame: f };
}

/** Ascendant and MC (sidereal) for date/place */
export function lagnaMc(date, lat, lon, ayanKind = 'lahiri') {
  const time = astroTime(date);
  const f = frame(time, ayanKind);
  const gast = A.SiderealTime(time); // hours, apparent
  const ramc = norm(gast * 15 + lon);
  const r = ramc * D2R, e = f.eps * D2R, p = lat * D2R;
  const asc = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(p) * Math.sin(e))) * R2D;
  const mc = Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) * R2D;
  return {
    asc: norm(asc - f.dpsi - f.ayan),
    mc: norm(mc - f.dpsi - f.ayan),
    ramc, lst: ramc / 15, gast,
  };
}

/** Sripati bhava madhya (Porphyry trisection) + sandhis */
export function sripatiBhavas(asc, mc) {
  const ic = norm(mc + 180), dsc = norm(asc + 180);
  const m = new Array(12);
  m[0] = asc; m[3] = ic; m[6] = dsc; m[9] = mc;
  const tri = (from, to, i1, i2) => { const d = norm(to - from); m[i1] = norm(from + d / 3); m[i2] = norm(from + (2 * d) / 3); };
  tri(asc, ic, 1, 2); tri(ic, dsc, 4, 5); tri(dsc, mc, 7, 8); tri(mc, asc, 10, 11);
  const sandhi = m.map((v, i) => { const prev = m[(i + 11) % 12]; return norm(prev + norm(v - prev) / 2); }); // start of bhava i
  return { madhya: m, sandhi };
}
export function bhavaOf(lon, sandhi) {
  for (let i = 0; i < 12; i++) {
    const s = sandhi[i], e = sandhi[(i + 1) % 12];
    if (norm(lon - s) < norm(e - s)) return i + 1;
  }
  return 1;
}

export function observer(lat, lon) { return new A.Observer(lat, lon, 0); }

export function riseSet(body, obs, dir, start, limit) {
  try { const t = A.SearchRiseSet(body, obs, dir, astroTime(start), limit); return t ? t.date : null; } catch { return null; }
}

/** the sunrise at/before the moment, the sunset after it, and the next sunrise */
export function solarDay(date, lat, lon) {
  const obs = observer(lat, lon);
  const sr0 = riseSet('Sun', obs, +1, date, -1.2);
  if (!sr0) return null;
  const ss0 = riseSet('Sun', obs, -1, sr0, 1.2);
  const sr1 = riseSet('Sun', obs, +1, new Date(sr0.getTime() + 60000), 1.5);
  if (!ss0 || !sr1) return null;
  return { sunrise: sr0, sunset: ss0, nextSunrise: sr1, isDay: date < ss0 };
}

export function moonPhaseSearch(targetLon, start, limitDays) {
  try { const t = A.SearchMoonPhase(targetLon, astroTime(start), limitDays); return t ? t.date : null; } catch { return null; }
}

/** Sun hour angle in degrees (-180..180) for nathonnatha bala */
export function sunHourAngle(date, lon) {
  const time = astroTime(date);
  const v = A.GeoVector('Sun', time, true);
  const eq = A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time), v));
  const lst = norm(A.SiderealTime(time) * 15 + lon);
  return diff(lst, eq.ra * 15);
}

export function sunTimeOfLongitude(targetSid, approx, ayanKind) {
  // Newton iteration for the moment the sidereal Sun reaches targetSid (near approx)
  let t = approx.getTime();
  for (let i = 0; i < 6; i++) {
    const l = siderealLon('Su', new Date(t), ayanKind);
    const d = diff(targetSid, l);
    t += (d / 0.9856) * DAY;
    if (Math.abs(d) < 1e-5) break;
  }
  return new Date(t);
}

/** Generic time search for moon-based quantities using Newton steps */
export function solveMoment(fn, target, approx, rate) {
  let t = approx.getTime();
  for (let i = 0; i < 8; i++) {
    const d = diff(target, fn(new Date(t)));
    t += (d / rate) * DAY;
    if (Math.abs(d) < 1e-4) break;
  }
  return new Date(t);
}

/** Placidus house cusps (sidereal, chosen ayanamsa) — used by the KP system */
export function placidusCusps(date, lat, lon, ayanKind = 'kp') {
  const time = astroTime(date);
  const f = frame(time, ayanKind);
  const ramc = norm(A.SiderealTime(time) * 15 + lon);
  const e = f.eps * D2R, phi = lat * D2R;
  const raToLon = (ra) => norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(e)) * R2D);
  const dsa = (lam) => {
    const dec = Math.asin(Math.sin(e) * Math.sin(lam * D2R));
    const x = -Math.tan(phi) * Math.tan(dec);
    return Math.acos(Math.max(-1, Math.min(1, x))) * R2D;
  };
  const solve = (fn) => {
    let ra = norm(fn(90));
    for (let i = 0; i < 40; i++) {
      const nra = norm(fn(dsa(raToLon(ra))));
      if (Math.abs(diff(nra, ra)) < 1e-8) { ra = nra; break; }
      ra = nra;
    }
    return raToLon(ra);
  };
  const r = ramc * D2R;
  const asc = norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(phi) * Math.sin(e))) * R2D);
  const mc = norm(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) * R2D);
  const c = new Array(12);
  c[0] = asc; c[9] = mc;
  c[10] = solve((D) => ramc + D / 3);
  c[11] = solve((D) => ramc + (2 * D) / 3);
  c[1] = solve((D) => ramc + 180 - (2 * (180 - D)) / 3);
  c[2] = solve((D) => ramc + 180 - (180 - D) / 3);
  for (const [a, b] of [[3, 9], [4, 10], [5, 11], [6, 0], [7, 1], [8, 2]]) c[a] = norm(c[b] + 180);
  return c.map((x) => norm(x - f.dpsi - f.ayan));
}
