// Deeper classical layers: Jaimini Argala & Rashi drishti, Bhava Bala, drishti (aspect) virupa matrix,
// Dasha chhidra/sandhi, Tajik Patyayini dasha, and Navamsha (D9) / Dashamsha (D10) analysis.
import { PLANETS, SIGNS, HOUSES, PLANET_IDS, SEVEN, EXALT, DEBIL, OWN } from './constants.js';
import { norm } from './astro.js';
import { drishtiValue, dignity } from './strength.js';

const nm = (p) => PLANETS[p].en;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------- Jaimini Argala / Virodhargala
export function argala(k) {
  const lag = k.lagna.sign;
  const inSign = (s) => PLANET_IDS.filter((p) => k.planets[p].sign === s);
  const DEF = [[2, 12, 'Dhana (2nd)'], [4, 10, 'Sukha (4th)'], [11, 3, 'Labha (11th)'], [5, 9, 'Secondary (5th)']];
  return HOUSES.map((H) => {
    const s = (lag + H.n - 1) % 12;
    const rows = DEF.map(([a, o, label]) => {
      const pa = inSign((s + a - 1) % 12), po = inSign((s + o - 1) % 12);
      const effective = pa.length > 0 && pa.length >= po.length;
      return { label, from: a, obstruct: o, planets: pa, obstructedBy: po, effective };
    }).filter((r) => r.planets.length);
    const mal3 = inSign((s + 2) % 12).filter((p) => ['Su', 'Ma', 'Sa', 'Ra', 'Ke'].includes(p));
    const ben = rows.filter((r) => r.effective).flatMap((r) => r.planets);
    return { house: H.n, name: H.name, rows, vipareeta: mal3, net: ben.length ? (ben.some((p) => ['Ju', 'Ve', 'Me', 'Mo'].includes(p)) ? 'Shubha argala (support)' : 'Papa argala (pressure)') : 'No effective argala' };
  });
}

// ---------------- Jaimini Rashi drishti (sign aspects)
export function rashiDrishti(k) {
  const aspects = (s) => {
    const q = s % 3; // 0 movable, 1 fixed, 2 dual
    const out = [];
    for (let t = 0; t < 12; t++) {
      if (t === s) continue;
      if (q === 0 && t % 3 === 1 && t !== (s + 1) % 12) out.push(t);
      if (q === 1 && t % 3 === 0 && t !== (s + 11) % 12) out.push(t);
      if (q === 2 && t % 3 === 2) out.push(t);
    }
    return out;
  };
  const lag = k.lagna.sign;
  return HOUSES.map((H) => {
    const s = (lag + H.n - 1) % 12;
    const by = PLANET_IDS.filter((p) => aspects(k.planets[p].sign).includes(s));
    return { house: H.n, sign: s, aspectedBy: by, aspectsSigns: aspects(s) };
  });
}

// ---------------- drishti virupa matrix and Bhava Bala
export function drishtiMatrix(k) {
  const m = {};
  for (const a of SEVEN) { m[a] = {}; for (const b of SEVEN) if (a !== b) m[a][b] = drishtiValue(norm(k.planets[b].lon - k.planets[a].lon), a); }
  return m;
}
const signKind = (lon) => {
  const s = Math.floor(lon / 30), d = lon % 30;
  if ([2, 5, 6, 10].includes(s) || (s === 8 && d < 15)) return 'Nara';
  if ([3, 11].includes(s) || (s === 9 && d >= 15)) return 'Jalachara';
  if (s === 7) return 'Keeta';
  return 'Chatushpada';
};
const WEAK_HOUSE = { Nara: 7, Jalachara: 10, Keeta: 1, Chatushpada: 4 };
export function bhavaBala(k) {
  const waxing = norm(k.planets.Mo.lon - k.planets.Su.lon) < 180;
  const benefic = (p) => ['Ju', 'Ve', 'Me'].includes(p) || (p === 'Mo' && waxing);
  const rows = k.bhava.madhya.map((m, i) => {
    const h = i + 1;
    const lord = SIGNS[Math.floor(m / 30)].lord;
    const adhipati = k.shadbala[lord].total;
    const kind = signKind(m);
    const w = WEAK_HOUSE[kind];
    const dist = Math.min((h - w + 12) % 12, (w - h + 12) % 12);
    const dig = dist * 10;
    let drishti = 0;
    for (const p of SEVEN) {
      const v = drishtiValue(norm(m - k.planets[p].lon), p);
      const sgn = benefic(p) ? 1 : -1;
      drishti += ['Ju', 'Me'].includes(p) ? sgn * v : (sgn * v) / 4;
    }
    const total = adhipati + dig + drishti;
    return { house: h, name: HOUSES[i].name, lord, kind, adhipati, dig, drishti, total, rupas: total / 60 };
  });
  [...rows].sort((a, b) => b.total - a.total).forEach((r, i) => (r.rank = i + 1));
  return rows;
}

// ---------------- Dasha chhidra (last antardasha of each mahadasha) & sandhi
export function dashaChhidra(k) {
  const now = k.meta.computedAt, birth = k.meta.utc;
  const P = k.dasha.vimshottari.periods;
  return P.slice(0, -1).map((md, i) => {
    const last = md.sub[md.sub.length - 1];
    return { from: md.lord, to: P[i + 1].lord, at: md.e, chhidra: { lord: last.lord, s: last.s, e: last.e }, past: md.e < now, current: last.s <= now && last.e > now };
  }).filter((x) => x.at > birth);
}

