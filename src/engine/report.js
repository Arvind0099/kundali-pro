// Life Report (Jeevan Phal): personality, marriage & spouse, career, wealth, health, education,
// children, family, foreign, property, spirituality, life phases and numerology.
import { PLANETS, SIGNS, HOUSES, PLANET_IDS, SEVEN, ASPECTS } from './constants.js';
import { siderealLonFast, DAY } from './astro.js';
import { YEAR_MS } from './dasha.js';
import { DASHA_THEMES } from './texts.js';
import * as T from './texts2.js';

const nm = (p) => PLANETS[p].en;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uniq = (a) => [...new Set(a)];
const MAL = ['Su', 'Ma', 'Sa', 'Ra', 'Ke'];

export const lordOfHouse = (k, h) => SIGNS[(k.lagna.sign + h - 1) % 12].lord;
const signOfHouse = (k, h) => (k.lagna.sign + h - 1) % 12;
const aspectsSign = (k, p, sign) => ASPECTS[p].some((n) => (k.planets[p].sign + n - 1) % 12 === sign);
const conj = (k, a, b) => k.planets[a].sign === k.planets[b].sign;
const linked = (k, a, b) => a === b || conj(k, a, b) || (aspectsSign(k, a, k.planets[b].sign) && aspectsSign(k, b, k.planets[a].sign)) || (SIGNS[k.planets[a].sign].lord === b && SIGNS[k.planets[b].sign].lord === a);
const DG = { exalted: 'exalted', debilitated: 'debilitated', moolatrikona: 'in moolatrikona', own: 'in its own sign', greatfriend: "in a great friend's sign", friend: "in a friend's sign", neutral: 'in a neutral sign', enemy: "in an enemy's sign", greatenemy: "in a great enemy's sign" };
const dg = (P) => DG[P.dignity.key] || P.dignity.label;
const themes = (h, n = 2) => HOUSES[h - 1].theme.split(',').slice(0, n).map((x) => x.trim().toLowerCase()).join(' and ');
const occ = (k, h) => PLANET_IDS.filter((p) => k.planets[p].house === h);

/** functional quality of a planet for this ascendant: -1 (troublesome) .. +1 (very supportive) */
export function planetQuality(k, p, depth = 0) {
  const P = k.planets[p];
  if (p === 'Ra' || p === 'Ke') {
    const disp = SIGNS[P.sign].lord;
    let q = depth > 1 ? 0 : planetQuality(k, disp, depth + 1) * 0.5;
    if ([3, 6, 11].includes(P.house)) q += 0.35;
    else if ([8, 12].includes(P.house)) q -= 0.25;
    return clamp(q, -1, 1);
  }
  let q = (P.dignity.score / 5) * 0.8 - 0.4;
  const ruled = P.lordOf;
  const tri = ruled.some((h) => [1, 5, 9].includes(h));
  const ken = ruled.some((h) => [4, 7, 10].includes(h));
  const dus = ruled.some((h) => [6, 8, 12].includes(h));
  if (tri && ken && ruled.some((h) => [5, 9].includes(h))) q += 0.5;
  else if (tri) q += dus ? 0.1 : 0.35;
  else if (ken) q += ['Su', 'Ma', 'Sa'].includes(p) ? 0.15 : 0;
  else if (dus) q -= 0.35;
  const h = P.house;
  if ([1, 4, 5, 7, 9, 10].includes(h)) q += 0.2;
  else if ([6, 8, 12].includes(h)) q -= 0.25;
  else if ([3, 11].includes(h)) q += ['Su', 'Ma', 'Sa'].includes(p) ? 0.15 : 0.05;
  const yg = (k.yogas || []).filter((y) => (y.planets || []).includes(p) && y.strength !== 'Weak').length;
  q += Math.min(0.3, yg * 0.12);
  if (P.combust) q -= 0.15;
  return clamp(q, -1, 1);
}
export const qualityLabel = (q) => (q > 0.35 ? 'Excellent' : q > 0.1 ? 'Good' : q > -0.15 ? 'Mixed' : 'Challenging');
const scoreLabel = (s) => (s >= 72 ? 'Excellent' : s >= 58 ? 'Good' : s >= 42 ? 'Average' : 'Needs care');
const pq = (k, p) => planetQuality(k, p);
const q2s = (q) => Math.round(50 + q * 40);

