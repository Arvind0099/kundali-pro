// Advanced Parashari / Jaimini details: special lagnas, upagrahas, sensitive points, avasthas,
// Ishta-Kashta phala, graha yuddha, gandanta, pushkara, functional nature, tara bala,
// Chara dasha (K.N. Rao), bhavesh phal and antardasha phal.
import { PLANETS, SIGNS, HOUSES, NAKSHATRAS, NAK_LEN, PLANET_IDS, SEVEN, EXALT, DEBIL, OWN, DASHA_ORDER, VARAS } from './constants.js';
import { norm, sep, DAY, lagnaMc } from './astro.js';
import { YEAR_MS } from './dasha.js';
import { planetQuality, qualityLabel } from './report.js';

const nm = (p) => PLANETS[p].en;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const point = (name, lon, lagnaSign, note = '') => ({ name, lon, sign: Math.floor(lon / 30), signName: SIGNS[Math.floor(lon / 30)].en, deg: lon % 30, house: ((Math.floor(lon / 30) - lagnaSign + 12) % 12) + 1, nakName: NAKSHATRAS[Math.floor(lon / NAK_LEN)].en, nakLord: NAKSHATRAS[Math.floor(lon / NAK_LEN)].lord, pada: Math.floor((lon % NAK_LEN) / (NAK_LEN / 4)) + 1, note });
const themes = (h, n = 2) => HOUSES[h - 1].theme.split(',').slice(0, n).map((x) => x.trim().toLowerCase()).join(' and ');

// ---------------- special lagnas, upagrahas & sensitive points
export function specialPoints(k, ctx) {
  const P = k.planets, lag = k.lagna.sign, I = k.input;
  const out = { lagnas: [], upagrahas: [], points: [] };
  const sd = ctx.solarDay;
  if (sd) {
    const sunAtRise = ctx.sunAtSunrise;
    const mins = (k.meta.utc - sd.sunrise) / 60000;
    out.lagnas.push(point('Bhava Lagna (BL)', norm(sunAtRise + mins * 0.25), lag, 'moves 1 sign per 2 hours from sunrise — health & self'));
    out.lagnas.push(point('Hora Lagna (HL)', norm(sunAtRise + mins * 0.5), lag, '1 sign per hour — wealth & prosperity'));
    out.lagnas.push(point('Ghati Lagna (GL)', norm(sunAtRise + mins * 1.25), lag, '1 sign per ghati (24 min) — power, authority, fame'));
  }
  const moonFrac = (P.Mo.lon % NAK_LEN) / NAK_LEN;
  out.lagnas.push(point('Sree Lagna (SL)', norm(k.lagna.lon + moonFrac * 360), lag, 'prosperity & Lakshmi (lagna + Moon\'s nakshatra progress)'));
  const KALA = { Su: 30, Mo: 16, Ma: 6, Me: 8, Ju: 10, Ve: 12, Sa: 1 };
  const l9 = SIGNS[(lag + 8) % 12].lord, m9 = SIGNS[(P.Mo.sign + 8) % 12].lord;
  let r = (KALA[l9] + KALA[m9]) % 12; if (r === 0) r = 12;
  const indu = (P.Mo.sign + r - 1) % 12;
  out.lagnas.push({ ...point('Indu Lagna (IL)', indu * 30 + 15, lag, `wealth lagna (kalas of 9th lords ${nm(l9)} + ${nm(m9)} = ${KALA[l9] + KALA[m9]})`), deg: null });
  // Sun-based (aprakasha) upagrahas
  const su = P.Su.lon;
  const dhuma = norm(su + 133 + 20 / 60), vyati = norm(360 - dhuma), pari = norm(vyati + 180), chapa = norm(360 - pari), upaketu = norm(chapa + 16 + 40 / 60);
  [['Dhuma', dhuma, 'smoke — fire, quarrels'], ['Vyatipata', vyati, 'calamity — losses'], ['Parivesha', pari, 'halo — protection/fall'], ['Indrachapa (Kodanda)', chapa, 'rainbow — sudden events'], ['Upaketu', upaketu, 'comet — like Ketu']].forEach(([n, l, d]) => out.upagrahas.push(point(n, l, lag, d)));
  // time-based (kalavela) upagrahas
  if (sd) {
    const wd = k.panchang.vara.index;
    const isDay = k.panchang.isDayBirth;
    const start = isDay ? sd.sunrise.getTime() : sd.sunset.getTime();
    const len = (isDay ? sd.sunset - sd.sunrise : sd.nextSunrise - sd.sunset) / 8;
    const first = isDay ? wd : (wd + 4) % 7;
    const KV = [['Su', 'Kaala'], ['Ma', 'Mrityu'], ['Me', 'Ardhaprahara'], ['Ju', 'Yamaghantaka'], ['Sa', 'Gulika']];
    const wkOrder = VARAS.map((v) => v.lord);
    for (const [pl, name] of KV) {
      const idx = (wkOrder.indexOf(pl) - first + 7) % 7;
      const t = start + idx * len;
      out.upagrahas.push(point(name, lagnaMc(new Date(t), I.lat, I.lon, I.ayanamsa).asc, lag, `rises at the start of ${nm(pl)}'s portion of the ${isDay ? 'day' : 'night'}`));
    }
    const MANDI_D = [26, 22, 18, 14, 10, 6, 2], MANDI_N = [10, 6, 2, 26, 22, 18, 14];
    const gh = isDay ? MANDI_D[wd] : MANDI_N[wd];
    const tm = start + (gh / 30) * len * 8;
    out.upagrahas.push(point('Mandi', lagnaMc(new Date(tm), I.lat, I.lon, I.ayanamsa).asc, lag, `rises ${gh} ghatis after ${isDay ? 'sunrise' : 'sunset'} (BPHS)`));
  }
  // Yogi / Avayogi / Bhrigu Bindu
  const yogi = norm(su + P.Mo.lon + 93 + 20 / 60);
  const avayogi = norm(yogi + 186 + 40 / 60);
  const yp = point('Yogi point', yogi, lag);
  const ap = point('Avayogi point', avayogi, lag);
  out.points.push({ ...yp, note: `Yogi planet ${nm(yp.nakLord)} (brings luck & prosperity in its periods); duplicate Yogi ${nm(SIGNS[yp.sign].lord)}` });
  out.points.push({ ...ap, note: `Avayogi planet ${nm(ap.nakLord)} — can create obstacles; propitiate it` });
  const bb = norm(P.Ra.lon + norm(P.Mo.lon - P.Ra.lon) / 2);
  out.points.push(point('Bhrigu Bindu', bb, lag, 'Rahu–Moon midpoint: transits of Jupiter/Saturn here trigger key events'));
  out.yogiPlanet = yp.nakLord; out.avayogiPlanet = ap.nakLord; out.duplicateYogi = SIGNS[yp.sign].lord;
  return out;
}

