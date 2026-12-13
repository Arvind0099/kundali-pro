// Vimshottari & Yogini dasha systems
import { DASHA_ORDER, DASHA_YEARS, NAK_LEN } from './constants.js';

export const YEAR_MS = 365.2425 * 86400000;

function subPeriods(lord, start, durMs, order, years, total, depth) {
  const out = [];
  const i0 = order.indexOf(lord);
  let t = start;
  for (let k = 0; k < order.length; k++) {
    const L = order[(i0 + k) % order.length];
    const d = (durMs * years[L]) / total;
    const p = { lord: L, s: t, e: t + d };
    if (depth > 1) p.sub = subPeriods(L, t, d, order, years, total, depth - 1);
    out.push(p);
    t += d;
  }
  return out;
}

export function vimshottari(moonLon, birthMs, depth = 3) {
  const n = Math.floor(moonLon / NAK_LEN);
  const frac = (moonLon - n * NAK_LEN) / NAK_LEN;
  const first = DASHA_ORDER[n % 9];
  const firstMs = DASHA_YEARS[first] * YEAR_MS;
  const start = birthMs - frac * firstMs;
  const periods = [];
  let t = start;
  const i0 = DASHA_ORDER.indexOf(first);
  for (let k = 0; k < 9; k++) {
    const L = DASHA_ORDER[(i0 + k) % 9];
    const d = DASHA_YEARS[L] * YEAR_MS;
    periods.push({ lord: L, s: t, e: t + d, years: DASHA_YEARS[L], sub: subPeriods(L, t, d, DASHA_ORDER, DASHA_YEARS, 120, depth - 1) });
    t += d;
  }
  return { system: 'Vimshottari', total: 120, balance: { lord: first, years: (1 - frac) * DASHA_YEARS[first], elapsedFraction: frac }, periods };
}

export const YOGINIS = [
  { name: 'Mangala', hi: 'मंगला', lord: 'Mo', years: 1 },
  { name: 'Pingala', hi: 'पिंगला', lord: 'Su', years: 2 },
  { name: 'Dhanya', hi: 'धान्या', lord: 'Ju', years: 3 },
  { name: 'Bhramari', hi: 'भ्रामरी', lord: 'Ma', years: 4 },
  { name: 'Bhadrika', hi: 'भद्रिका', lord: 'Me', years: 5 },
  { name: 'Ulka', hi: 'उल्का', lord: 'Sa', years: 6 },
  { name: 'Siddha', hi: 'सिद्धा', lord: 'Ve', years: 7 },
  { name: 'Sankata', hi: 'संकटा', lord: 'Ra', years: 8 },
];

export function yogini(moonLon, birthMs) {
  const n = Math.floor(moonLon / NAK_LEN); // 0-based
  const frac = (moonLon - n * NAK_LEN) / NAK_LEN;
  let idx = (n + 1 + 3) % 8; if (idx === 0) idx = 8; idx -= 1;
  const names = YOGINIS.map((y) => y.name);
  const yrs = Object.fromEntries(YOGINIS.map((y) => [y.name, y.years]));
  const first = YOGINIS[idx];
  let t = birthMs - frac * first.years * YEAR_MS;
  const end = birthMs + 105 * YEAR_MS;
  const periods = [];
  let k = idx;
  while (t < end) {
    const Y = YOGINIS[k % 8];
    const d = Y.years * YEAR_MS;
    periods.push({ lord: Y.name, planet: Y.lord, s: t, e: t + d, years: Y.years, sub: subPeriods(Y.name, t, d, names, yrs, 36, 1).map((p) => ({ ...p, planet: YOGINIS.find((y) => y.name === p.lord).lord })) });
    t += d; k++;
  }
  return { system: 'Yogini', total: 36, balance: { lord: first.name, years: (1 - frac) * first.years }, periods };
}

export function currentChain(periods, at) {
  const chain = [];
  let list = periods;
  while (list) {
    const p = list.find((x) => at >= x.s && at < x.e);
    if (!p) break;
    chain.push({ lord: p.lord, s: p.s, e: p.e, planet: p.planet });
    list = p.sub;
  }
  return chain;
}


/** Vimshottari sub-periods of any period (used for Sookshma / Prana on demand) */
export function vimSub(lord, s, e) {
  return subPeriods(lord, s, e - s, DASHA_ORDER, DASHA_YEARS, 120, 1).map(({ lord: l, s: a, e: b }) => ({ lord: l, s: a, e: b }));
}

// Ashtottari (108 years, Ardradi) — BPHS
const ASHTO_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Sa', 'Ju', 'Ra', 'Ve'];
const ASHTO_YEARS = { Su: 6, Mo: 15, Ma: 8, Me: 17, Sa: 10, Ju: 19, Ra: 12, Ve: 21 };
const ASHTO_GROUPS = { Su: [5, 6, 7, 8], Mo: [9, 10, 11], Ma: [12, 13, 14, 15], Me: [16, 17, 18], Sa: [19, 20, 21], Ju: [22, 23, 24], Ra: [25, 26, 0, 1], Ve: [2, 3, 4] };
export function ashtottari(moonLon, birthMs) {
  const n = Math.floor(moonLon / NAK_LEN);
  const lord = ASHTO_ORDER.find((p) => ASHTO_GROUPS[p].includes(n));
  const g = ASHTO_GROUPS[lord];
  const idx = g.indexOf(n);
  const frac = (idx * NAK_LEN + (moonLon - n * NAK_LEN)) / (g.length * NAK_LEN);
  let t = birthMs - frac * ASHTO_YEARS[lord] * YEAR_MS;
  const periods = [];
  const i0 = ASHTO_ORDER.indexOf(lord);
  for (let k = 0; k < 8; k++) {
    const L = ASHTO_ORDER[(i0 + k) % 8];
    const d = ASHTO_YEARS[L] * YEAR_MS;
    periods.push({ lord: L, s: t, e: t + d, years: ASHTO_YEARS[L], sub: subPeriods(L, t, d, ASHTO_ORDER, ASHTO_YEARS, 108, 1) });
    t += d;
  }
  return { system: 'Ashtottari', total: 108, balance: { lord, years: (1 - frac) * ASHTO_YEARS[lord] }, periods };
}