/** windows of AD periods in an age range weighted by significator planets (+ optional per-month transit test) */
function dashaWindows(k, weights, fromAge, toAge, { monthTest, top = 4, minScore = 1.5 } = {}) {
  const birth = k.meta.utc;
  const a0 = birth + fromAge * YEAR_MS, a1 = birth + toAge * YEAR_MS;
  const out = [];
  for (const md of k.dasha.vimshottari.periods) {
    for (const ad of md.sub) {
      if (ad.e <= a0 || ad.s >= a1) continue;
      const base = (weights[md.lord] || 0) * 0.5 + (weights[ad.lord] || 0);
      if (base <= 0) continue;
      let s = Math.max(ad.s, a0), e = Math.min(ad.e, a1), frac = 0;
      if (monthTest) {
        const hits = [];
        let n = 0;
        for (let t = s; t < e; t += 30.44 * DAY) { n++; if (monthTest(t)) hits.push(t); }
        frac = n ? hits.length / n : 0;
        if (hits.length) { s = hits[0]; e = Math.min(e, hits[hits.length - 1] + 30.44 * DAY); }
      }
      const score = base + frac * 3 + (pq(k, ad.lord) + pq(k, md.lord) * 0.5);
      out.push({ s, e, md: md.lord, ad: ad.lord, score, transit: frac });
    }
  }
  const picked = [];
  for (const w of out.filter((x) => x.score >= minScore).sort((a, b) => b.score - a.score)) {
    if (picked.some((p) => !(w.e <= p.s || w.s >= p.e))) continue;
    picked.push(w);
    if (picked.length >= top) break;
  }
  const max = Math.max(...picked.map((p) => p.score), 1);
  return picked.sort((a, b) => a.s - b.s).map((w) => ({ ...w, strength: w.score / max > 0.85 ? 'Strong' : w.score / max > 0.65 ? 'Moderate' : 'Possible' }));
}

function prakriti(k) {
  const DOSHA_OF = { Su: 'Pitta', Ma: 'Pitta', Ke: 'Pitta', Mo: 'Kapha', Ve: 'Kapha', Ju: 'Kapha', Sa: 'Vata', Ra: 'Vata', Me: 'Vata' };
  const signDosha = (s) => ({ Fire: 'Pitta', Air: 'Vata', Water: 'Kapha' }[SIGNS[s].element] || (s === 1 ? 'Kapha' : 'Vata'));
  const c = { Vata: 0, Pitta: 0, Kapha: 0 };
  c[signDosha(k.lagna.sign)] += 2;
  c[signDosha(k.planets.Mo.sign)] += 1.5;
  c[DOSHA_OF[lordOfHouse(k, 1)]] += 1.5;
  occ(k, 1).forEach((p) => (c[DOSHA_OF[p]] += 1));
  const sorted = Object.entries(c).sort((a, b) => b[1] - a[1]);
  const main = sorted[0][1] - sorted[1][1] < 0.6 ? `${sorted[0][0]}-${sorted[1][0]}` : sorted[0][0];
  const tips = { Vata: 'keep a regular routine, warm food and good sleep', Pitta: 'avoid excess heat, spice and anger; stay hydrated', Kapha: 'exercise daily, eat light and avoid oversleeping' };
  return { type: main, counts: c, tip: tips[sorted[0][0]] };
}

function reduceNum(n) { while (n > 9) n = String(n).split('').reduce((a, d) => a + +d, 0); return n; }
const CHALDEAN = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
export function numerology(name, date) {
  const [y, m, d] = String(date).split('-').map(Number);
  const moolank = reduceNum(d);
  const bhagyank = reduceNum(String(y) .split('').concat(String(m).split(''), String(d).split('')).reduce((a, x) => a + +x, 0));
  const letters = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
  const naamank = letters ? reduceNum(letters.split('').reduce((a, c) => a + (CHALDEAN[c] || 0), 0)) : null;
  const mk = (n) => (n ? { number: n, ...T.NUMEROLOGY[n], planetName: nm(T.NUMEROLOGY[n].planet) } : null);
  return { moolank: mk(moolank), bhagyank: mk(bhagyank), naamank: mk(naamank), harmony: naamank ? T.NUMEROLOGY[moolank].friends.includes(naamank) || naamank === moolank || naamank === bhagyank : null };
}

