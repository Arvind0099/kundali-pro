// Gochar (transit) depth: Vedha, Kakshya (Ashtakavarga sub-divisions), transit hits over natal points,
// a 30-day Shubh-din calendar (Tara + Chandra bala) and today's Panchang.
import { PLANETS, SIGNS, NAKSHATRAS, NAK_LEN, VARAS } from './constants.js';
import { norm, diff, DAY, siderealLon, siderealLonFast } from './astro.js';
import { computePanchang } from './panchang.js';
import { TARAS } from './advanced.js';

const nm = (p) => PLANETS[p].en;
const GOOD = { Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11], Ra: [3, 6, 11], Ke: [3, 6, 11] };
// Vedha (obstruction) houses from the Moon, per Phaladeepika: good house -> vedha house
const VEDHA = {
  Su: { 3: 9, 6: 12, 10: 4, 11: 5 }, Mo: { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 }, Ma: { 3: 12, 6: 9, 11: 5 },
  Me: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 }, Ju: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 },
  Ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 6, 12: 3 }, Sa: { 3: 12, 6: 9, 11: 5 }, Ra: { 3: 12, 6: 9, 11: 5 }, Ke: { 3: 12, 6: 9, 11: 5 },
};
const NO_VEDHA = [['Su', 'Sa'], ['Mo', 'Me']];
const KAKSHYA = ['Sa', 'Ju', 'Ma', 'Su', 'Ve', 'Me', 'Mo', 'La'];

export function transitDepth(k) {
  const T = k.transit.planets;
  const byId = Object.fromEntries(T.map((t) => [t.id, t]));
  return T.map((t) => {
    let vedha = null;
    if (GOOD[t.id].includes(t.houseFromMoon)) {
      const vh = VEDHA[t.id][t.houseFromMoon];
      const blockers = T.filter((o) => o.id !== t.id && o.houseFromMoon === vh && !NO_VEDHA.some(([a, b]) => (a === t.id && b === o.id) || (b === t.id && a === o.id)));
      if (blockers.length) vedha = { house: vh, by: blockers.map((o) => o.id) };
    }
    let kakshya = null;
    if (k.ashtakavarga.prastara[t.id]) {
      const deg = t.lon % 30;
      const idx = Math.floor(deg / 3.75);
      const lord = KAKSHYA[idx];
      const bindu = k.ashtakavarga.prastara[t.id][lord][t.sign] === 1;
      kakshya = { index: idx + 1, lord, bindu, from: idx * 3.75, to: (idx + 1) * 3.75, bav: k.ashtakavarga.bav[t.id][t.sign] };
    }
    const net = t.favourable && !vedha ? (kakshya && !kakshya.bindu ? 'Good (weak kakshya)' : 'Good') : t.favourable && vedha ? 'Blocked by vedha' : kakshya && kakshya.bindu ? 'Tough (eased by kakshya)' : 'Tough';
    return { id: t.id, vedha, kakshya, net };
  });
}

const POINT_TXT = { La: 'health, body and self-direction', Su: 'father, authority, career standing and ego', Mo: 'mind, mother, emotions and home', Ma: 'energy, siblings, property and courage', Me: 'intellect, studies, trade and communication', Ju: 'wisdom, children, wealth and mentors', Ve: 'love, spouse, comforts and finances', Sa: 'career, discipline, longevity and duties', BB: 'destiny — a key life-event trigger (Bhrigu Bindu)' };
const TRANS_TXT = { Ju: 'expansion, blessings and opportunities for', Sa: 'tests, responsibility and restructuring of', Ra: 'intensity, ambition, confusion or sudden events around', Ke: 'detachment, losses that liberate, or spiritual insight around' };

