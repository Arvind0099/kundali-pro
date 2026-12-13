// Dosha analysis: Mangal, Kaal Sarp, Sade Sati, Pitra, Grahan, Guru Chandal, Shrapit, Angarak, Vish, Gandmool
import { PLANETS, SIGNS, NAKSHATRAS, NAK_LEN } from './constants.js';
import { norm, sep, DAY, siderealLonFast } from './astro.js';
import { KAALSARP_TYPES } from './texts.js';

const nm = (p) => PLANETS[p].en;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

export function mangalDosha(C) {
  const MH = [1, 2, 4, 7, 8, 12];
  const fromL = C.house('Ma'), fromM = C.houseFrom('Ma', C.moonSign), fromV = C.houseFrom('Ma', C.signs.Ve);
  const refs = { lagna: MH.includes(fromL), moon: MH.includes(fromM), venus: MH.includes(fromV) };
  const count = Object.values(refs).filter(Boolean).length;
  const ms = C.signs.Ma;
  const cancel = [];
  if ([0, 7].includes(ms)) cancel.push('Mars in its own sign (Aries/Scorpio)');
  if (ms === 9) cancel.push('Mars exalted in Capricorn');
  if (C.conj('Ma', 'Ju') || C.aspects('Ju', 'Ma')) cancel.push('Mars joined or aspected by Jupiter');
  if (C.conj('Ma', 'Mo')) cancel.push('Mars conjunct Moon (Chandra-Mangal)');
  if ([3, 4].includes(C.lagnaSign)) cancel.push('Cancer/Leo ascendant — Mars is Yogakaraka');
  const hs = { 1: [0], 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] };
  if (hs[fromL] && hs[fromL].includes(ms)) cancel.push(`Mars in ${ord(fromL)} house in ${SIGNS[ms].en} (classical exception)`);
  if ([4, 10].includes(ms)) cancel.push('Mars in Leo/Aquarius (exception per some traditions)');
  const present = count > 0;
  let level = 'None';
  if (present) level = refs.lagna && refs.moon ? 'High' : refs.lagna || refs.moon ? 'Medium' : 'Low';
  const effective = present && cancel.length === 0 ? level : present ? 'Cancelled / Reduced' : 'None';
  return {
    key: 'mangal', name: 'Mangal Dosha (Manglik / Kuja Dosha)', hi: 'मंगल दोष (मांगलिक)', present, level, effective,
    severity: present ? (cancel.length ? 20 : level === 'High' ? 85 : level === 'Medium' ? 60 : 35) : 0,
    details: [`Mars is in the ${ord(fromL)} house from Lagna${refs.lagna ? ' ✗' : ' ✓'}`, `${ord(fromM)} from Moon${refs.moon ? ' ✗' : ' ✓'}`, `${ord(fromV)} from Venus${refs.venus ? ' ✗' : ' ✓'}`],
    refs, cancellations: cancel,
    summary: !present ? 'Mars is not in 1, 2, 4, 7, 8 or 12 from Lagna, Moon or Venus — no Manglik dosha.' : cancel.length ? `Mars forms Manglik dosha from ${Object.keys(refs).filter((k) => refs[k]).join(' & ')}, but it is cancelled/reduced by ${cancel.length} factor(s).` : `Manglik dosha present from ${Object.keys(refs).filter((k) => refs[k]).join(' & ')}. Traditionally matched with another Manglik; effects reduce after age 28.`,
    remedies: ['Recite Hanuman Chalisa / Sundarkand on Tuesdays', 'Mangal Shanti puja; worship Kartikeya or Lord Hanuman', 'Kumbh Vivah / Vishnu Vivah ritual before marriage (tradition)', 'Donate red lentils (masoor), jaggery on Tuesdays', 'Wear red coral only after expert consultation'],
  };
}