export function lifeReport(k) {
  const P = k.planets, H = (h) => k.houses[h - 1], g = k.input.gender;
  const L = (h) => lordOfHouse(k, h);
  const now = k.meta.computedAt, birth = k.meta.utc;
  const age = (now - birth) / YEAR_MS;
  const fmtW = (w) => ({ ...w, label: `${nm(w.md)} – ${nm(w.ad)}`, past: w.e < now, current: w.s <= now && w.e > now });
  const sav = (h) => H(h).sav;
  const sec = (key, title, hi, score, summary, points, extra = {}) => ({ key, title, hi, score: Math.round(clamp(score, 5, 98)), rating: scoreLabel(score), summary, points, ...extra });
  const pt = (text, tone = 'neutral') => ({ text, tone });

  // ---------------- Personality
  const L1 = L(1);
  const ak = k.jaimini.karakas[0].planet;
  const el = Object.entries(k.balance.element).sort((a, b) => b[1] - a[1]);
  const pk = prakriti(k);
  const personality = sec('personality', 'Personality & Nature', 'स्वभाव', q2s(pq(k, L1)) + (sav(1) - 28), k.predictions.lagna, [
    pt(`Lagna lord ${nm(L1)} sits in your ${ord(P[L1].house)} house (${dg(P[L1])}) — much of life's focus goes to ${HOUSES[P[L1].house - 1].theme.toLowerCase()}.`, pq(k, L1) > 0.1 ? 'good' : pq(k, L1) < -0.15 ? 'bad' : 'neutral'),
    pt(`Moon in ${SIGNS[P.Mo.sign].en}, ${P.Mo.nakName} nakshatra: ${k.predictions.nakshatra}`),
    pt(`Dominant element: ${el[0][0]} (${el[0][1]} of 8) — ${{ Fire: 'driven, warm and action-oriented', Earth: 'practical, patient and grounded', Air: 'social, intellectual and communicative', Water: 'emotional, intuitive and caring' }[el[0][0]]}. ${el[3][1] === 0 ? `No ${el[3][0]} — consciously develop ${{ Fire: 'initiative', Earth: 'routine and practicality', Air: 'communication and flexibility', Water: 'emotional expression' }[el[3][0]]}.` : ''}`),
    pt(`Atmakaraka ${nm(ak)}: ${T.ATMAKARAKA[ak]}.`),
    pt(`Ayurvedic prakriti (astrological): ${pk.type} — ${pk.tip}.`),
  ], { prakriti: pk });

  // ---------------- Marriage & spouse
  const partner = g === 'female' ? 'husband' : g === 'male' ? 'wife' : 'partner';
  const karaka = g === 'female' ? 'Ju' : 'Ve';
  const L7 = L(7), s7 = signOfHouse(k, 7);
  const in7 = occ(k, 7);
  const dk = k.jaimini.karakas.find((c) => c.code === 'DK').planet;
  const nav7 = (k.vargas.D9.asc + 6) % 12;
  const ul = k.jaimini.arudhas.find((a) => a.code === 'UL');
  const traits = [
    `By the 7th house (${SIGNS[s7].en}): ${T.SPOUSE_SIGN[s7]}.`,
    ...in7.map((p) => T.SPOUSE_PLANET[p]),
    `Darakaraka ${nm(dk)}: ${T.DK_SPOUSE[dk]}.`,
    `Navamsha 7th (${SIGNS[nav7].en}) adds: ${T.SPOUSE_SIGN[nav7].split(';')[0]}.`,
  ];
  const looksFrom = in7.find((p) => !['Ra', 'Ke'].includes(p)) || L7;
  const prof = uniq([L(4), ...occ(k, 4)].flatMap((p) => T.PROFESSIONS[p])).slice(0, 5);
  const direction = T.DIRECTIONS[s7 % 4];
  const loveLinks = [];
  const L5 = L(5);
  if (L5 !== L7 && linked(k, L5, L7)) loveLinks.push(`5th lord ${nm(L5)} linked with 7th lord ${nm(L7)}`);
  if (P[L7].house === 5) loveLinks.push('7th lord in the 5th house');
  if (P[L5].house === 7) loveLinks.push('5th lord in the 7th house');
  if (conj(k, 'Ve', 'Ma') || conj(k, 'Ve', 'Ra')) loveLinks.push(`Venus with ${conj(k, 'Ve', 'Ma') ? 'Mars' : 'Rahu'}`);
  if (['Ra'].some((p) => [5, 7].includes(P[p].house))) loveLinks.push(`Rahu in the ${ord(P.Ra.house)} house`);
  const loveScore = clamp(loveLinks.length * 30, 0, 100);
  const delay = [], early = [];
  if (in7.includes('Sa') || aspectsSign(k, 'Sa', s7)) delay.push('Saturn influences the 7th house');
  if (conj(k, L7, 'Sa') && L7 !== 'Sa') delay.push('7th lord joined by Saturn');
  if ([6, 8, 12].includes(P[L7].house)) delay.push(`7th lord in the ${ord(P[L7].house)} house`);
  if (P[karaka].dignity.key === 'debilitated' || P[karaka].combust) delay.push(`${nm(karaka)} (marriage karaka) is ${P[karaka].combust ? 'combust' : 'debilitated'}`);
  if (in7.some((p) => ['Ra', 'Ke'].includes(p))) delay.push('Rahu/Ketu axis on the 7th house');
  if (k.doshas.mangal.present && !k.doshas.mangal.cancellations.length) delay.push('Mangal dosha');
  if ([1, 4, 5, 7, 9, 10, 11].includes(P[L7].house) && !conj(k, L7, 'Sa')) early.push(`7th lord well placed in the ${ord(P[L7].house)} house`);
  if (['exalted', 'own', 'moolatrikona', 'greatfriend', 'friend'].includes(P[karaka].dignity.key) && !P[karaka].combust) early.push(`${nm(karaka)} is strong (${P[karaka].dignity.label})`);
  if (in7.some((p) => ['Ju', 'Ve', 'Me'].includes(p))) early.push('benefic planet in the 7th house');
  if (aspectsSign(k, 'Ju', s7)) early.push('Jupiter aspects the 7th house');
  const timingNote = delay.length > early.length + 1 ? 'Indications point to a later or delayed marriage (often after 28–30); patience brings a stable bond.' : early.length > delay.length ? 'Indications favour marriage at the usual age or earlier (roughly 22–28).' : 'Mixed indications — marriage around the normal age with some effort or adjustments.';
  // significators & double transit
  const w = {}; const addW = (p, v) => (w[p] = (w[p] || 0) + v);
  addW(L7, 3); addW(karaka, 2.5); in7.forEach((p) => addW(p, 2)); addW(dk, 1.5); addW(L(2), 1); addW(L(11), 0.8);
  if (g !== 'female') addW('Ju', 0.5);
  ['Ra', 'Ke'].forEach((n) => { if (w[SIGNS[P[n].sign].lord] >= 2) addW(n, 1); });
  const targets = uniq([s7, P[L7].sign]);
  const juAsp = [0, 4, 6, 8], saAsp = [0, 2, 6, 9];
  const hitBy = (sg, asp) => targets.some((t) => asp.some((a) => (sg + a) % 12 === t));
  const dt = (t) => hitBy(Math.floor(siderealLonFast('Ju', new Date(t), k.input.ayanamsa) / 30), juAsp) && hitBy(Math.floor(siderealLonFast('Sa', new Date(t), k.input.ayanamsa) / 30), saAsp);
  const mWin = dashaWindows(k, w, g === 'female' ? 19 : 21, 42, { monthTest: dt, top: 4 }).map(fmtW);
  const h7 = H(7);
  const mScore = 0.4 * h7.score + 30 * (pq(k, karaka) + 1) / 2 + 30 * (pq(k, L7) + 1) / 2;
  const marriage = sec('marriage', `Marriage & ${partner[0].toUpperCase() + partner.slice(1)}`, 'विवाह व जीवनसाथी', mScore,
    `Your ${partner} is likely to be ${T.SPOUSE_SIGN[s7].split(';')[0]}. ${T.SEVENTH_LORD_HOUSE[P[L7].house - 1][0].toUpperCase() + T.SEVENTH_LORD_HOUSE[P[L7].house - 1].slice(1)}.`,
    [
      ...delay.map((d) => pt(`Delay factor: ${d}.`, 'bad')),
      ...early.map((d) => pt(`Supportive: ${d}.`, 'good')),
      pt(timingNote),
      k.doshas.mangal.present ? pt(`Mangal dosha: ${k.doshas.mangal.effective}. ${k.doshas.mangal.cancellations.length ? 'It is reduced/cancelled.' : 'Traditionally matched with a Manglik partner.'}`, k.doshas.mangal.cancellations.length ? 'neutral' : 'bad') : pt('No Mangal dosha.', 'good'),
      ul ? pt(`Upapada (UL) in ${ul.signName}: ${T.SPOUSE_SIGN[ul.sign].split(';')[0]} family/background for the spouse.`) : null,
    ].filter(Boolean),
    {
      facts: [['Nature', traits[0].replace(/^By the 7th house \([^)]*\): /, '')], ['Appearance hint', T.LOOKS[looksFrom]], ['Likely professions', prof.join(', ')], ['Direction (traditional)', `${direction} of birthplace (${SIGNS[s7].element} sign on 7th)`], ['How you may meet', T.SEVENTH_LORD_HOUSE[P[L7].house - 1]], ['Love vs arranged', loveLinks.length ? `Love-marriage indications: ${loveLinks.join('; ')}` : 'Mostly arranged / family-involved marriage indicated']],
      traits, loveScore, windows: mWin, partner, karaka: nm(karaka),
    });

  // ---------------- Career
  const L10 = L(10), in10 = occ(k, 10);
  const amk = k.jaimini.karakas.find((c) => c.code === 'AmK').planet;
  const d10L = SIGNS[(k.vargas.D10.asc + 9) % 12].lord;
  const strongest = SEVEN.slice().sort((a, b) => k.shadbala[b].ratio - k.shadbala[a].ratio)[0];
  const cw = {}; const addC = (p, v) => (cw[p] = (cw[p] || 0) + v);
  addC(L10, 3); in10.forEach((p) => addC(p, 2)); addC(amk, 2); addC(d10L, 1.5); addC(strongest, 1);
  const topC = Object.entries(cw).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p]) => p);
  const fields = uniq(topC.flatMap((p) => T.PROFESSIONS[p].slice(0, 3))).slice(0, 8);
  const biz = H(7).score + 40 * (pq(k, 'Me') + 1) / 2 + ([1, 7, 10, 11].includes(P[L7].house) ? 15 : 0) + ([7, 10].includes(P.Ra.house) ? 10 : 0);
  const job = H(6).score + ([6].includes(P[L10].house) ? 20 : 0) + 40 * (pq(k, 'Sa') + 1) / 2;
  const govt = (P.Su.house === 10 || aspectsSign(k, 'Su', signOfHouse(k, 10)) || L10 === 'Su' || ['exalted', 'own'].includes(P.Su.dignity.key)) && pq(k, 'Su') > -0.2;
  const cWin = dashaWindows(k, cw, 22, 60, { top: 4 }).map(fmtW);
  const career = sec('career', 'Career & Profession', 'करियर व व्यवसाय', H(10).score * 0.5 + q2s(pq(k, L10)) * 0.5,
    `10th lord ${nm(L10)} in the ${ord(P[L10].house)} house: ${T.TENTH_LORD_HOUSE[P[L10].house - 1]}.`,
    [
      pt(`Best-suited fields: ${fields.join(', ')}.`, 'good'),
      in10.length ? pt(`${in10.map(nm).join(', ')} in the 10th house strongly colour your work life.`) : pt(`No planet in the 10th — career is shaped by its lord ${nm(L10)} and by Amatyakaraka ${nm(amk)}.`),
      pt(`Amatyakaraka (career karaka) is ${nm(amk)}; Dashamsha (D10) 10th lord is ${nm(d10L)}.`),
      pt(biz > job + 10 ? 'Business, self-employment or partnerships suit you more than a fixed job.' : job > biz + 10 ? 'A stable job / service suits you better than business.' : 'Both job and business can work — a job first, then independent work, is a common pattern for such charts.'),
      govt ? pt('Good indications for government, administration or positions of authority (strong Sun).', 'good') : null,
      pt(`10th house Sarvashtakavarga: ${sav(10)} bindus (${sav(10) >= 28 ? 'strong' : sav(10) < 22 ? 'needs effort' : 'average'}).`, sav(10) >= 28 ? 'good' : sav(10) < 22 ? 'bad' : 'neutral'),
    ].filter(Boolean), { fields, windows: cWin });

  // ---------------- Wealth
  const L2 = L(2), L11 = L(11), L12 = L(12);
  const dhana = k.yogas.filter((y) => /Dhana|Lakshmi|Chandra-Mangala/.test(y.name)).length;
  const wScore = 0.25 * (sav(2) + sav(11) - 40) * 2.5 + 25 + 25 * (pq(k, L2) + pq(k, L11) + 2) / 4 + 20 * (pq(k, 'Ju') + 1) / 2 + Math.min(15, dhana * 5);
  const ww = {}; [[L2, 2.5], [L11, 2.5], [L(9), 1.5], [L(5), 1], ['Ju', 1.5]].forEach(([p, v]) => (ww[p] = (ww[p] || 0) + v));
  const wealth = sec('wealth', 'Wealth & Finance', 'धन व संपत्ति', wScore,
    `Income comes mainly through ${themes(P[L11].house)} (11th lord ${nm(L11)} in the ${ord(P[L11].house)} house); savings are tied to ${themes(P[L2].house, 1)} (2nd lord in the ${ord(P[L2].house)}).`,
    [
      pt(`${dhana ? `${dhana} wealth yoga(s) present (${k.yogas.filter((y) => /Dhana|Lakshmi|Chandra-Mangala/.test(y.name)).map((y) => y.name).join(', ')}).` : 'No classical Dhana yoga — wealth grows steadily through effort.'}`, dhana ? 'good' : 'neutral'),
      pt(`2nd house ${sav(2)} and 11th house ${sav(11)} bindus vs 12th house ${sav(12)} — ${sav(11) >= sav(12) ? 'income tends to exceed expenses' : 'expenses can run high; budgeting is important'}.`, sav(11) >= sav(12) ? 'good' : 'bad'),
      pt(`12th lord ${nm(L12)} in the ${ord(P[L12].house)} house — spending goes towards ${HOUSES[P[L12].house - 1].theme.split(',')[0].toLowerCase()}.`),
      pt(`Jupiter (wealth karaka) is ${dg(P.Ju)} in the ${ord(P.Ju.house)} house — ${qualityLabel(pq(k, 'Ju')).toLowerCase()} support for prosperity.`, pq(k, 'Ju') > 0.1 ? 'good' : pq(k, 'Ju') < -0.15 ? 'bad' : 'neutral'),
      [5, 8, 11].includes(P.Ra.house) ? pt(`Rahu in the ${ord(P.Ra.house)} house: sudden gains are possible, but avoid gambling-like speculation.`, 'neutral') : null,
    ].filter(Boolean), { windows: dashaWindows(k, ww, 20, 70, { top: 4 }).map(fmtW) });

  // ---------------- Health
  const vuln = [];
  vuln.push(T.BODY[k.lagna.sign] + ' (lagna sign)');
  vuln.push(T.BODY[signOfHouse(k, 6)] + ' (6th house — disease)');
  [1, 6, 8].forEach((h) => occ(k, h).filter((p) => MAL.includes(p)).forEach((p) => vuln.push(`${PLANET_HEALTH(p)} (${nm(p)} in ${ord(h)})`)));
  SEVEN.filter((p) => P[p].dignity.key === 'debilitated' || P[p].combust).forEach((p) => vuln.push(`${PLANET_HEALTH(p)} (${nm(p)} weak)`));
  const moonAff = ['Sa', 'Ra', 'Ke'].filter((p) => conj(k, 'Mo', p));
  const hW = {}; [[L(6), 2], [L(8), 2], ...['Ra', 'Ke'].filter((p) => [1, 6, 8].includes(P[p].house)).map((p) => [p, 1.5])].forEach(([p, v]) => (hW[p] = (hW[p] || 0) + v));
  const careW = dashaWindows(k, hW, Math.max(0, Math.floor(age)), Math.floor(age) + 40, { top: 3, minScore: 1 }).map(fmtW);
  const health = sec('health', 'Health & Vitality', 'स्वास्थ्य', 0.4 * H(1).score + 30 * (pq(k, L1) + 1) / 2 + 30 * clamp(k.shadbala.Su.ratio - 0.5, 0, 1),
    `Vitality is ${scoreLabel(0.4 * H(1).score + 30 * (pq(k, L1) + 1) / 2 + 30 * clamp(k.shadbala.Su.ratio - 0.5, 0, 1)).toLowerCase()}: lagna lord ${nm(L1)} is ${dg(P[L1])} and the 1st house has ${sav(1)} bindus. Constitution: ${pk.type}.`,
    [
      pt(`Areas to look after: ${uniq(vuln).slice(0, 5).join('; ')}.`, 'bad'),
      pt(`Mind & emotions: Moon is ${dg(P.Mo)}${moonAff.length ? `, joined by ${moonAff.map(nm).join(', ')} — practise meditation, avoid overthinking` : ', fairly stable'}; ${k.panchang.tithi.paksha === 'Shukla' ? 'waxing Moon gives resilience' : 'waning Moon — rest and routine help'}.`, moonAff.length ? 'bad' : 'good'),
      pt(`Lifestyle tip for ${pk.type}: ${pk.tip}.`),
      k.doshas.sadesati.cycles.length ? pt(`Sade Sati periods (${k.doshas.sadesati.cycles.filter((c) => c.e > now).slice(0, 2).map((c) => `${new Date(c.s).getUTCFullYear()}–${new Date(c.e).getUTCFullYear()}`).join(', ')}) call for extra care of health and stress.`) : null,
    ].filter(Boolean), { windows: careW, windowsTitle: 'Periods needing extra health care' });

  // ---------------- Education
  const L4 = L(4), L9 = L(9);
  const eduYogas = k.yogas.filter((y) => /Saraswati|Budhaditya|Kalanidhi|Bhadra|Hamsa/.test(y.name)).map((y) => y.name);
  const eduFields = uniq([L5, ...occ(k, 5), 'Me'].flatMap((p) => T.PROFESSIONS[p].slice(0, 2))).slice(0, 6);
  const education = sec('education', 'Education & Intellect', 'शिक्षा व बुद्धि', 0.3 * H(5).score + 0.2 * H(4).score + 25 * (pq(k, 'Me') + 1) / 2 + 25 * (pq(k, 'Ju') + 1) / 2 + eduYogas.length * 4,
    `5th lord ${nm(L5)} (${dg(P[L5])}) in the ${ord(P[L5].house)} house and Mercury ${dg(P.Me)} shape your learning style.`,
    [
      eduYogas.length ? pt(`Learning yogas: ${eduYogas.join(', ')}.`, 'good') : null,
      pt(`Subjects that suit you: ${eduFields.join(', ')}.`),
      pt(`Higher education (9th lord ${nm(L9)}): ${qualityLabel(pq(k, L9)).toLowerCase()} support${[9, 12].includes(P.Ra.house) || [12].includes(P[L9].house) ? '; studies abroad are possible' : ''}.`, pq(k, L9) > 0.1 ? 'good' : 'neutral'),
      occ(k, 5).some((p) => ['Sa', 'Ra', 'Ke'].includes(p)) ? pt(`${occ(k, 5).filter((p) => ['Sa', 'Ra', 'Ke'].includes(p)).map(nm).join(', ')} in 5th: breaks or changes in studies are possible; consistency is the key.`, 'bad') : null,
    ].filter(Boolean));

  // ---------------- Children
  const in5 = occ(k, 5);
  const children = sec('children', 'Children & Progeny', 'संतान', 0.4 * H(5).score + 30 * (pq(k, L5) + 1) / 2 + 30 * (pq(k, 'Ju') + 1) / 2,
    `5th house in ${SIGNS[signOfHouse(k, 5)].en} with ${sav(5)} bindus; its lord ${nm(L5)} is in the ${ord(P[L5].house)} house and Jupiter (putrakaraka) is ${dg(P.Ju)}.`,
    [
      in5.length ? pt(`${in5.map(nm).join(', ')} in the 5th house.${in5.includes('Sa') ? ' Saturn can delay progeny.' : ''}${in5.includes('Ra') || in5.includes('Ke') ? ' Nodes ask for care and remedies (Santan Gopal mantra traditionally).' : ''}${in5.includes('Ju') ? ' Jupiter here is a blessing for children.' : ''}`, in5.some((p) => ['Sa', 'Ra', 'Ke'].includes(p)) ? 'bad' : 'good') : null,
      [6, 8, 12].includes(P[L5].house) ? pt(`5th lord in the ${ord(P[L5].house)} house — children may come with some delay or effort.`, 'bad') : pt(`5th lord well placed — children bring happiness.`, 'good'),
      pt(`Children are likely to be ${{ Fire: 'energetic and independent', Earth: 'practical and steady', Air: 'intelligent and communicative', Water: 'sensitive and caring' }[SIGNS[signOfHouse(k, 5)].element]} (5th sign element).`),
    ].filter(Boolean));

  // ---------------- Family
  const family = sec('family', 'Parents & Siblings', 'माता-पिता व भाई-बहन', 0.33 * (H(4).score + H(9).score + H(3).score),
    `Father (Sun, 9th lord ${nm(L9)}): ${qualityLabel((pq(k, 'Su') + pq(k, L9)) / 2).toLowerCase()} · Mother (Moon, 4th lord ${nm(L4)}): ${qualityLabel((pq(k, 'Mo') + pq(k, L4)) / 2).toLowerCase()} · Siblings (Mars, 3rd lord ${nm(L(3))}): ${qualityLabel((pq(k, 'Ma') + pq(k, L(3))) / 2).toLowerCase()}.`,
    [
      pt(`Father: Sun is ${dg(P.Su)} in the ${ord(P.Su.house)} house${conj(k, 'Su', 'Sa') || conj(k, 'Su', 'Ra') ? ' — some differences or distance with father; respect brings blessings' : ' — support and guidance from father'}.`, conj(k, 'Su', 'Sa') || conj(k, 'Su', 'Ra') ? 'bad' : 'good'),
      pt(`Mother: Moon is ${dg(P.Mo)}${moonAff.length ? ` with ${moonAff.map(nm).join(', ')} — mother may face stress; care for her health` : ' — caring bond with mother'}.`, moonAff.length ? 'bad' : 'good'),
      pt(`Siblings: 3rd house ${sav(3)} bindus, 11th house ${sav(11)} — ${sav(3) + sav(11) >= 58 ? 'supportive siblings and friends' : 'self-reliance with fewer or busy siblings'}.`),
    ]);

  // ---------------- Foreign
  let fs = 0; const fr = [];
  if ([1, 4, 7, 9, 10, 12].includes(P.Ra.house)) { fs += 1; fr.push(`Rahu in the ${ord(P.Ra.house)} house`); }
  if ([9, 12].includes(P[L12].house) || P[L12].house === 1) { fs += 1; fr.push(`12th lord in the ${ord(P[L12].house)} house`); }
  if (P[L9].house === 12) { fs += 1; fr.push('9th lord in the 12th house'); }
  if ([6, 8, 12].includes(P[L4].house)) { fs += 1; fr.push(`4th lord (homeland) in the ${ord(P[L4].house)} house`); }
  if (P.Mo.house === 12 || P.Mo.house === 9) { fs += 0.5; fr.push(`Moon in the ${ord(P.Mo.house)} house`); }
  if (SIGNS[k.lagna.sign].element === 'Water' || SIGNS[signOfHouse(k, 12)].quality === 'Movable') { fs += 0.5; fr.push('movable/water sign influence'); }
  const fW = { Ra: 2, [L12]: 2, [L9]: 1 };
  const foreign = sec('foreign', 'Foreign Travel & Settlement', 'विदेश यात्रा', 25 + fs * 18,
    fs >= 3 ? 'Strong indications of foreign travel and possible settlement abroad.' : fs >= 1.5 ? 'Good chances of foreign travel; settlement depends on dasha support.' : 'Mostly domestic life; short foreign trips are possible.',
    fr.length ? fr.map((r) => pt(r, 'good')) : [pt('Few classical foreign-travel indicators.')], { rating: fs >= 3 ? 'High chance' : fs >= 1.5 ? 'Moderate' : 'Low', windows: dashaWindows(k, fW, Math.max(16, Math.floor(age) - 5), 65, { top: 3 }).map(fmtW), windowsTitle: 'Likely travel / relocation periods' });

  // ---------------- Property
  const property = sec('property', 'Property & Vehicles', 'भूमि-भवन व वाहन', 0.4 * H(4).score + 20 * (pq(k, L4) + 1) / 2 + 20 * (pq(k, 'Ma') + 1) / 2 + 20 * (pq(k, 'Ve') + 1) / 2,
    `4th house in ${SIGNS[signOfHouse(k, 4)].en} (${sav(4)} bindus), 4th lord ${nm(L4)} in the ${ord(P[L4].house)} house.`,
    [
      pt(`Land & house (Mars): ${qualityLabel(pq(k, 'Ma')).toLowerCase()} · Vehicles & comforts (Venus): ${qualityLabel(pq(k, 'Ve')).toLowerCase()}.`),
      occ(k, 4).length ? pt(`${occ(k, 4).map(nm).join(', ')} in the 4th house influence home life.`, occ(k, 4).some((p) => MAL.includes(p)) ? 'bad' : 'good') : null,
      k.yogas.some((y) => y.planets?.includes(L4) && /Raja|Dhana|Parivartana/.test(y.name)) ? pt('4th lord participates in a Raja/Dhana yoga — property gains are well supported.', 'good') : null,
    ].filter(Boolean), { windows: dashaWindows(k, { [L4]: 2.5, Ma: 1.5, Ve: 1.2 }, 25, 65, { top: 3 }).map(fmtW) });

  // ---------------- Spirituality
  const spirit = sec('spirituality', 'Spirituality & Dharma', 'आध्यात्म व धर्म', 0.3 * H(9).score + 0.2 * H(12).score + 25 * (pq(k, 'Ju') + 1) / 2 + ([9, 12, 4, 8].includes(P.Ke.house) ? 15 : 5),
    `Karakamsha in ${SIGNS[k.jaimini.karakamsha].en}; Ishta Devata: ${k.remedies.ishtaDevata.deity}. Ketu in the ${ord(P.Ke.house)} house shows where detachment comes naturally.`,
    [
      pt(`9th house (dharma) ${sav(9)} bindus; 9th lord ${nm(L9)} ${dg(P[L9])} in the ${ord(P[L9].house)} house.`),
      [12].includes(P.Ke.house) || [12, 9].includes(P.Ju.house) ? pt('Strong moksha indications — meditation, pilgrimage and service bring deep peace.', 'good') : pt('Spiritual growth comes through family duties, discipline and service.'),
    ]);

  // ---------------- Life phases (Mahadasha ratings)
  const phases = k.dasha.vimshottari.periods.filter((p) => p.e > birth && p.s < birth + 100 * YEAR_MS).map((p) => {
    const q = pq(k, p.lord);
    const ruled = P[p.lord].lordOf;
    return { lord: p.lord, s: p.s, e: p.e, quality: q, label: qualityLabel(q), current: p.s <= now && p.e > now, ageFrom: Math.max(0, (p.s - birth) / YEAR_MS), ageTo: (p.e - birth) / YEAR_MS,
      text: `${nm(p.lord)} ${ruled.length ? `(lord of ${ruled.map(ord).join(' & ')})` : '(shadow planet)'} in your ${ord(P[p.lord].house)} house: ${DASHA_THEMES[p.lord]}. Focus on ${themes(P[p.lord].house)}.` };
  });
  const future = phases.filter((p) => p.e > now);
  const best = future.filter((p) => p.s < now + 35 * YEAR_MS).sort((a, b) => b.quality - a.quality).slice(0, 2);

  // ---------------- Summary
  const areas = k.lifeAreas.slice().sort((a, b) => b.score - a.score);
  const sections = [marriage, career, wealth, health, education, children, family, foreign, property, spirit];
  const summary = [
    `${k.input.name ? k.input.name + ' has' : 'You have'} ${SIGNS[k.lagna.sign].en} ascendant with the Moon in ${SIGNS[P.Mo.sign].en} (${P.Mo.nakName}). ${k.predictions.lagna.split('. ').slice(0, 2).join('. ')}.`,
    `Strongest life areas: ${areas.slice(0, 3).map((a) => a.label.toLowerCase()).join(', ')}. Areas that need more conscious effort: ${areas.slice(-2).map((a) => a.label.toLowerCase()).join(' and ')}.`,
    best.length ? `Most supportive coming phases: ${best.map((b) => `${nm(b.lord)} Mahadasha (${new Date(b.s).getUTCFullYear()}–${new Date(b.e).getUTCFullYear()})`).join(' and ')}.` : '',
    `${k.yogas.length} classical yoga(s) present${k.yogas.filter((y) => y.strength === 'Strong').length ? `, notably ${k.yogas.filter((y) => y.strength === 'Strong').slice(0, 3).map((y) => y.name).join(', ')}` : ''}.`,
  ].filter(Boolean);

  return { summary, personality, sections, phases, numerology: numerology(k.input.name, k.input.date) };
}

function PLANET_HEALTH(p) { return T.PLANET_HEALTH[p]; }