/** dates when slow planets cross natal points within the next `years` */
export function transitHits(k, years = 5) {
  const ayan = k.input.ayanamsa;
  const start = k.meta.computedAt, end = start + years * 365.25 * DAY;
  const pts = { La: k.lagna.lon, Su: k.planets.Su.lon, Mo: k.planets.Mo.lon, Ma: k.planets.Ma.lon, Me: k.planets.Me.lon, Ju: k.planets.Ju.lon, Ve: k.planets.Ve.lon, Sa: k.planets.Sa.lon };
  const bb = k.advanced?.special?.points?.find((p) => p.name === 'Bhrigu Bindu');
  if (bb) pts.BB = bb.lon;
  const out = [];
  for (const p of ['Ju', 'Sa', 'Ra', 'Ke']) {
    const f = (t) => siderealLonFast(p, new Date(t), ayan);
    const step = p === 'Ju' ? 4 * DAY : 6 * DAY;
    let t0 = start, l0 = f(t0);
    while (t0 < end) {
      const t1 = Math.min(end, t0 + step), l1 = f(t1);
      for (const [key, lon] of Object.entries(pts)) {
        const d0 = diff(l0, lon), d1 = diff(l1, lon);
        if (Math.abs(d0) < 10 && Math.abs(d1) < 10 && (d0 === 0 || Math.sign(d0) !== Math.sign(d1))) {
          let a = t0, b = t1;
          for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (Math.sign(diff(f(m), lon)) === Math.sign(d0)) a = m; else b = m; }
          const retro = p === 'Ra' || p === 'Ke' ? false : diff(l1, l0) < 0;
          out.push({ planet: p, point: key, at: (a + b) / 2, retro, text: `${nm(p)} transits over natal ${key === 'La' ? 'Lagna' : key === 'BB' ? 'Bhrigu Bindu' : nm(key)} (${SIGNS[Math.floor(lon / 30)].en} ${(lon % 30).toFixed(1)}°) — ${TRANS_TXT[p]} ${POINT_TXT[key]}.` });
        }
      }
      t0 = t1; l0 = l1;
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** next `days` days rated by Tara bala + Chandra bala (+ rikta tithi) */
export function shubhDays(k, days = 30) {
  const ayan = k.input.ayanamsa, tz = k.input.tz;
  const natalNak = Math.floor(k.planets.Mo.lon / NAK_LEN), natalSign = k.planets.Mo.sign;
  const now = new Date(k.meta.computedAt + tz * 3600000);
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12) - tz * 3600000; // local noon today
  const out = [];
  for (let i = 0; i < days; i++) {
    const t = base + i * DAY;
    const mo = siderealLon('Mo', new Date(t), ayan), su = siderealLon('Su', new Date(t), ayan);
    const nak = Math.floor(mo / NAK_LEN);
    const c = ((nak - natalNak + 27) % 27) + 1;
    const tara = (c - 1) % 9;
    const cb = ((Math.floor(mo / 30) - natalSign + 12) % 12) + 1;
    const cbGood = [1, 3, 6, 7, 10, 11].includes(cb);
    const tithi = Math.floor(norm(mo - su) / 12) % 15 + 1;
    const rikta = [4, 9, 14].includes(tithi);
    const tg = TARAS[tara].good;
    let score = (tg === true ? 1 : tg === false ? -1 : 0) + (cbGood ? 1 : -1) - (rikta ? 0.5 : 0);
    const wd = new Date(t + tz * 3600000).getUTCDay();
    out.push({ t, nakshatra: NAKSHATRAS[nak].en, nakHi: NAKSHATRAS[nak].hi, tara: TARAS[tara].name, taraGood: tg, chandra: cb, chandraGood: cbGood, rikta, janma: tara === 0, weekday: VARAS[wd].en, weekdayHi: VARAS[wd].hi, rating: score >= 1.5 ? 'Shubh' : score >= 0 ? 'Madhyam' : 'Ashubh' });
  }
  return out;
}

export function todayPanchang(k) {
  const T = Object.fromEntries(k.transit.planets.map((t) => [t.id, t]));
  try {
    return computePanchang({ date: new Date(k.transit.at), lat: k.input.lat, lon: k.input.lon, tz: k.input.tz, sunLon: T.Su.lon, moonLon: T.Mo.lon, ayanKind: k.input.ayanamsa });
  } catch { return null; }
}