export function kaalSarp(C) {
  const R = C.P.Ra.lon;
  const seven = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const arc = seven.map((p) => norm(C.P[p].lon - R)); // 0..180 = Rahu->Ketu side
  const side1 = seven.filter((p, i) => arc[seven.indexOf(p)] < 180);
  const side2 = seven.filter((p) => !side1.includes(p));
  const rh = C.house('Ra');
  const type = KAALSARP_TYPES[rh - 1];
  let present = false, partial = false, direction = null, outside = [];
  if (side1.length === 7 || side2.length === 7) { present = true; direction = side1.length === 7 ? 'Savya (Rahu → Ketu) — classic Kaal Sarp' : 'Apasavya (Ketu → Rahu) — also called Kaal Amrit Yoga'; }
  else if (side1.length === 6 || side2.length === 6) { partial = true; outside = side1.length === 6 ? side2 : side1; direction = side1.length === 6 ? 'Rahu → Ketu' : 'Ketu → Rahu'; }
  const withNodes = seven.filter((p) => C.conj(p, 'Ra') || C.conj(p, 'Ke'));
  const res = {
    key: 'kaalsarp', name: 'Kaal Sarp Dosha', hi: 'काल सर्प दोष', present: present || partial, full: present, partial,
    type: present || partial ? { ...type, house: rh } : null, direction, outside,
    severity: present ? (withNodes.length ? 60 : 80) : partial ? 40 : 0,
    level: present ? 'Full' : partial ? 'Partial (Anshik)' : 'None',
    details: [`Rahu ${ord(rh)} house (${SIGNS[C.signs.Ra].en}), Ketu ${ord(C.house('Ke'))} house (${SIGNS[C.signs.Ke].en})`, `Planets on Rahu→Ketu side: ${side1.map(nm).join(', ') || 'none'}`, `Planets on Ketu→Rahu side: ${side2.map(nm).join(', ') || 'none'}`],
    cancellations: withNodes.length && (present || partial) ? [`${withNodes.map(nm).join(', ')} in the same sign as a node — the "serpent's grip" is broken/softened`] : [],
    summary: present ? `All seven planets lie on one side of the Rahu–Ketu axis: ${type.name} Kaal Sarp (${direction}). ${type.effect}` : partial ? `Six planets are hemmed by the nodes; ${outside.map(nm).join(', ')} is outside — Partial (Anshik) ${type.name} Kaal Sarp; milder effects.` : 'Planets are distributed on both sides of the Rahu–Ketu axis — no Kaal Sarp dosha.',
    remedies: ['Kaal Sarp Dosh Nivaran puja at Trimbakeshwar (Nashik), Ujjain (Mahakaleshwar) or Srikalahasti', 'Chant Maha Mrityunjaya mantra 108 times daily', 'Worship Lord Shiva with milk abhishek on Mondays; Nag Panchami puja', 'Rahu-Ketu beej mantra japa; feed birds and dogs', 'Recite Sarpa Suktam / Navnag Stotra'],
  };
  return res;
}

