// Varshphal (annual horoscope): Tajika Varsha Pravesh chart, Muntha, Varsheshwar, plus a
// month-by-month forecast built from natal Vimshottari dasha + Gochar from the Moon + Ashtakavarga.
import * as A from 'astronomy-engine';
import { PLANETS, SIGNS, HOUSES, PLANET_IDS, GEMS } from './constants.js';
import { norm, DAY, grahaPositions, lagnaMc, siderealLonFast, siderealLon, sunTimeOfLongitude } from './astro.js';
import { currentChain } from './dasha.js';
import { dignity } from './strength.js';
import { planetQuality, qualityLabel } from './report.js';
import { GOCHAR, MUNTHA_HOUSE, YEAR_LORD } from './texts2.js';
import { patyayini } from './deep.js';

const nm = (p) => PLANETS[p].en;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GOOD = { Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11], Ra: [3, 6, 11], Ke: [3, 6, 11] };
const W = { Sa: 3, Ju: 3, Ra: 1.5, Ke: 1, Ma: 1.5, Su: 1, Ve: 1, Me: 0.7 };
const MOVERS = ['Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Ra', 'Ke'];

const AREAS = [
  { key: 'career', label: 'Career & Work', hi: 'करियर व कार्य', houses: [10, 11, 6], dGood: [10, 11, 1, 9, 6], dBad: [8, 12], natal: 'Career', themes: 'work, promotion and recognition' },
  { key: 'finance', label: 'Money & Finance', hi: 'धन व वित्त', houses: [2, 11, 12], dGood: [2, 11, 9, 5], dBad: [12, 8, 6], natal: 'Wealth', themes: 'income, savings and investments' },
  { key: 'love', label: 'Love & Marriage', hi: 'प्रेम व विवाह', houses: [7, 5, 1], dGood: [7, 5, 2, 11], dBad: [6, 8, 12], natal: 'Marriage', themes: 'relationships, engagement/marriage and partnerships' },
  { key: 'health', label: 'Health', hi: 'स्वास्थ्य', houses: [1, 6, 8], dGood: [1], dBad: [6, 8, 12], natal: 'Health', themes: 'energy, immunity and wellbeing' },
  { key: 'family', label: 'Family & Home', hi: 'परिवार व घर', houses: [4, 2], dGood: [4, 2], dBad: [8, 12], natal: 'Property', themes: 'home, mother, property and family harmony' },
  { key: 'learning', label: 'Education & Travel', hi: 'शिक्षा व यात्रा', houses: [5, 9, 3, 12], dGood: [4, 5, 9, 3, 12], dBad: [8], natal: 'Education', themes: 'studies, exams, travel and luck' },
];

function praveshFor(k, age) {
  const bd = new Date(k.meta.utc);
  const approx = new Date(Date.UTC(bd.getUTCFullYear() + age, bd.getUTCMonth(), bd.getUTCDate(), bd.getUTCHours(), bd.getUTCMinutes()));
  return sunTimeOfLongitude(k.planets.Su.lon, approx, k.input.ayanamsa).getTime();
}

export function currentAge(k, nowMs) {
  let age = Math.floor((nowMs - k.meta.utc) / (365.2422 * DAY));
  if (age < 0) return 0;
  if (age > 0 && praveshFor(k, age) > nowMs) age--;
  else if (praveshFor(k, age + 1) <= nowMs) age++;
  return age;
}

function segments(pid, t0, t1, ayan) {
  const f = (t) => Math.floor(siderealLonFast(pid, new Date(t), ayan) / 30);
  const out = [];
  const step = pid === 'Ma' ? 3 * DAY : 6 * DAY;
  let t = t0, s = f(t), segStart = t0;
  while (t < t1) {
    const t2 = Math.min(t + step, t1);
    const s2 = f(t2);
    if (s2 !== s) {
      let a = t, b = t2;
      for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (f(m) === s) a = m; else b = m; }
      out.push({ sign: s, s: segStart, e: b, ingress: segStart > t0 });
      segStart = b; s = s2;
    }
    t = t2;
  }
  out.push({ sign: s, s: segStart, e: t1, ingress: segStart > t0 });
  return out;
}