// ---------------- avasthas, ishta/kashta, yuddha, motion, gandanta, pushkara
const MEAN_SPEED = { Su: 0.9856, Mo: 13.176, Ma: 0.524, Me: 0.9856, Ju: 0.0831, Ve: 0.9856, Sa: 0.0335 };
const PUSHKARA_BHAGA = [21, 14, 18, 8, 19, 9, 24, 11, 23, 14, 19, 9];
const PUSHKARA_NAV = [[6, 8], [2, 4], [5, 7], [0, 2]]; // 0-based navamsha index in sign, by element (fire, earth, air, water)

export function planetDetails(k) {
  const P = k.planets, sb = k.shadbala;
  const rows = {};
  for (const p of PLANET_IDS) {
    const x = P[p];
    const d = x.dignity.key;
    const withMal = PLANET_IDS.filter((q) => q !== p && P[q].sign === x.sign && ['Sa', 'Ma', 'Ra', 'Ke', 'Su'].includes(q));
    // Deeptadi
    let deeptadi;
    if (x.combust) deeptadi = 'Kopa (combust — angry)';
    else if (d === 'exalted') deeptadi = 'Deepta (radiant)';
    else if (d === 'own' || d === 'moolatrikona') deeptadi = 'Swastha (healthy)';
    else if (d === 'greatfriend') deeptadi = 'Mudita (delighted)';
    else if (d === 'friend') deeptadi = 'Shanta (peaceful)';
    else if (d === 'neutral') deeptadi = withMal.length ? 'Vikala (crippled)' : 'Deena (meek)';
    else if (d === 'enemy') deeptadi = 'Duhkhita (distressed)';
    else deeptadi = 'Khala (wicked)';
    // Lajjitadi (BPHS)
    const laj = [];
    if (x.house === 5 && PLANET_IDS.some((q) => q !== p && P[q].sign === x.sign && ['Ra', 'Ke', 'Su', 'Sa', 'Ma'].includes(q))) laj.push('Lajjita (ashamed)');
    if (d === 'exalted' || d === 'moolatrikona') laj.push('Garvita (proud)');
    if (['enemy', 'greatenemy'].includes(d) || PLANET_IDS.some((q) => q !== p && P[q].sign === x.sign && q === 'Sa')) laj.push('Kshudhita (hungry)');
    if (SIGNS[x.sign].element === 'Water' && PLANET_IDS.some((q) => ['Sa', 'Ma', 'Ra'].includes(q) && q !== p && aspects(k, q, x.sign)) && !['Ju', 'Ve'].some((q) => q !== p && aspects(k, q, x.sign))) laj.push('Trushita (thirsty)');
    if (['greatfriend', 'friend'].includes(d) || (p !== 'Ju' && (P.Ju.sign === x.sign || aspects(k, 'Ju', x.sign)))) laj.push('Mudita (happy)');
    if (p !== 'Su' && P.Su.sign === x.sign && PLANET_IDS.some((q) => ['Sa', 'Ma', 'Ra', 'Ke'].includes(q) && q !== p && aspects(k, q, x.sign))) laj.push('Kshobhita (agitated)');
    // motion
    let motion = 'Margi (direct)';
    if (p === 'Ra' || p === 'Ke') motion = 'Always retrograde (node)';
    else if (p !== 'Su' && p !== 'Mo') {
      const r = x.speed / MEAN_SPEED[p];
      if (Math.abs(r) < 0.1) motion = 'Stationary (Vikala)';
      else if (r < 0) motion = 'Vakri (retrograde)';
      else if (r < 0.5) motion = 'Mandatara (very slow)';
      else if (r < 0.9) motion = 'Manda (slow)';
      else if (r <= 1.15) motion = 'Sama (average)';
      else if (r <= 1.5) motion = 'Chara (fast)';
      else motion = 'Atichara (very fast)';
    } else motion = x.speed / MEAN_SPEED[p] > 1.03 ? 'Fast' : x.speed / MEAN_SPEED[p] < 0.97 ? 'Slow' : 'Average';
    // gandanta
    const deg = x.lon % 30;
    let gandanta = null;
    if ([3, 7, 11].includes(x.sign) && deg >= 30 - 10 / 3) gandanta = deg >= 30 - 0.8 ? 'Deep gandanta' : 'Gandanta';
    if ([0, 4, 8].includes(x.sign) && deg <= 10 / 3) gandanta = deg <= 0.8 ? 'Deep gandanta' : 'Gandanta';
    // pushkara
    const navIdx = Math.floor(deg / (10 / 3));
    const pushNav = PUSHKARA_NAV[x.sign % 4].includes(navIdx);
    const pushBhaga = Math.abs(deg - PUSHKARA_BHAGA[x.sign]) <= 1;
    // ishta / kashta
    let ishta = null, kashta = null;
    if (sb[p]) {
      const u = Math.min(60, sb[p].sthana.uchcha), c = Math.min(60, sb[p].cheshta);
      ishta = Math.sqrt(u * c); kashta = Math.sqrt((60 - u) * (60 - c));
    }
    rows[p] = { deeptadi, lajjitadi: laj.length ? laj : ['—'], motion, gandanta, pushkaraNavamsha: pushNav, pushkaraBhaga: pushBhaga, ishta, kashta, sayana: x.tropLon ?? norm(x.lon + k.meta.ayanamsa), dec: x.dec, lat: x.lat, karakaBhavaNashaya: { Su: 9, Mo: 4, Ma: 3, Me: 4, Ju: 5, Ve: 7, Sa: 8 }[p] === x.house };
  }
  // graha yuddha
  const war = [];
  const W5 = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  for (let i = 0; i < W5.length; i++) for (let j = i + 1; j < W5.length; j++) {
    const a = W5[i], b = W5[j];
    if (sep(P[a].lon, P[b].lon) < 1) { const win = P[a].lat >= P[b].lat ? a : b; war.push({ a, b, gap: sep(P[a].lon, P[b].lon), winner: win, loser: win === a ? b : a }); }
  }
  const lagGand = ([3, 7, 11].includes(k.lagna.sign) && k.lagna.deg >= 30 - 10 / 3) || ([0, 4, 8].includes(k.lagna.sign) && k.lagna.deg <= 10 / 3);
  return { rows, war, lagnaGandanta: lagGand };
}
function aspects(k, p, sign) {
  const A = { Su: [7], Mo: [7], Ma: [4, 7, 8], Me: [7], Ju: [5, 7, 9], Ve: [7], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9] };
  return A[p].some((n) => (k.planets[p].sign + n - 1) % 12 === sign);
}