export function minorDoshas(C, moonLon) {
  const out = [];
  const P = C.P;
  // Pitra
  const pt = [];
  if (C.conj('Su', 'Ra')) pt.push('Sun conjunct Rahu');
  if (C.conj('Su', 'Ke')) pt.push('Sun conjunct Ketu');
  if (C.conj('Su', 'Sa')) pt.push('Sun conjunct Saturn');
  if (C.house('Ra') === 9) pt.push('Rahu in 9th house');
  if (C.house('Ke') === 9) pt.push('Ketu in 9th house');
  const l9 = C.lordOf(9);
  if (['Ra', 'Ke'].some((n) => C.conj(l9, n))) pt.push(`9th lord ${nm(l9)} conjunct a node`);
  out.push({ key: 'pitra', name: 'Pitra Dosha', hi: 'पितृ दोष', present: pt.length > 0, level: pt.length >= 2 ? 'High' : pt.length ? 'Medium' : 'None', severity: Math.min(90, pt.length * 35), details: pt, summary: pt.length ? `Ancestral karmic debt indicated by: ${pt.join('; ')}. May cause obstacles in progeny, career or family harmony.` : 'No significant affliction to Sun / 9th house by nodes or Saturn.', remedies: ['Perform Shraddha & Tarpan during Pitru Paksha', 'Narayan Bali / Tripindi Shraddha at Gaya, Trimbakeshwar or Haridwar', 'Feed Brahmins, crows and cows on Amavasya', 'Offer water to Peepal tree on Saturdays'] });

  // Grahan
  const gr = [];
  for (const L of ['Su', 'Mo']) for (const n of ['Ra', 'Ke']) if (C.conj(L, n)) gr.push(`${nm(L)} with ${nm(n)} (${sep(P[L].lon, P[n].lon).toFixed(1)}° apart)`);
  out.push({ key: 'grahan', name: 'Grahan Dosha', hi: 'ग्रहण दोष', present: gr.length > 0, level: gr.some((g) => parseFloat(g.split('(')[1]) < 12) ? 'High' : gr.length ? 'Medium' : 'None', severity: gr.length ? 55 : 0, details: gr, summary: gr.length ? `Luminary eclipsed by a node: ${gr.join('; ')}. Can affect confidence, mind or the parent signified.` : 'Sun and Moon are free from Rahu/Ketu conjunction.', remedies: ['Surya / Chandra beej mantra japa', 'Recite Aditya Hridayam (Sun) or Shiva worship (Moon)', 'Donate during eclipses; Rahu-Ketu shanti'] });

  // Guru Chandal
  const gc = ['Ra', 'Ke'].filter((n) => C.conj('Ju', n));
  out.push({ key: 'guruchandal', name: 'Guru Chandal Yoga', hi: 'गुरु चांडाल योग', present: gc.length > 0, level: gc.length ? 'Medium' : 'None', severity: gc.length ? 50 : 0, details: gc.map((n) => `Jupiter conjunct ${nm(n)} in ${SIGNS[C.signs.Ju].en}`), summary: gc.length ? 'Jupiter (wisdom) joined by a node: unconventional beliefs, conflicts with teachers, judgement errors — or brilliant out-of-box thinking if Jupiter is strong.' : 'Jupiter is free from Rahu/Ketu.', remedies: ['Guru beej mantra; respect teachers and elders', 'Donate yellow items / chana dal on Thursdays', 'Worship Lord Vishnu; recite Vishnu Sahasranama'] });

  // Shrapit
  const sh = C.conj('Sa', 'Ra');
  out.push({ key: 'shrapit', name: 'Shrapit Dosha', hi: 'श्रापित दोष', present: sh, level: sh ? 'Medium' : 'None', severity: sh ? 55 : 0, details: sh ? [`Saturn and Rahu together in ${SIGNS[C.signs.Sa].en} (${ord(C.house('Sa'))} house)`] : [], summary: sh ? 'Saturn–Rahu conjunction indicates karmic delays; patience and service reduce effects.' : 'Saturn and Rahu are not conjunct.', remedies: ['Shani & Rahu shanti puja', 'Serve the elderly and labourers; donate black sesame on Saturdays', 'Recite Hanuman Chalisa daily'] });

  // Angarak
  const an = ['Ra', 'Ke'].filter((n) => C.conj('Ma', n));
  out.push({ key: 'angarak', name: 'Angarak Yoga', hi: 'अंगारक योग', present: an.length > 0, level: an.length ? 'Medium' : 'None', severity: an.length ? 50 : 0, details: an.map((n) => `Mars conjunct ${nm(n)}`), summary: an.length ? 'Mars with a node: anger, impulsiveness, accident-proneness; channel energy into sport, engineering or discipline.' : 'Mars is free from Rahu/Ketu.', remedies: ['Hanuman worship on Tuesdays', 'Mangal & Rahu mantra japa', 'Avoid rash driving; donate blood if healthy'] });

  // Vish yoga
  const vi = C.conj('Mo', 'Sa');
  out.push({ key: 'vish', name: 'Vish (Visha) Yoga', hi: 'विष योग', present: vi, level: vi ? 'Medium' : 'None', severity: vi ? 45 : 0, details: vi ? [`Moon and Saturn together in ${SIGNS[C.signs.Mo].en}`] : [], summary: vi ? 'Moon–Saturn conjunction: tendency to sadness, worry, emotional restraint; strong sense of duty.' : 'Moon and Saturn are not conjunct.', remedies: ['Shiva abhishek on Mondays', 'Shani mantra on Saturdays', 'Meditation / pranayama for mental peace'] });

  // Gandmool
  const ni = Math.floor(moonLon / NAK_LEN);
  const gm = [0, 8, 9, 17, 18, 26].includes(ni);
  const pada = Math.floor((moonLon % NAK_LEN) / (NAK_LEN / 4)) + 1;
  const severe = (ni === 8 && pada === 4) || (ni === 17 && pada === 4) || (ni === 18 && pada === 1) || (ni === 26 && pada === 4) || (ni === 0 && pada === 1) || (ni === 9 && pada === 1);
  out.push({ key: 'gandmool', name: 'Gandmool Nakshatra', hi: 'गंडमूल नक्षत्र', present: gm, level: gm ? (severe ? 'High' : 'Low') : 'None', severity: gm ? (severe ? 60 : 30) : 0, details: gm ? [`Moon in ${NAKSHATRAS[ni].en} pada ${pada}${severe ? ' (junction pada — more sensitive)' : ''}`] : [], summary: gm ? 'Birth in a Gandmool (junction) nakshatra. Tradition advises Moola Shanti puja on the 27th day after birth (when the Moon returns to the same nakshatra).' : 'Moon is not in a Gandmool nakshatra.', remedies: ['Gandmool / Moola Shanti puja', 'Recite Mahamrityunjaya mantra', 'Donate as per nakshatra lord'] });

  return out;
}