function eclipses(t0, t1, ayan) {
  const out = [];
  try {
    let le = A.SearchLunarEclipse(new Date(t0));
    while (le && le.peak.date.getTime() < t1) { out.push({ type: 'Lunar', kind: le.kind, at: le.peak.date.getTime() }); le = A.NextLunarEclipse(le.peak); }
    let se = A.SearchGlobalSolarEclipse(new Date(t0));
    while (se && se.peak.date.getTime() < t1) { out.push({ type: 'Solar', kind: se.kind, at: se.peak.date.getTime() }); se = A.NextGlobalSolarEclipse(se.peak); }
  } catch { /* ignore */ }
  return out.map((e) => ({ ...e, sign: Math.floor(siderealLon(e.type === 'Lunar' ? 'Mo' : 'Su', new Date(e.at), ayan) / 30) })).sort((a, b) => a.at - b.at);
}

export function varshphal(k, age) {
  const I = k.input, tz = I.tz;
  const fmt = (ms) => { const d = new Date(ms + tz * 3600000); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const fmtDM = (ms) => { const d = new Date(ms + tz * 3600000); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
  const mLabel = (m) => `${fmtDM(m.s)} – ${fmt(m.e)}`;
  const fmtMY = (ms) => { const d = new Date(ms + tz * 3600000); return `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const t0 = praveshFor(k, age), t1 = praveshFor(k, age + 1);
  const pravesh = new Date(t0);
  const moonSign = k.planets.Mo.sign, lag = k.lagna.sign;
  const hMoon = (s) => ((s - moonSign + 12) % 12) + 1;
  const hLag = (s) => ((s - lag + 12) % 12) + 1;
  const q = (p) => planetQuality(k, p);

  // ---- Varsha Pravesh chart (solar return at birthplace)
  const { planets: R } = grahaPositions(pravesh, I.ayanamsa, I.node);
  const LM = lagnaMc(pravesh, I.lat, I.lon, I.ayanamsa);
  const vl = Math.floor(LM.asc / 30);
  const vs = Object.fromEntries(PLANET_IDS.map((p) => [p, Math.floor(R[p].lon / 30)]));
  const chart = {};
  for (const p of PLANET_IDS) chart[p] = { lon: R[p].lon, sign: vs[p], deg: R[p].lon % 30, house: ((vs[p] - vl + 12) % 12) + 1, retro: p === 'Ra' || p === 'Ke' ? true : R[p].speed < 0, dignity: dignity(p, vs[p], R[p].lon % 30, vs, true) };
  const muntha = (lag + age) % 12;
  const munthaHouse = ((muntha - vl + 12) % 12) + 1;
  const munthaGood = [1, 2, 3, 5, 9, 10, 11].includes(munthaHouse);
  const isDay = norm(R.Su.lon - LM.asc) >= 180;
  const cand = [['Muntha lord', SIGNS[muntha].lord], ['Janma lagna lord', SIGNS[lag].lord], ['Varsha lagna lord', SIGNS[vl].lord], [isDay ? 'Dinapati (Sun-sign lord, day return)' : 'Ratripati (Moon-sign lord, night return)', SIGNS[isDay ? vs.Su : vs.Mo].lord]];
  const roles = {};
  cand.forEach(([r, p]) => (roles[p] = roles[p] ? `${roles[p]}, ${r}` : r));
  const str = (p) => chart[p].dignity.score + ([1, 3, 5, 7, 9, 11].includes(chart[p].house) ? 1.5 : [4, 10].includes(chart[p].house) ? 0.5 : 0) + ([1, 4, 7, 10].includes(chart[p].house) ? 1 : [6, 8, 12].includes(chart[p].house) ? -1 : 0);
  const officers = Object.keys(roles).map((p) => ({ planet: p, roles: roles[p], strength: str(p) })).sort((a, b) => b.strength - a.strength);
  const yl = officers[0];
  const ylStrong = yl.strength >= 4.5, ylWeak = yl.strength < 2.5;

  // ---- slow & medium transits over the year
  const segs = {};
  for (const p of ['Ma', 'Ju', 'Sa', 'Ra']) segs[p] = segments(p, t0, t1, I.ayanamsa).map((g) => ({ ...g, p, houseFromMoon: hMoon(g.sign), houseFromLagna: hLag(g.sign), frac: (g.e - g.s) / (t1 - t0) }));
  segs.Ke = segs.Ra.map((g) => { const s = (g.sign + 6) % 12; return { ...g, p: 'Ke', sign: s, houseFromMoon: hMoon(s), houseFromLagna: hLag(s) }; });
  const signAt = (p, t) => { if (segs[p]) { const g = segs[p].find((x) => t >= x.s && t < x.e) || segs[p][segs[p].length - 1]; return g.sign; } return Math.floor(siderealLonFast(p, new Date(t), I.ayanamsa) / 30); };

  const mergedSegs = (p) => {
    const by = new Map();
    for (const g of segs[p]) { const m = by.get(g.sign); if (m) { m.frac += g.frac; m.parts.push(g); } else by.set(g.sign, { ...g, parts: [g] }); }
    return [...by.values()].map((m) => ({ ...m, span: m.parts.map((g) => (g.s <= t0 && g.e >= t1 ? 'all year' : g.s <= t0 ? `until ${fmtMY(g.e)}` : g.e >= t1 ? `from ${fmtMY(g.s)}` : `${fmtMY(g.s)}–${fmtMY(g.e)}`)).join(' & ') }));
  };

  // ---- dasha periods in the year
  const ads = [];
  for (const md of k.dasha.vimshottari.periods) for (const ad of md.sub) {
    if (ad.e <= t0 || ad.s >= t1) continue;
    ads.push({ md: md.lord, ad: ad.lord, s: ad.s, e: ad.e, frac: (Math.min(ad.e, t1) - Math.max(ad.s, t0)) / (t1 - t0), quality: q(ad.lord), pds: ad.sub.filter((x) => x.e > t0 && x.s < t1).map((x) => ({ lord: x.lord, s: x.s, e: x.e })) });
  }

  // ---- months
  const months = [];
  for (let m = 0; m < 12; m++) {
    const s = t0 + (m * (t1 - t0)) / 12, e = t0 + ((m + 1) * (t1 - t0)) / 12, mid = (s + e) / 2;
    let raw = 0;
    const goods = [], bads = [];
    for (const p of MOVERS) {
      const sg = signAt(p, mid), h = hMoon(sg);
      const good = GOOD[p].includes(h);
      let f = good ? 1 : -1;
      const bav = k.ashtakavarga.bav[p];
      if (bav) f += (bav[sg] - 4) * 0.12;
      raw += W[p] * f;
      (good ? goods : bads).push({ p, h, sign: sg, w: W[p] * Math.abs(f), text: `${nm(p)} in ${ord(h)} from Moon (${SIGNS[sg].en}): ${GOCHAR[p][h - 1]}` });
    }
    const chain = currentChain(k.dasha.vimshottari.periods, mid);
    const dq = chain.length >= 3 ? q(chain[1].lord) * 0.6 + q(chain[2].lord) * 0.4 : 0;
    raw += dq * 4;
    const score = Math.round(clamp(50 + raw * 3.2, 8, 95));
    const events = [];
    for (const p of ['Ma', 'Ju', 'Sa', 'Ra']) for (const g of segs[p]) if (g.ingress && g.s >= s && g.s < e) events.push({ at: g.s, text: `${nm(p)} enters ${SIGNS[g.sign].en} (${ord(g.houseFromMoon)} from Moon) on ${fmt(g.s)}` });
    for (const a of ads) {
      if (a.s >= s && a.s < e) events.push({ at: a.s, text: `${nm(a.md)}–${nm(a.ad)} Antardasha begins ${fmt(a.s)}` });
      for (const pd of a.pds) if (pd.s >= s && pd.s < e) events.push({ at: pd.s, text: `Pratyantar of ${nm(pd.lord)} from ${fmt(pd.s)}` });
    }
    const fast = (x) => ['Su', 'Ma', 'Ve', 'Me'].includes(x.p);
    months.push({
      index: m + 1, s, e, score, label: score >= 68 ? 'Excellent' : score >= 55 ? 'Good' : score >= 42 ? 'Mixed' : 'Challenging',
      dasha: chain.map((c) => c.lord),
      highlights: goods.filter(fast).sort((a, b) => b.w - a.w).slice(0, 2).map((x) => x.text),
      cautions: bads.filter(fast).sort((a, b) => (b.p === 'Ma' && [1, 8].includes(b.h) ? 9 : b.w) - (a.p === 'Ma' && [1, 8].includes(a.h) ? 9 : a.w)).slice(0, 2).map((x) => x.text),
      events: events.sort((a, b) => a.at - b.at).map((x) => x.text),
    });
  }

  // ---- life areas for the year
  const natal = Object.fromEntries(k.lifeAreas.map((a) => [a.label, a.score]));
  const areas = AREAS.map((ar) => {
    let c = 0;
    const pts = [];
    for (const p of ['Ju', 'Sa', 'Ra', 'Ke']) for (const g of mergedSegs(p)) {
      if (g.frac < 0.08) continue;
      const span = g.span;
      if (ar.houses.includes(g.houseFromMoon) || ar.houses.includes(g.houseFromLagna)) {
        const good = GOOD[p].includes(g.houseFromMoon);
        const wt = { Ju: 1.2, Sa: 1.2, Ra: 0.7, Ke: 0.5 }[p] * g.frac;
        c += good ? wt : -wt;
        pts.push({ w: wt, tone: good ? 'good' : 'bad', text: `${nm(p)} in ${SIGNS[g.sign].en} — your ${ord(g.houseFromLagna)} house, ${ord(g.houseFromMoon)} from Moon (${span}): ${GOCHAR[p][g.houseFromMoon - 1]}.` });
      }
      if (p === 'Ju') {
        const asp = [4, 6, 8].map((n) => ((g.houseFromLagna + n - 1) % 12) + 1).filter((h) => ar.houses.slice(0, 2).includes(h));
        if (asp.length) { c += 0.5 * g.frac; pts.push({ w: 0.5 * g.frac, tone: 'good', text: `Jupiter's aspect on your ${asp.map(ord).join(' & ')} house (${span}) brings support and protection for ${ar.themes}.` }); }
      }
      if (p === 'Sa') {
        const asp = [2, 6, 9].map((n) => ((g.houseFromLagna + n - 1) % 12) + 1).filter((h) => ar.houses.slice(0, 1).includes(h));
        if (asp.length) { c -= 0.3 * g.frac; pts.push({ w: 0.3 * g.frac, tone: 'bad', text: `Saturn's aspect on your ${asp.map(ord).join(' & ')} house (${span}): progress in ${ar.themes} comes slowly through discipline.` }); }
      }
    }
    for (const a of ads) {
      const act = [...k.planets[a.ad].lordOf, k.planets[a.ad].house];
      const gd = act.filter((h) => ar.dGood.includes(h)), bd = act.filter((h) => ar.dBad.includes(h));
      if (!gd.length && !bd.length) continue;
      const v = (gd.length ? (0.5 + a.quality) * 1.1 : 0) - (bd.length ? 0.6 : 0);
      c += v * a.frac;
      const when = `${fmtMY(Math.max(a.s, t0))} – ${fmtMY(Math.min(a.e, t1))}`;
      pts.push({ w: Math.abs(v) * a.frac + 0.2, tone: v > 0.15 ? 'good' : v < -0.15 ? 'bad' : 'neutral', text: `${nm(a.md)}–${nm(a.ad)} dasha (${when}) activates your ${[...new Set([...gd, ...bd])].map(ord).join(', ')} house — ${v > 0.15 ? 'supportive' : v < -0.15 ? 'testing' : 'mixed'} for ${ar.themes}.` });
    }
    const inV = PLANET_IDS.filter((p) => ar.houses.slice(0, 2).includes(chart[p].house));
    inV.forEach((p) => { const ben = ['Ju', 'Ve', 'Me', 'Mo'].includes(p); const v = ben ? 0.35 : ar.key === 'career' ? 0.15 : -0.3; c += v; });
    if (inV.length) pts.push({ w: 0.15, tone: inV.some((p) => ['Ju', 'Ve'].includes(p)) ? 'good' : 'neutral', text: `Varsha kundali: ${inV.map(nm).join(', ')} in the ${[...new Set(inV.map((p) => chart[p].house))].map(ord).join(' & ')} house of the annual chart.` });
    if (ar.houses.slice(0, 2).includes(munthaHouse)) { c += munthaGood ? 0.6 : -0.6; pts.push({ w: 0.6, tone: munthaGood ? 'good' : 'bad', text: `Muntha falls in this area's ${ord(munthaHouse)} house of the annual chart — ${MUNTHA_HOUSE[munthaHouse - 1]}.` }); }
    const score = Math.round(clamp(50 + c * 14 + ((natal[ar.natal] ?? 50) - 50) * 0.25, 10, 95));
    const verdict = score >= 70 ? `A very supportive year for ${ar.themes}.` : score >= 56 ? `Favourable for ${ar.themes}, especially with steady effort.` : score >= 42 ? `Mixed results for ${ar.themes} — plan carefully and stay consistent.` : `A testing year for ${ar.themes} — be cautious and patient.`;
    return { key: ar.key, label: ar.label, hi: ar.hi, score, rating: score >= 70 ? 'Excellent' : score >= 56 ? 'Good' : score >= 42 ? 'Mixed' : 'Challenging', verdict, points: pts.sort((a, b) => b.w - a.w).slice(0, 4).map(({ text, tone }) => ({ text, tone })) };
  });

  // ---- cautions & opportunities
  const cautions = [], opps = [], remedies = new Set();
  const spanTxt = (g) => (g.s <= t0 && g.e >= t1 ? 'whole year' : `${fmt(Math.max(g.s, t0))} – ${fmt(Math.min(g.e, t1))}`);
  for (const g of segs.Sa) {
    if (g.frac < 0.05) continue;
    const hM = g.houseFromMoon;
    if ([12, 1, 2].includes(hM)) { cautions.push(`Shani Sade Sati (${hM === 12 ? 'rising' : hM === 1 ? 'peak' : 'setting'} phase) — ${spanTxt(g)}: avoid risky investments and shortcuts, keep health routines, be patient with delays.`); remedies.add('Sa'); }
    else if (hM === 8) { cautions.push(`Ashtama Shani (Saturn 8th from Moon) — ${spanTxt(g)}: guard health, avoid speculation and drive carefully.`); remedies.add('Sa'); }
    else if (hM === 4) { cautions.push(`Kantaka Shani (Saturn 4th from Moon) — ${spanTxt(g)}: keep peace at home, care for mother's health, check property papers.`); remedies.add('Sa'); }
    else if ([3, 6, 11].includes(hM)) opps.push(`Saturn in ${ord(hM)} from Moon — ${spanTxt(g)}: ${GOCHAR.Sa[hM - 1]}.`);
  }
  for (const g of segs.Ju) {
    if (g.frac < 0.05) continue;
    const hM = g.houseFromMoon;
    if (GOOD.Ju.includes(hM)) opps.push(`Jupiter in ${ord(hM)} from Moon — ${spanTxt(g)}: ${GOCHAR.Ju[hM - 1]}.`);
    else if ([6, 8, 12].includes(hM)) { cautions.push(`Jupiter in ${ord(hM)} from Moon — ${spanTxt(g)}: ${GOCHAR.Ju[hM - 1]}.`); remedies.add('Ju'); }
  }
  for (const p of ['Ra', 'Ke']) for (const g of segs[p]) {
    if (g.frac < 0.05) continue;
    const hM = g.houseFromMoon;
    if ([1, 8].includes(hM)) { cautions.push(`${nm(p)} in ${ord(hM)} from Moon — ${spanTxt(g)}: ${GOCHAR[p][hM - 1]}.`); remedies.add(p); }
    else if ([3, 6, 11].includes(hM)) opps.push(`${nm(p)} in ${ord(hM)} from Moon — ${spanTxt(g)}: ${GOCHAR[p][hM - 1]}.`);
  }
  for (const g of segs.Ma) if (g.houseFromMoon === 8) cautions.push(`Mars in 8th from Moon (${fmt(Math.max(g.s, t0))} – ${fmt(Math.min(g.e, t1))}): drive carefully, avoid conflicts, risky sports and elective surgery.`);
  for (const a of ads) {
    const ruled = k.planets[a.ad].lordOf;
    const when = `${fmt(Math.max(a.s, t0))} – ${fmt(Math.min(a.e, t1))}`;
    if (a.quality < -0.15 || (ruled.length && ruled.every((h) => [6, 8, 12].includes(h)))) { cautions.push(`${nm(a.md)}–${nm(a.ad)} dasha (${when}): ${nm(a.ad)} rules your ${ruled.length ? ruled.map(ord).join(' & ') : 'shadow points'} — expect some ${ruled.includes(6) ? 'disputes/health issues, ' : ''}${ruled.includes(8) ? 'sudden changes, ' : ''}${ruled.includes(12) ? 'expenses, ' : ''}tests of patience.`); remedies.add(a.ad); }
    else if (a.quality > 0.25) opps.push(`${nm(a.md)}–${nm(a.ad)} dasha (${when}): ${/^[aeiou]/i.test(qualityLabel(a.quality)) ? 'an' : 'a'} ${qualityLabel(a.quality).toLowerCase()} period — ${nm(a.ad)} supports your ${[...ruled, k.planets[a.ad].house].map((h) => HOUSES[h - 1].theme.split(',')[0].toLowerCase()).filter((v, i, arr) => arr.indexOf(v) === i).join(', ')}.`);
  }
  (munthaGood ? opps : cautions).push(`Muntha in the ${ord(munthaHouse)} house of the annual chart: ${MUNTHA_HOUSE[munthaHouse - 1]}.`);
  (ylWeak ? cautions : ylStrong ? opps : opps).push(`Year lord (Varsheshwar) ${nm(yl.planet)} is ${ylStrong ? 'strong' : ylWeak ? 'weak' : 'moderately placed'} in the annual chart — the year emphasises ${YEAR_LORD[yl.planet]}.`);
  if (ylWeak) remedies.add(yl.planet);
  const ecl = eclipses(t0, t1, I.ayanamsa).map((e) => ({ ...e, houseFromMoon: hMoon(e.sign), houseFromLagna: hLag(e.sign), signName: SIGNS[e.sign].en }));
  for (const e of ecl) if (e.kind !== 'penumbral' && [1, 4, 7, 8, 10, 12].includes(e.houseFromMoon)) cautions.push(`${e.kind[0].toUpperCase() + e.kind.slice(1)} ${e.type.toLowerCase()} eclipse on ${fmt(e.at)} in ${e.signName} (${ord(e.houseFromMoon)} from your Moon) — avoid major new beginnings around this date; charity and mantra japa are traditional.`);
  const sorted = months.slice().sort((a, b) => b.score - a.score);
  opps.push(`Best months: ${sorted.slice(0, 3).sort((a, b) => a.s - b.s).map(mLabel).join(', ')}.`);
  cautions.push(`Months to be careful: ${sorted.slice(-3).sort((a, b) => a.s - b.s).map(mLabel).join(', ')}.`);

  const avgM = months.reduce((a, m) => a + m.score, 0) / 12;
  const avgA = areas.reduce((a, x) => a + x.score, 0) / areas.length;
  const score = Math.round(clamp(avgM * 0.6 + avgA * 0.4 + (munthaGood ? 4 : -4) + (ylStrong ? 3 : ylWeak ? -3 : 0), 10, 95));
  const label = score >= 68 ? 'Excellent' : score >= 56 ? 'Good' : score >= 44 ? 'Mixed' : 'Challenging';
  const best = areas.slice().sort((a, b) => b.score - a.score);
  const summary = `Year ${age + 1} of life (${fmt(t0)} – ${fmt(t1)}) looks ${label.toLowerCase()} overall. It is strongest for ${best[0].label.toLowerCase()} and ${best[1].label.toLowerCase()}; give extra care to ${best[best.length - 1].label.toLowerCase()}. Year lord ${nm(yl.planet)} emphasises ${YEAR_LORD[yl.planet]}.`;

  return {
    age, yearOfLife: age + 1, start: t0, end: t1, score, label, summary,
    pravesh: { at: t0, lagna: vl, lagnaName: SIGNS[vl].en, lagnaDeg: LM.asc % 30, isDay, chart },
    muntha: { sign: muntha, signName: SIGNS[muntha].en, house: munthaHouse, good: munthaGood, lord: SIGNS[muntha].lord, text: MUNTHA_HOUSE[munthaHouse - 1] },
    yearLord: { ...yl, text: YEAR_LORD[yl.planet], strong: ylStrong, weak: ylWeak }, officers,
    transits: ['Ju', 'Sa', 'Ra', 'Ke'].flatMap((p) => segs[p].map((g) => ({ p, sign: g.sign, signName: SIGNS[g.sign].en, s: g.s, e: g.e, houseFromMoon: g.houseFromMoon, houseFromLagna: g.houseFromLagna, good: GOOD[p].includes(g.houseFromMoon), text: GOCHAR[p][g.houseFromMoon - 1] }))),
    dashas: ads.map(({ pds, ...a }) => ({ ...a, label: qualityLabel(a.quality) })),
    eclipses: ecl, months, areas, cautions, opportunities: opps, patyayini: patyayini(chart, LM.asc % 30, t0, t1),
    remedies: [...remedies].map((p) => ({ planet: p, mantra: GEMS[p].mantra, mantraEn: GEMS[p].mantraEn, japa: GEMS[p].japa, donate: GEMS[p].donate, day: GEMS[p].day, deity: GEMS[p].deity })),
  };
}