// ---------------- functional nature, badhaka, kendradhipati
export function functionalNature(k) {
  const lag = k.lagna.sign;
  const quality = SIGNS[lag].quality;
  const badhakaHouse = quality === 'Movable' ? 11 : quality === 'Fixed' ? 9 : 7;
  const badhakesh = SIGNS[(lag + badhakaHouse - 1) % 12].lord;
  const rows = SEVEN.map((p) => {
    const ruled = k.planets[p].lordOf;
    const tri = ruled.filter((h) => [1, 5, 9].includes(h)), ken = ruled.filter((h) => [4, 7, 10].includes(h)), dus = ruled.filter((h) => [6, 8, 12].includes(h));
    let nature;
    if (tri.some((h) => h !== 1) && ken.length) nature = 'Yogakaraka';
    else if (tri.length && !dus.length) nature = 'Functional benefic';
    else if (tri.length && dus.length) nature = 'Mixed (trikona + dusthana)';
    else if (dus.length && !ken.length) nature = 'Functional malefic';
    else if (ken.length && ['Ju', 'Ve', 'Me', 'Mo'].includes(p)) nature = 'Neutral (Kendradhipati dosha)';
    else if (ken.length) nature = 'Neutral / mildly good';
    else nature = ruled.some((h) => [3, 11].includes(h)) ? 'Mildly malefic (3rd/11th lord)' : 'Neutral';
    return { planet: p, houses: ruled, nature, badhakesh: p === badhakesh, kendradhipati: ken.length > 0 && !tri.length && ['Ju', 'Ve', 'Me', 'Mo'].includes(p), quality: planetQuality(k, p) };
  });
  return { rows, badhakaHouse, badhakesh, badhakaSign: SIGNS[(lag + badhakaHouse - 1) % 12].en };
}