/** Saturn sign timeline + Sade Sati / Dhaiya phases relative to natal Moon sign */
export function sadeSati(moonSign, birthMs, nowMs, ayanKind) {
  const sat = (t) => Math.floor(siderealLonFast('Sa', new Date(t), ayanKind) / 30);
  const start = birthMs - 3 * 365.25 * DAY, end = birthMs + 100 * 365.25 * DAY;
  const step = 15 * DAY;
  const segs = [];
  let t = start, s = sat(t), segStart = start;
  while (t < end) {
    const t2 = Math.min(t + step, end);
    const s2 = sat(t2);
    if (s2 !== s) {
      let a = t, b = t2;
      for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (sat(m) === s) a = m; else b = m; }
      segs.push({ sign: s, s: segStart, e: b });
      segStart = b; s = s2;
    }
    t = t2;
  }
  segs.push({ sign: s, s: segStart, e: end });
  const rel = (sg) => ((sg - moonSign + 12) % 12) + 1; // house of Saturn from Moon
  const phaseOf = (r) => (r === 12 ? 'Rising (1st phase)' : r === 1 ? 'Peak (2nd phase)' : r === 2 ? 'Setting (3rd phase)' : r === 4 ? 'Kantaka Shani (Dhaiya, 4th)' : r === 8 ? 'Ashtama Shani (Dhaiya, 8th)' : null);
  const phases = segs.map((g) => ({ ...g, house: rel(g.sign), phase: phaseOf(rel(g.sign)) })).filter((g) => g.phase);
  // merge consecutive phase segments into Sade Sati cycles
  const cycles = [];
  let cur = null;
  for (const g of phases) {
    const isSS = [12, 1, 2].includes(g.house);
    if (!isSS) continue;
    if (cur && g.s - cur.e < 400 * DAY) { cur.e = g.e; cur.parts.push(g); }
    else { cur = { s: g.s, e: g.e, parts: [g] }; cycles.push(cur); }
  }
  const dhaiya = phases.filter((g) => [4, 8].includes(g.house));
  const nowSeg = segs.find((g) => nowMs >= g.s && nowMs < g.e);
  const nowHouse = nowSeg ? rel(nowSeg.sign) : null;
  const current = nowHouse && phaseOf(nowHouse) ? { phase: phaseOf(nowHouse), sign: SIGNS[nowSeg.sign].en, s: nowSeg.s, e: nowSeg.e, sadeSati: [12, 1, 2].includes(nowHouse) } : null;
  return {
    key: 'sadesati', name: 'Shani Sade Sati', hi: 'शनि साढ़े साती', moonSign: SIGNS[moonSign].en,
    present: !!(current && current.sadeSati), current, nowSaturnSign: nowSeg ? SIGNS[nowSeg.sign].en : null, nowHouseFromMoon: nowHouse,
    cycles: cycles.map((c) => ({ s: c.s, e: c.e, parts: c.parts.map((p) => ({ s: p.s, e: p.e, phase: p.phase, sign: SIGNS[p.sign].en })) })),
    dhaiya: dhaiya.map((d) => ({ s: d.s, e: d.e, phase: d.phase, sign: SIGNS[d.sign].en })),
    severity: current ? (current.sadeSati ? (nowHouse === 1 ? 75 : 55) : 40) : 0,
    remedies: ['Recite Hanuman Chalisa on Tuesdays & Saturdays', 'Offer mustard oil to Shani Dev on Saturdays; light a sesame-oil lamp under Peepal', 'Shani beej mantra: ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', 'Donate black sesame, urad, iron, blankets to the needy', 'Shani Stotra by King Dasharatha; serve the elderly and labourers'],
  };
}