// ---------------- Tajik Patyayini dasha for a varsha chart
export function patyayini(chart, lagnaDeg, start, end) {
  const pts = SEVEN.map((p) => ({ id: p, deg: chart[p].deg })).concat([{ id: 'La', deg: lagnaDeg }]).sort((a, b) => a.deg - b.deg);
  let prev = 0;
  pts.forEach((x) => { x.patyamsha = x.deg - prev; prev = x.deg; });
  const total = pts.reduce((a, x) => a + x.patyamsha, 0) || 1;
  let t = start;
  return pts.filter((x) => x.patyamsha > 0).map((x) => { const d = ((end - start) * x.patyamsha) / total; const r = { id: x.id, s: t, e: t + d, days: d / 86400000 }; t += d; return r; });
}

// ---------------- Navamsha (D9) and Dashamsha (D10) analysis
export function vargaAnalysis(k) {
  const P = k.planets;
  const sec = (key, title, hi, score, summary, points, extra = {}) => ({ key, title, hi, score: Math.round(clamp(score, 5, 98)), rating: score >= 72 ? 'Excellent' : score >= 58 ? 'Good' : score >= 42 ? 'Average' : 'Needs care', summary, points, ...extra });
  const pt = (text, tone = 'neutral') => ({ text, tone });
  const one = (vk, focusHouse, karakas, label) => {
    const v = k.vargas[vk];
    const signs = v.planets;
    const asc = v.asc;
    const hOf = (p) => ((signs[p] - asc + 12) % 12) + 1;
    const dig = (p) => dignity(p, signs[p], 15, signs, false);
    const L1 = SIGNS[asc].lord, LF = SIGNS[(asc + focusHouse - 1) % 12].lord;
    const occF = PLANET_IDS.filter((p) => hOf(p) === focusHouse);
    const kendra = PLANET_IDS.filter((p) => [1, 4, 7, 10].includes(hOf(p)));
    let score = 50;
    const pts = [];
    const d1 = dig(L1), dF = dig(LF);
    score += (d1.score - 2) * 5 + (dF.score - 2) * 6;
    pts.push(pt(`${vk} lagna is ${SIGNS[asc].en}; its lord ${nm(L1)} sits in the ${ord(hOf(L1))} house of ${vk} (${d1.label}).`, d1.score >= 3 ? 'good' : d1.score <= 1 ? 'bad' : 'neutral'));
    pts.push(pt(`${ord(focusHouse)} house of ${vk} (${label}) is ${SIGNS[(asc + focusHouse - 1) % 12].en}; its lord ${nm(LF)} is in the ${ord(hOf(LF))} house (${dF.label}).`, dF.score >= 3 ? 'good' : dF.score <= 1 ? 'bad' : 'neutral'));
    if (occF.length) { pts.push(pt(`${occF.map(nm).join(', ')} ${occF.length > 1 ? 'occupy' : 'occupies'} the ${ord(focusHouse)} house of ${vk}.`, occF.some((p) => ['Ju', 'Ve', 'Me'].includes(p)) ? 'good' : occF.some((p) => ['Sa', 'Ra', 'Ke', 'Ma'].includes(p)) ? 'bad' : 'neutral')); score += occF.reduce((a, p) => a + (['Ju', 'Ve', 'Me'].includes(p) ? 6 : ['Sa', 'Ra', 'Ke'].includes(p) ? -5 : 0), 0); }
    for (const p of karakas) { const d = dig(p); score += (d.score - 2) * 4; pts.push(pt(`${nm(p)} in ${vk}: ${SIGNS[signs[p]].en} (${d.label}), ${ord(hOf(p))} house.`, d.score >= 3.5 ? 'good' : d.score <= 1 ? 'bad' : 'neutral')); }
    if (kendra.length) pts.push(pt(`Planets in ${vk} kendras (strong supporters): ${kendra.map(nm).join(', ')}.`));
    const varg = PLANET_IDS.filter((p) => P[p].sign === signs[p] && vk === 'D9');
    if (varg.length) { pts.push(pt(`Vargottama (same sign in D1 and D9): ${varg.map(nm).join(', ')} — these planets give firm, reliable results.`, 'good')); score += varg.length * 3; }
    const nb = SEVEN.filter((p) => P[p].dignity.key === 'debilitated' && EXALT[p] === signs[p]);
    if (nb.length) { pts.push(pt(`${nb.map(nm).join(', ')} debilitated in D1 but exalted in ${vk} — the weakness is redeemed (neecha bhanga).`, 'good')); score += 6; }
    const weakInV = SEVEN.filter((p) => ['exalted', 'own', 'moolatrikona'].includes(P[p].dignity.key) && DEBIL[p] === signs[p]);
    if (weakInV.length) { pts.push(pt(`${weakInV.map(nm).join(', ')} look strong in D1 but are debilitated in ${vk} — promise may not fully deliver in this area.`, 'bad')); score -= 5; }
    return { score, pts, occF, L1, LF };
  };
  const g = k.input.gender;
  const n9 = one('D9', 7, g === 'female' ? ['Ju', 'Ve'] : ['Ve', 'Ju'], 'marriage');
  const n10 = one('D10', 10, ['Su', 'Sa', 'Me'], 'career');
  const d9 = sec('d9', 'Navamsha (D9) — Marriage & Inner Strength', 'नवांश विश्लेषण', n9.score, `D9 shows the fruit of the chart and the quality of marriage. Its 7th lord ${nm(n9.LF)} and the karakas Venus/Jupiter decide how the relationship matures after marriage.`, n9.pts);
  const d10 = sec('d10', 'Dashamsha (D10) — Career Depth', 'दशमांश विश्लेषण', n10.score, `D10 refines career results: its 10th lord ${nm(n10.LF)} and planets in D10 kendras show the actual field and rise in profession.`, n10.pts);
  return [d9, d10];
}