// ---------------- Tara bala
export const TARAS = [
  { name: 'Janma', good: null, meaning: 'birth star — mixed, avoid major starts' }, { name: 'Sampat', good: true, meaning: 'wealth & prosperity' },
  { name: 'Vipat', good: false, meaning: 'danger, obstacles' }, { name: 'Kshema', good: true, meaning: 'well-being, safety' },
  { name: 'Pratyari', good: false, meaning: 'opposition, enemies' }, { name: 'Sadhaka', good: true, meaning: 'achievement, success' },
  { name: 'Vadha (Naidhana)', good: false, meaning: 'destruction — most avoided' }, { name: 'Mitra', good: true, meaning: 'friendship, support' },
  { name: 'Param Mitra', good: true, meaning: 'great friend — very good' },
];
export function taraBala(moonNak) {
  return NAKSHATRAS.map((n, i) => { const c = ((i - moonNak + 27) % 27) + 1; const t = (c - 1) % 9; return { index: i, name: n.en, hi: n.hi, lord: n.lord, cycle: Math.floor((c - 1) / 9) + 1, tara: t + 1, taraName: TARAS[t].name, good: TARAS[t].good, meaning: TARAS[t].meaning }; });
}

// ---------------- Jaimini Chara dasha (K.N. Rao method)
const DIRECT = [0, 1, 2, 6, 7, 8];
export function charaDasha(k) {
  const P = k.planets, lag = k.lagna.sign;
  const ninth = (lag + 8) % 12;
  const forward = DIRECT.includes(ninth);
  const lordOf = (s) => {
    if (s === 7 || s === 10) {
      const [a, b] = s === 7 ? ['Ma', 'Ke'] : ['Sa', 'Ra'];
      if (P[a].sign === s && P[b].sign !== s) return b;
      if (P[b].sign === s && P[a].sign !== s) return a;
      const cnt = (x) => PLANET_IDS.filter((q) => q !== x && P[q].sign === P[x].sign).length;
      if (cnt(a) !== cnt(b)) return cnt(a) > cnt(b) ? a : b;
      if (EXALT[a] === P[a].sign) return a;
      if (EXALT[b] === P[b].sign) return b;
      return P[a].deg >= P[b].deg ? a : b;
    }
    return SIGNS[s].lord;
  };
  const yearsOf = (s) => {
    const L = lordOf(s), ls = P[L].sign;
    let n = DIRECT.includes(s) ? ((ls - s + 12) % 12) : ((s - ls + 12) % 12);
    let y = n === 0 ? 12 : n;
    if (EXALT[L] === ls) y += 1;
    if (DEBIL[L] === ls) y -= 1;
    return { years: Math.max(1, Math.min(12, y)), lord: L };
  };
  const seq = Array.from({ length: 12 }, (_, i) => (forward ? (lag + i) % 12 : (lag - i + 12) % 12));
  const out = [];
  let t = k.meta.utc;
  const end = t + 110 * YEAR_MS;
  for (let cycle = 1; cycle <= 2 && t < end; cycle++) {
    for (const s of seq) {
      const { years, lord } = yearsOf(s);
      const y = cycle === 1 ? years : 12 - years;
      if (y <= 0) continue;
      out.push({ sign: s, signName: SIGNS[s].en, lord, years: y, s: t, e: t + y * YEAR_MS, cycle, houseFromLagna: ((s - lag + 12) % 12) + 1 });
      t += y * YEAR_MS;
      if (t >= end) break;
    }
  }
  return { direction: forward ? 'Direct (zodiacal)' : 'Reverse', ninthSign: SIGNS[ninth].en, periods: out };
}

