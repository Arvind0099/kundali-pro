// Dignity, relationships, avasthas, Ashtakavarga, Shadbala, Vimshopaka
import { SIGNS, EXALT, DEBIL, OWN, MOOLA, NATURAL, EXALT_DEG, NAISARGIKA_BALA, SHADBALA_REQ, SEVEN, COMBUST_ORB, COMBUST_ORB_RETRO } from './constants.js';
import { norm, sep } from './astro.js';
import { vargaSign } from './vargas.js';

export const naturalRel = (a, b) => (NATURAL[a].f.includes(b) ? 1 : NATURAL[a].e.includes(b) ? -1 : 0);
export const temporalRel = (sa, sb) => ([2, 3, 4, 10, 11, 12].includes(((sb - sa + 12) % 12) + 1) ? 1 : -1);
export const REL_NAMES = { 2: 'Great Friend', 1: 'Friend', 0: 'Neutral', '-1': 'Enemy', '-2': 'Great Enemy' };

export function compoundRel(a, b, signs) {
  if (a === b) return 2;
  return naturalRel(a, b) + temporalRel(signs[a], signs[b]);
}

/** dignity of a planet placed in `sign` (deg used for moolatrikona in D1) */
export function dignity(pid, sign, deg, signs, isD1 = true) {
  if (EXALT[pid] === sign) return { key: 'exalted', label: 'Exalted', hi: 'उच्च', score: 5 };
  if (DEBIL[pid] === sign) return { key: 'debilitated', label: 'Debilitated', hi: 'नीच', score: 0 };
  const mt = MOOLA[pid];
  if (isD1 && mt && mt[0] === sign && deg >= mt[1] && deg < mt[2]) return { key: 'moolatrikona', label: 'Moolatrikona', hi: 'मूलत्रिकोण', score: 4.5 };
  if (OWN[pid].includes(sign)) return { key: 'own', label: 'Own Sign', hi: 'स्वराशि', score: 4 };
  const lord = SIGNS[sign].lord;
  const r = compoundRel(pid, lord, signs);
  const map = { 2: ['greatfriend', 'Great Friend', 'अधिमित्र', 3.5], 1: ['friend', 'Friend', 'मित्र', 3], 0: ['neutral', 'Neutral', 'सम', 2], '-1': ['enemy', 'Enemy', 'शत्रु', 1], '-2': ['greatenemy', 'Great Enemy', 'अधिशत्रु', 0.5] };
  const m = map[r];
  return { key: m[0], label: m[1] + "'s sign", hi: m[2] + ' राशि', score: m[3] };
}

export function isCombust(pid, p, sun) {
  if (!COMBUST_ORB[pid]) return false;
  const orb = p.speed < 0 && COMBUST_ORB_RETRO[pid] ? COMBUST_ORB_RETRO[pid] : COMBUST_ORB[pid];
  return sep(p.lon, sun.lon) < orb;
}

export function baladi(lon) {
  const s = Math.floor(lon / 30), deg = lon % 30;
  const names = ['Bala (Infant)', 'Kumara (Youth)', 'Yuva (Adult)', 'Vriddha (Old)', 'Mrita (Dead)'];
  const strength = [25, 50, 100, 10, 0];
  let i = Math.min(4, Math.floor(deg / 6));
  if (s % 2 === 1) i = 4 - i;
  return { name: names[i], strength: strength[i] };
}
export function jagradadi(dig) {
  if (['exalted', 'own', 'moolatrikona'].includes(dig.key)) return 'Jagrat (Awake)';
  if (['greatfriend', 'friend', 'neutral'].includes(dig.key)) return 'Swapna (Dreaming)';
  return 'Sushupti (Asleep)';
}

