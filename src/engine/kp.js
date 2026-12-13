// Krishnamurti Paddhati (KP): Placidus cusps with KP ayanamsa, star/sub lords, 4-level significators, ruling planets
import { SIGNS, NAKSHATRAS, NAK_LEN, PLANET_IDS, DASHA_ORDER, DASHA_YEARS } from './constants.js';
import { norm, placidusCusps, ayanamsa } from './astro.js';

export function kpLordsOf(lon) {
  const n = Math.floor(lon / NAK_LEN);
  const star = DASHA_ORDER[n % 9];
  const walk = (startLord, span, offset) => {
    const i0 = DASHA_ORDER.indexOf(startLord);
    let acc = 0;
    for (let k = 0; k < 9; k++) {
      const L = DASHA_ORDER[(i0 + k) % 9];
      const w = (span * DASHA_YEARS[L]) / 120;
      if (offset < acc + w || k === 8) return { lord: L, start: acc, span: w };
      acc += w;
    }
  };
  const sub = walk(star, NAK_LEN, lon - n * NAK_LEN);
  const ss = walk(sub.lord, sub.span, lon - n * NAK_LEN - sub.start);
  return { sign: SIGNS[Math.floor(lon / 30)].lord, star, sub: sub.lord, subsub: ss.lord };
}

export function kpSystem(k) {
  const I = k.input;
  const date = new Date(k.meta.utc);
  const jde = k.meta.jd + 69.2 / 86400; // ≈ TT
  const shift = ayanamsa(jde, I.ayanamsa) - ayanamsa(jde, 'kp');
  const cusps = placidusCusps(date, I.lat, I.lon, 'kp');
  const inHouse = (lon) => { for (let i = 0; i < 12; i++) { const s = cusps[i], e = cusps[(i + 1) % 12]; if (norm(lon - s) < norm(e - s)) return i + 1; } return 1; };
  const planets = {};
  for (const p of PLANET_IDS) {
    const lon = norm(k.planets[p].lon + shift);
    planets[p] = { lon, signName: SIGNS[Math.floor(lon / 30)].en, deg: lon % 30, nakName: NAKSHATRAS[Math.floor(lon / NAK_LEN)].en, house: inHouse(lon), ...kpLordsOf(lon) };
  }
  const cuspRows = cusps.map((lon, i) => ({ house: i + 1, lon, signName: SIGNS[Math.floor(lon / 30)].en, deg: lon % 30, nakName: NAKSHATRAS[Math.floor(lon / NAK_LEN)].en, ...kpLordsOf(lon) }));
  // occupants and owners
  const occupants = Array.from({ length: 12 }, (_, i) => PLANET_IDS.filter((p) => planets[p].house === i + 1));
  const owners = cuspRows.map((c) => c.sign);
  const inStarOf = (q) => PLANET_IDS.filter((p) => planets[p].star === q);
  const houses = cuspRows.map((c, i) => {
    const B = occupants[i];
    const A = [...new Set(B.flatMap(inStarOf))];
    const D = [owners[i]];
    const C = inStarOf(owners[i]);
    return { house: i + 1, A, B, C, D };
  });
  // node agency: Rahu/Ketu signify what their sign lord and conjoined planets signify
  const sigOf = (p) => {
    const s = new Set();
    houses.forEach((h) => { if (h.A.includes(p) || h.B.includes(p) || h.C.includes(p) || h.D.includes(p)) s.add(h.house); });
    return s;
  };
  const planetSig = {};
  for (const p of PLANET_IDS) planetSig[p] = sigOf(p);
  // nodes act as agents of their sign lord (and star lord)
  const base = Object.fromEntries(PLANET_IDS.map((p) => [p, new Set(planetSig[p])]));
  for (const n of ['Ra', 'Ke']) {
    base[planets[n].sign].forEach((h) => planetSig[n].add(h));
    if (!['Ra', 'Ke'].includes(planets[n].star)) base[planets[n].star].forEach((h) => planetSig[n].add(h));
  }
  const significations = Object.fromEntries(PLANET_IDS.map((p) => [p, [...planetSig[p]].sort((a, b) => a - b)]));
  // ruling planets at the moment of birth
  const mo = planets.Mo, asc = cuspRows[0];
  const ruling = [
    ['Day lord', k.panchang.vara.lord], ['Lagna sign lord', asc.sign], ['Lagna star lord', asc.star], ['Lagna sub lord', asc.sub],
    ['Moon sign lord', mo.sign], ['Moon star lord', mo.star], ['Moon sub lord', mo.sub],
  ];
  return { ayanamsa: ayanamsa(jde, 'kp'), cusps: cuspRows, planets, houses, significations, ruling, rulingSet: [...new Set(ruling.map((r) => r[1]))] };
}