// ---------------- Bhavesh phal (house lords in houses)
export function bhaveshPhal(k) {
  return HOUSES.map((H) => {
    const L = SIGNS[(k.lagna.sign + H.n - 1) % 12].lord;
    const h = k.planets[L].house;
    let q;
    if ([1, 4, 7, 10].includes(h)) q = 'Kendra placement gives strength and visibility to these matters.';
    else if ([5, 9].includes(h)) q = 'Trikona placement is auspicious — fortune and merit support these matters.';
    else if ([6, 8, 12].includes(h)) q = 'Dusthana placement can bring delays, struggles or expenses here, but also depth, research or spiritual insight.';
    else if ([2, 11].includes(h)) q = 'Wealth/gain houses — these matters bring resources and income.';
    else q = 'Third house — results come through self-effort, courage and communication.';
    if ([6, 8, 12].includes(H.n) && [6, 8, 12].includes(h)) q = 'Dusthana lord in a dusthana — Vipareeta effect: troubles of this house tend to cancel out.';
    const dig = k.planets[L].dignity.label;
    return { house: H.n, name: H.name, lord: L, inHouse: h, text: `${ord(H.n)} lord ${nm(L)} in the ${ord(h)} house (${dig}): matters of ${themes(H.n)} are linked with ${themes(h)}. ${q}` };
  });
}

// ---------------- Antardasha phal
const REL_TXT = { 1: 'same sign — strong mutual support', 2: '2nd from MD lord — gains & family matters', 3: '3rd — effort, courage, short travel', 4: '4th — comfort, home & property', 5: '5th — intelligence, children, good fortune', 6: '6/8 relation (shadashtaka) — friction, health or disputes need care', 7: '7th — partnerships & travel', 8: '6/8 relation (shadashtaka) — obstacles and sudden changes', 9: '9th — luck, dharma & mentors', 10: '10th — career action & status', 11: '11th — gains & fulfilment', 12: '2/12 relation — expenses, travel or losses' };
export function adPhal(k, md, ad) {
  const P = k.planets;
  const r = ((P[ad].sign - P[md].sign + 12) % 12) + 1;
  const qa = planetQuality(k, ad), qm = planetQuality(k, md);
  let score = qa * 0.6 + qm * 0.3 + ([6, 8, 12].includes(r) ? -0.3 : [1, 5, 9, 11, 10, 4].includes(r) ? 0.15 : 0);
  const ruled = P[ad].lordOf;
  const focus = [...new Set([...ruled, P[ad].house])].map((h) => HOUSES[h - 1].theme.split(',')[0].trim().toLowerCase());
  if (md === ad) return { rating: qualityLabel(score), text: `Own sub-period of ${nm(md)} — its natal promise shows most clearly. Focus: ${focus.join(', ')}.` };
  return { rating: qualityLabel(score), text: `${nm(ad)} is ${ord(r)} from ${nm(md)} (${REL_TXT[r]}). Focus: ${focus.join(', ')}.` };
}