// ---------------- Ashtakavarga (BPHS) ----------------
const BAV = {
  Su: { Su: [1, 2, 4, 7, 8, 9, 10, 11], Mo: [3, 6, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11], Me: [3, 5, 6, 9, 10, 11, 12], Ju: [5, 6, 9, 11], Ve: [6, 7, 12], Sa: [1, 2, 4, 7, 8, 9, 10, 11], La: [3, 4, 6, 10, 11, 12] },
  Mo: { Su: [3, 6, 7, 8, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [2, 3, 5, 6, 9, 10, 11], Me: [1, 3, 4, 5, 7, 8, 10, 11], Ju: [1, 4, 7, 8, 10, 11, 12], Ve: [3, 4, 5, 7, 9, 10, 11], Sa: [3, 5, 6, 11], La: [3, 6, 10, 11] },
  Ma: { Su: [3, 5, 6, 10, 11], Mo: [3, 6, 11], Ma: [1, 2, 4, 7, 8, 10, 11], Me: [3, 5, 6, 11], Ju: [6, 10, 11, 12], Ve: [6, 8, 11, 12], Sa: [1, 4, 7, 8, 9, 10, 11], La: [1, 3, 6, 10, 11] },
  Me: { Su: [5, 6, 9, 11, 12], Mo: [2, 4, 6, 8, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11], Me: [1, 3, 5, 6, 9, 10, 11, 12], Ju: [6, 8, 11, 12], Ve: [1, 2, 3, 4, 5, 8, 9, 11], Sa: [1, 2, 4, 7, 8, 9, 10, 11], La: [1, 2, 4, 6, 8, 10, 11] },
  Ju: { Su: [1, 2, 3, 4, 7, 8, 9, 10, 11], Mo: [2, 5, 7, 9, 11], Ma: [1, 2, 4, 7, 8, 10, 11], Me: [1, 2, 4, 5, 6, 9, 10, 11], Ju: [1, 2, 3, 4, 7, 8, 10, 11], Ve: [2, 5, 6, 9, 10, 11], Sa: [3, 5, 6, 12], La: [1, 2, 4, 5, 6, 7, 9, 10, 11] },
  Ve: { Su: [8, 11, 12], Mo: [1, 2, 3, 4, 5, 8, 9, 11, 12], Ma: [3, 5, 6, 9, 11, 12], Me: [3, 5, 6, 9, 11], Ju: [5, 8, 9, 10, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 10, 11], Sa: [3, 4, 5, 8, 9, 10, 11], La: [1, 2, 3, 4, 5, 8, 9, 11] },
  Sa: { Su: [1, 2, 4, 7, 8, 10, 11], Mo: [3, 6, 11], Ma: [3, 5, 6, 10, 11, 12], Me: [6, 8, 9, 10, 11, 12], Ju: [5, 6, 11, 12], Ve: [6, 11, 12], Sa: [3, 5, 6, 11], La: [1, 3, 4, 6, 10, 11] },
};

export function ashtakavarga(signs, lagnaSign) {
  const ref = { ...signs, La: lagnaSign };
  const bav = {}, prastara = {};
  const sav = new Array(12).fill(0);
  for (const p of SEVEN) {
    const row = new Array(12).fill(0);
    prastara[p] = {};
    for (const c of Object.keys(BAV[p])) {
      const pr = new Array(12).fill(0);
      for (const h of BAV[p][c]) { const sg = (ref[c] + h - 1) % 12; row[sg]++; pr[sg] = 1; }
      prastara[p][c] = pr;
    }
    bav[p] = row;
    row.forEach((v, i) => (sav[i] += v));
  }
  const totals = Object.fromEntries(SEVEN.map((p) => [p, bav[p].reduce((a, b) => a + b, 0)]));
  return { bav, sav, totals, prastara, savTotal: sav.reduce((a, b) => a + b, 0) };
}

// ---------------- Shadbala ----------------
export function drishtiValue(d, q) {
  let v;
  if (d < 30) v = 0;
  else if (d < 60) v = (d - 30) / 2;
  else if (d < 90) v = d - 60 + 15;
  else if (d < 120) v = (120 - d) / 2 + 30;
  else if (d < 150) v = 150 - d;
  else if (d < 180) v = (d - 150) * 2;
  else if (d < 300) v = (300 - d) / 2;
  else v = 0;
  if (q === 'Sa' && ((d >= 60 && d < 90) || (d >= 270 && d < 300))) v += 45;
  if (q === 'Ju' && ((d >= 120 && d < 150) || (d >= 240 && d < 270))) v += 30;
  if (q === 'Ma' && ((d >= 90 && d < 120) || (d >= 210 && d < 240))) v += 15;
  return Math.min(60, v);
}

const SAPTAVARGA = [1, 2, 3, 7, 9, 12, 30];
const SV_POINTS = { moolatrikona: 45, own: 30, greatfriend: 22.5, friend: 15, neutral: 7.5, enemy: 3.75, greatenemy: 1.875 };

function relDignity(pid, sign, deg, signs, isD1) {
  const mt = MOOLA[pid];
  if (isD1 && mt && mt[0] === sign && deg >= mt[1] && deg < mt[2]) return 'moolatrikona';
  if (OWN[pid].includes(sign)) return 'own';
  const r = compoundRel(pid, SIGNS[sign].lord, signs);
  return { 2: 'greatfriend', 1: 'friend', 0: 'neutral', '-1': 'enemy', '-2': 'greatenemy' }[r];
}

/**
 * ctx: { P (planet map with lon/speed/dec/helioLon), signs, asc, mc, bhava (pid->bhava no.),
 *        hourAngle, isDay, dayFrac (0..1 within day or night), weekdayLord, horaLord, abdaLord, masaLord }
 */
export function shadbala(ctx) {
  const { P, signs } = ctx;
  const res = {};
  const elong = sep(P.Mo.lon, P.Su.lon);
  const waxing = norm(P.Mo.lon - P.Su.lon) < 180;
  const benefic = (q) => ['Ju', 'Ve', 'Me'].includes(q) || (q === 'Mo' && waxing);
  const ic = norm(ctx.mc + 180), dsc = norm(ctx.asc + 180);
  for (const p of SEVEN) {
    const lon = P[p].lon, deg = lon % 30;
    // Sthana bala
    const uchcha = sep(lon, norm(EXALT_DEG[p] + 180)) / 3;
    let saptavarga = 0;
    const svDetail = {};
    for (const d of SAPTAVARGA) {
      const s = vargaSign(lon, d);
      const k = relDignity(p, s, deg, signs, d === 1);
      svDetail['D' + d] = k;
      saptavarga += SV_POINTS[k];
    }
    const evenRashi = signs[p] % 2 === 1, evenNav = vargaSign(lon, 9) % 2 === 1;
    const fem = p === 'Mo' || p === 'Ve';
    const ojha = (fem ? (evenRashi ? 15 : 0) + (evenNav ? 15 : 0) : (!evenRashi ? 15 : 0) + (!evenNav ? 15 : 0));
    const bh = ctx.bhava[p];
    const kendra = [1, 4, 7, 10].includes(bh) ? 60 : [2, 5, 8, 11].includes(bh) ? 30 : 15;
    const dk = Math.floor(deg / 10);
    const drekkana = (['Su', 'Ma', 'Ju'].includes(p) && dk === 0) || (['Me', 'Sa'].includes(p) && dk === 1) || (fem && dk === 2) ? 15 : 0;
    const sthana = uchcha + saptavarga + ojha + kendra + drekkana;
    // Dig bala
    const weak = { Su: ic, Ma: ic, Mo: ctx.mc, Ve: ctx.mc, Me: dsc, Ju: dsc, Sa: ctx.asc }[p];
    const dig = sep(lon, weak) / 3;
    // Kala bala
    const ha = Math.abs(ctx.hourAngle);
    const dayStrength = (180 - ha) / 3;
    const nathonnatha = p === 'Me' ? 60 : ['Mo', 'Ma', 'Sa'].includes(p) ? 60 - dayStrength : dayStrength;
    let paksha = ['Ju', 'Ve', 'Me', 'Mo'].includes(p) ? elong / 3 : (180 - elong) / 3;
    const pakshaRaw = paksha;
    if (p === 'Mo') paksha *= 2;
    const part = Math.min(2, Math.floor(ctx.dayFrac * 3));
    const triLord = ctx.isDay ? ['Me', 'Su', 'Sa'][part] : ['Mo', 'Ve', 'Ma'][part];
    const tribhaga = p === 'Ju' || p === triLord ? 60 : 0;
    const abda = ctx.abdaLord === p ? 15 : 0;
    const masa = ctx.masaLord === p ? 30 : 0;
    const vara = ctx.weekdayLord === p ? 45 : 0;
    const hora = ctx.horaLord === p ? 60 : 0;
    const dec = P[p].dec;
    let ayana;
    if (p === 'Me') ayana = ((24 + Math.abs(dec)) / 48) * 60;
    else if (p === 'Mo' || p === 'Sa') ayana = ((24 - dec) / 48) * 60;
    else ayana = ((24 + dec) / 48) * 60;
    ayana = Math.max(0, ayana);
    const ayanaRaw = ayana;
    if (p === 'Su') ayana *= 2;
    const kala = nathonnatha + paksha + tribhaga + abda + masa + vara + hora + ayana;
    // Cheshta bala
    let cheshta;
    if (p === 'Su') cheshta = ayanaRaw;
    else if (p === 'Mo') cheshta = pakshaRaw;
    else cheshta = sep(P[p].helioLon, P.Su.lon) / 3;
    // Naisargika
    const naisargika = NAISARGIKA_BALA[p];
    // Drik bala
    let drik = 0;
    for (const q of SEVEN) {
      if (q === p) continue;
      const v = drishtiValue(norm(lon - P[q].lon), q);
      drik += benefic(q) ? v : -v;
    }
    drik /= 4;
    const total = sthana + dig + kala + cheshta + naisargika + drik;
    const rupas = total / 60;
    res[p] = {
      sthana: { total: sthana, uchcha, saptavarga, ojha, kendra, drekkana, svDetail },
      dig, kala: { total: kala, nathonnatha, paksha, tribhaga, abda, masa, vara, hora, ayana }, cheshta, naisargika, drik,
      total, rupas, required: SHADBALA_REQ[p], ratio: rupas / SHADBALA_REQ[p],
    };
  }
  const order = [...SEVEN].sort((a, b) => res[b].ratio - res[a].ratio);
  order.forEach((p, i) => (res[p].rank = i + 1));
  return res;
}

// ---------------- Vimshopaka (Shodashavarga) ----------------
const VW = { 1: 3.5, 2: 1, 3: 1, 4: 0.5, 7: 0.5, 9: 3, 10: 0.5, 12: 0.5, 16: 2, 20: 0.5, 24: 0.5, 27: 0.5, 30: 1, 40: 0.5, 45: 0.5, 60: 4 };
const VP = { exalted: 20, moolatrikona: 20, own: 20, greatfriend: 18, friend: 15, neutral: 10, enemy: 7, greatenemy: 5 };
export function vimshopaka(P, signs) {
  const out = {};
  for (const p of SEVEN) {
    let total = 0;
    for (const [d, w] of Object.entries(VW)) {
      const s = vargaSign(P[p].lon, +d);
      let k;
      if (EXALT[p] === s) k = 'exalted';
      else k = relDignity(p, s, P[p].lon % 30, signs, +d === 1);
      total += (w * VP[k]) / 20;
    }
    out[p] = total;
  }
  return out;
}
