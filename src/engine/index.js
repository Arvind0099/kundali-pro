// Kundali Pro engine — complete Vedic birth chart computation
import { PLANET_IDS, SEVEN, PLANETS, SIGNS, NAKSHATRAS, NAK_LEN, DASHA_ORDER, DASHA_YEARS, VARGAS, HOUSES, ASPECTS, VARAS, GEMS, SHADBALA_REQ } from './constants.js';
import { norm, sep, DAY, grahaPositions, lagnaMc, sripatiBhavas, bhavaOf, solarDay, sunHourAngle, sunTimeOfLongitude, ayanamsaLabel, siderealLonFast, siderealLon, jdUT } from './astro.js';
import { vargaSign, d60Deity } from './vargas.js';
import { computePanchang } from './panchang.js';
import { vimshottari, yogini, currentChain, YEAR_MS, ashtottari, vimSub } from './dasha.js';
import { dignity, isCombust, baladi, jagradadi, ashtakavarga, shadbala, vimshopaka, compoundRel, naturalRel, temporalRel } from './strength.js';
import { buildContext } from './chart.js';
import { findYogas, negativeYogas } from './yogas.js';
import { mangalDosha, kaalSarp, minorDoshas, sadeSati } from './doshas.js';
import { gunaMilan, vashyaOf, VASHYA_N, porutham } from './matching.js';
import { LAGNA_TEXT, RASHI_TEXT, NAKSHATRA_TEXT, PLANET_HOUSE, DASHA_THEMES } from './texts.js';
import { lifeReport, planetQuality, numerology } from './report.js';
import { varshphal, currentAge } from './varshphal.js';
import { specialPoints, planetDetails, functionalNature, taraBala, charaDasha, bhaveshPhal, adPhal } from './advanced.js';
import { kpSystem } from './kp.js';
import { nabhasaYogas, moreYogas } from './nabhasa.js';
import { lalKitab } from './lalkitab.js';
import { dashaGuide } from './dashaguide.js';
import { transitDepth, transitHits, shubhDays, todayPanchang } from './gochar.js';
import { argala, rashiDrishti, bhavaBala, drishtiMatrix, dashaChhidra, vargaAnalysis } from './deep.js';
import { pitraAnalysis, pitruCalendar, vratCalendar, rashifal, festivalCalendar } from './pitra.js';

export const VERSION = '1.0.0';

function kpLords(lon) {
  const n = Math.floor(lon / NAK_LEN);
  const star = DASHA_ORDER[n % 9];
  const pos = lon - n * NAK_LEN;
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
  const sub = walk(star, NAK_LEN, pos);
  const subsub = walk(sub.lord, sub.span, pos - sub.start);
  return { star, sub: sub.lord, subsub: subsub.lord };
}

export function parseInput(input) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(input.date)) || !/^\d{2}:\d{2}(:\d{2})?$/.test(String(input.time || '12:00'))) throw new Error('Use date YYYY-MM-DD and time HH:MM[:SS].');
  if (['lat', 'lon'].some((key) => input[key] == null || String(input[key]).trim() === '')) throw new Error('Latitude and longitude are required.');
  const [y, m, d] = String(input.date).split('-').map(Number);
  const [hh, mm, ss = 0] = String(input.time || '12:00').split(':').map(Number);
  const tz = Number(input.tz ?? 5.5);
  const lat = Number(input.lat), lon = Number(input.lon);
  if (![y, m, d, hh, mm, ss, tz, lat, lon].every(Number.isFinite)) throw new Error('Invalid birth details: date, time, tz, lat and lon are required.');
  const calendar = new Date(Date.UTC(y, m - 1, d));
  if (y < 1800 || y > 2100 || calendar.getUTCMonth() !== m - 1 || calendar.getUTCDate() !== d || hh > 23 || mm > 59 || ss > 59) throw new Error('Enter a valid date (1800–2100) and time.');
  if (Math.abs(lon) > 180 || Math.abs(tz) > 14) throw new Error('Longitude must be within ±180° and UTC offset within ±14 hours.');
  if (input.ayanamsa && !['lahiri', 'kp', 'raman'].includes(input.ayanamsa)) throw new Error('Unknown ayanamsa.');
  if (input.node && !['mean', 'true'].includes(input.node)) throw new Error('Unknown node setting.');
  if (Math.abs(lat) > 66.5) throw new Error('Latitude beyond the polar circle is not supported for house computation.');
  const utc = Date.UTC(y, m - 1, d, hh, mm, ss) - tz * 3600000;
  return { ...input, y, m, d, hh, mm, ss, tz, lat, lon, utc, ayanamsa: input.ayanamsa || 'lahiri', node: input.node || 'mean', gender: input.gender || 'male' };
}

const signObj = (s) => ({ index: s, en: SIGNS[s].en, sa: SIGNS[s].sa, hi: SIGNS[s].hi, lord: SIGNS[s].lord });

// A small, bounded comparison; this is sensitivity sampling, not birth-time rectification.
export function birthTimeSensitivity(rawInput, minutes = 15) {
  const i = parseInput(rawInput);
  if (![5, 15, 30, 60].includes(minutes)) throw new Error('Choose 5, 15, 30 or 60 minutes.');
  return [-minutes, 0, minutes].map((offset) => {
    const date = new Date(i.utc + offset * 60000);
    const asc = lagnaMc(date, i.lat, i.lon, i.ayanamsa).asc;
    const moon = grahaPositions(date, i.ayanamsa, i.node).planets.Mo.lon;
    return { offset, utc: date.getTime(), asc, sign: Math.floor(asc / 30), navamsa: vargaSign(asc, 9), moonSign: Math.floor(moon / 30), nakshatra: Math.floor(moon / NAK_LEN), pada: Math.floor((moon % NAK_LEN) / (NAK_LEN / 4)) + 1 };
  });
}

export function computeKundali(rawInput, opts = {}) {
  const I = parseInput(rawInput);
  const date = new Date(I.utc);
  const nowMs = opts.now ?? rawInput.now ?? Date.now();
  const { planets: R, frame } = grahaPositions(date, I.ayanamsa, I.node);
  const LM = lagnaMc(date, I.lat, I.lon, I.ayanamsa);
  const lagnaSign = Math.floor(LM.asc / 30);
  const bh = sripatiBhavas(LM.asc, LM.mc);

  // ---------- base planet table
  const signs = Object.fromEntries(PLANET_IDS.map((p) => [p, Math.floor(R[p].lon / 30)]));
  const P = {};
  for (const p of PLANET_IDS) {
    const r = R[p];
    const sign = signs[p], deg = r.lon % 30;
    const ni = Math.floor(r.lon / NAK_LEN);
    const kp = kpLords(r.lon);
    const dig = dignity(p, sign, deg, signs, true);
    const nav = vargaSign(r.lon, 9);
    P[p] = {
      id: p, name: PLANETS[p].en, hi: PLANETS[p].hi, lon: r.lon, sign, signName: SIGNS[sign].en, deg,
      lat: r.lat, speed: r.speed, dec: r.dec, helioLon: r.helioLon,
      retro: p === 'Ra' || p === 'Ke' ? true : r.speed < 0,
      nakshatra: ni + 1, nakName: NAKSHATRAS[ni].en, pada: Math.floor((r.lon % NAK_LEN) / (NAK_LEN / 4)) + 1,
      nakLord: kp.star, subLord: kp.sub, subSubLord: kp.subsub,
      house: ((sign - lagnaSign + 12) % 12) + 1, bhava: bhavaOf(r.lon, bh.sandhi),
      dignity: dig, navamsa: nav, vargottama: nav === sign, d60: d60Deity(r.lon),
      baladi: baladi(r.lon), jagradadi: jagradadi(dig),
    };
  }
  for (const p of PLANET_IDS) P[p].combust = p !== 'Su' && isCombust(p, P[p], P.Su);
  for (const p of PLANET_IDS) P[p].lordOf = [...Array(12).keys()].map((i) => i + 1).filter((h) => SIGNS[(lagnaSign + h - 1) % 12].lord === p);
  for (const p of PLANET_IDS) P[p].aspectsHouses = ASPECTS[p].map((n) => ((P[p].house + n - 2) % 12) + 1);

  const lagnaNi = Math.floor(LM.asc / NAK_LEN);
  const lagnaKp = kpLords(LM.asc);
  const lagna = {
    lon: LM.asc, sign: lagnaSign, signName: SIGNS[lagnaSign].en, deg: LM.asc % 30, lord: SIGNS[lagnaSign].lord,
    nakshatra: lagnaNi + 1, nakName: NAKSHATRAS[lagnaNi].en, pada: Math.floor((LM.asc % NAK_LEN) / (NAK_LEN / 4)) + 1,
    nakLord: lagnaKp.star, subLord: lagnaKp.sub, navamsa: vargaSign(LM.asc, 9), mc: LM.mc, ramc: LM.ramc,
  };

  // ---------- vargas
  const vargas = {};
  for (const v of VARGAS) {
    vargas[v.key] = { d: v.d, name: v.name, area: v.area, asc: vargaSign(LM.asc, v.d), planets: Object.fromEntries(PLANET_IDS.map((p) => [p, vargaSign(P[p].lon, v.d)])) };
  }

  // ---------- panchang
  const pan = computePanchang({ date, lat: I.lat, lon: I.lon, tz: I.tz, sunLon: P.Su.lon, moonLon: P.Mo.lon, ayanKind: I.ayanamsa });

  // ---------- context / yogas / doshas
  const C = buildContext(P, lagnaSign);
  const navs = Object.fromEntries(PLANET_IDS.map((p) => [p, P[p].navamsa]));
  const more = moreYogas(C);
  const yogas = findYogas(C, { nav: navs, gender: I.gender, isDay: pan.isDayBirth }).concat(more.yogas);
  const negYogas = negativeYogas(C).concat(more.negative);
  const nabhasa = nabhasaYogas(C);
  const mangal = mangalDosha(C);
  const ks = kaalSarp(C);
  const minor = minorDoshas(C, P.Mo.lon);
  const ss = sadeSati(signs.Mo, I.utc, nowMs, I.ayanamsa);

  // ---------- dashas
  const vim = vimshottari(P.Mo.lon, I.utc, 3);
  const yog = yogini(P.Mo.lon, I.utc);
  const vimNow = currentChain(vim.periods, nowMs);
  const yogNow = currentChain(yog.periods, nowMs);

  // ---------- ashtakavarga
  const av = ashtakavarga(signs, lagnaSign);

  // ---------- shadbala
  const sd = solarDay(date, I.lat, I.lon);
  const isDay = pan.isDayBirth;
  let dayFrac = 0.5;
  if (sd) dayFrac = isDay ? (I.utc - sd.sunrise) / (sd.sunset - sd.sunrise) : (I.utc - sd.sunset) / (sd.nextSunrise - sd.sunset);
  const wdLocal = (t) => { const l = new Date(t + I.tz * 3600000); return l.getUTCDay(); };
  const meshaT = sunTimeOfLongitude(0, new Date(I.utc - (P.Su.lon / 0.9856) * DAY), I.ayanamsa);
  const masaT = sunTimeOfLongitude(Math.floor(P.Su.lon / 30) * 30, new Date(I.utc - ((P.Su.lon % 30) / 0.9856) * DAY), I.ayanamsa);
  const sbCtx = {
    P, signs, asc: LM.asc, mc: LM.mc, bhava: Object.fromEntries(SEVEN.map((p) => [p, P[p].bhava])),
    hourAngle: sunHourAngle(date, I.lon), isDay, dayFrac: Math.max(0, Math.min(0.9999, dayFrac)),
    weekdayLord: pan.vara.lord, horaLord: pan.hora?.lord, abdaLord: VARAS[wdLocal(meshaT.getTime())].lord, masaLord: VARAS[wdLocal(masaT.getTime())].lord,
  };
  const sb = shadbala(sbCtx);
  const vimsh = vimshopaka(P, signs);

  // ---------- relationships table
  const relations = {};
  for (const a of SEVEN) { relations[a] = {}; for (const b of SEVEN) if (a !== b) relations[a][b] = { natural: naturalRel(a, b), temporal: temporalRel(signs[a], signs[b]), compound: compoundRel(a, b, signs) }; }

  // ---------- jaimini
  const karakaNames = [['AK', 'Atmakaraka', 'Self, soul'], ['AmK', 'Amatyakaraka', 'Career, minister'], ['BK', 'Bhratrikaraka', 'Siblings, guru'], ['MK', 'Matrikaraka', 'Mother, education'], ['PK', 'Putrakaraka', 'Children, intelligence'], ['GK', 'Gnatikaraka', 'Rivals, disease'], ['DK', 'Darakaraka', 'Spouse, partners']];
  const karakas = [...SEVEN].sort((a, b) => P[b].deg - P[a].deg).map((p, i) => ({ planet: p, code: karakaNames[i][0], name: karakaNames[i][1], signifies: karakaNames[i][2], deg: P[p].deg }));
  const ak = karakas[0].planet;
  const arudhas = [];
  for (let h = 1; h <= 12; h++) {
    const S = (lagnaSign + h - 1) % 12;
    const L = SIGNS[S].lord;
    const n = ((signs[L] - S + 12) % 12) + 1;
    let a = (signs[L] + n - 1) % 12;
    const rel = ((a - S + 12) % 12) + 1;
    if (rel === 1 || rel === 7) a = (a + 9) % 12;
    arudhas.push({ house: h, code: h === 1 ? 'AL' : h === 12 ? 'UL' : 'A' + h, sign: a, signName: SIGNS[a].en, houseFromLagna: ((a - lagnaSign + 12) % 12) + 1 });
  }

  // ---------- Gulika / Mandi
  let gulika = null;
  if (sd) {
    const wd = pan.vara.index;
    let start, len, idx;
    if (isDay) { len = (sd.sunset - sd.sunrise) / 8; idx = (6 - wd + 7) % 7; start = sd.sunrise.getTime() + idx * len; }
    else { len = (sd.nextSunrise - sd.sunset) / 8; const st = (wd + 4) % 7; idx = (6 - st + 7) % 7; start = sd.sunset.getTime() + idx * len; }
    const g = lagnaMc(new Date(start), I.lat, I.lon, I.ayanamsa).asc;
    gulika = { lon: g, sign: Math.floor(g / 30), signName: SIGNS[Math.floor(g / 30)].en, deg: g % 30, house: ((Math.floor(g / 30) - lagnaSign + 12) % 12) + 1, nakName: NAKSHATRAS[Math.floor(g / NAK_LEN)].en };
  }

  // ---------- avakhada
  const mNk = NAKSHATRAS[Math.floor(P.Mo.lon / NAK_LEN)];
  const moonHouse = P.Mo.house;
  const paya = [1, 6, 11].includes(moonHouse) ? 'Swarna (Gold)' : [2, 5, 9].includes(moonHouse) ? 'Rajat (Silver)' : [3, 7, 10].includes(moonHouse) ? 'Tamra (Copper)' : 'Loha (Iron)';
  const varna = [3, 7, 11].includes(signs.Mo) ? 'Brahmin' : [0, 4, 8].includes(signs.Mo) ? 'Kshatriya' : [1, 5, 9].includes(signs.Mo) ? 'Vaishya' : 'Shudra';
  const avakhada = {
    lagna: SIGNS[lagnaSign].en, lagnaLord: PLANETS[SIGNS[lagnaSign].lord].en,
    rashi: SIGNS[signs.Mo].en, rashiLord: PLANETS[SIGNS[signs.Mo].lord].en,
    nakshatra: `${mNk.en} – ${P.Mo.pada}`, nakshatraLord: PLANETS[mNk.lord].en,
    varna, vashya: VASHYA_N[vashyaOf(P.Mo.lon)], yoni: `${mNk.yoni} (${mNk.yoniSex === 'M' ? 'Male' : 'Female'})`, gana: mNk.gana, nadi: mNk.nadi,
    tatva: SIGNS[signs.Mo].element, paya, namakshar: mNk.syllables[P.Mo.pada - 1], allSyllables: mNk.syllables,
    nakshatraDeity: mNk.deity, nakshatraSymbol: mNk.symbol, nakshatraNature: mNk.nature,
    tithi: `${pan.tithi.paksha} ${pan.tithi.name}`, yoga: pan.yoga.name, karana: pan.karana.name, vara: pan.vara.en,
    sunSign: SIGNS[signs.Su].en,
  };

  // ---------- transit (Gochar)
  const T = grahaPositions(new Date(nowMs), I.ayanamsa, I.node).planets;
  const GOOD = { Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11], Ra: [3, 6, 11], Ke: [3, 6, 11] };
  const transit = PLANET_IDS.map((p) => {
    const s = Math.floor(T[p].lon / 30);
    const fm = ((s - signs.Mo + 12) % 12) + 1;
    return { id: p, lon: T[p].lon, sign: s, signName: SIGNS[s].en, retro: p === 'Ra' || p === 'Ke' ? true : T[p].speed < 0, houseFromMoon: fm, houseFromLagna: ((s - lagnaSign + 12) % 12) + 1, favourable: GOOD[p].includes(fm), natalSav: av.sav[s], nakName: NAKSHATRAS[Math.floor(T[p].lon / NAK_LEN)].en };
  });
  const ingress = [];
  for (const p of ['Ju', 'Sa', 'Ra']) {
    const f = (t) => Math.floor(siderealLonFast(p, new Date(t), I.ayanamsa) / 30);
    let t = nowMs, s = f(t);
    for (let k = 0; k < 400 && ingress.filter((x) => x.id === p).length < 2; k++) {
      const t2 = t + 4 * DAY, s2 = f(t2);
      if (s2 !== s) { let a = t, b = t2; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (f(m) === s) a = m; else b = m; } ingress.push({ id: p, at: b, from: SIGNS[s].en, to: SIGNS[s2].en, houseFromMoon: ((s2 - signs.Mo + 12) % 12) + 1 }); s = s2; }
      t = t2;
    }
  }

  // ---------- remedies
  const lord1 = SIGNS[lagnaSign].lord, lord5 = SIGNS[(lagnaSign + 4) % 12].lord, lord9 = SIGNS[(lagnaSign + 8) % 12].lord;
  const weakPlanets = SEVEN.filter((p) => sb[p].ratio < 1 || P[p].dignity.key === 'debilitated' || P[p].combust).map((p) => ({ id: p, reasons: [sb[p].ratio < 1 ? `Shadbala ${sb[p].rupas.toFixed(2)} < required ${SHADBALA_REQ[p]} rupas` : null, P[p].dignity.key === 'debilitated' ? 'debilitated' : null, P[p].combust ? 'combust' : null].filter(Boolean), functionalBenefic: isFunctionalBenefic(p, lagnaSign), ...GEMS[p] }));
  const remedies = {
    lifeStone: { planet: lord1, role: 'Lagna lord — Life stone', ...GEMS[lord1] },
    luckyStone: { planet: lord5, role: '5th lord — Lucky stone (intellect, children)', ...GEMS[lord5] },
    fortuneStone: { planet: lord9, role: '9th lord — Fortune stone (bhagya)', ...GEMS[lord9] },
    weakPlanets,
    rudraksha: GEMS[lord1].rudraksha + ' (for Lagna lord ' + PLANETS[lord1].en + ')',
    ishtaDevata: ishta(vargas.D9.planets[ak], P, vargas.D9),
    luckyDays: [GEMS[lord1].day, GEMS[lord9].day],
    luckyColors: [GEMS[lord1].color, GEMS[lord5].color],
    luckyNumbers: [{ Su: 1, Mo: 2, Ju: 3, Ra: 4, Me: 5, Ve: 6, Ke: 7, Sa: 8, Ma: 9 }[lord1], { Su: 1, Mo: 2, Ju: 3, Ra: 4, Me: 5, Ve: 6, Ke: 7, Sa: 8, Ma: 9 }[SIGNS[signs.Mo].lord]],
  };

  // ---------- life area scores (indicative)
  const lordStrength = (h) => { const L = SIGNS[(lagnaSign + h - 1) % 12].lord; let s = P[L].dignity.score / 5; const hh = P[L].house; if ([6, 8, 12].includes(hh)) s -= 0.25; if ([1, 4, 5, 7, 9, 10].includes(hh)) s += 0.15; if (P[L].combust) s -= 0.15; return Math.max(0, Math.min(1, s)); };
  const savH = (h) => Math.max(0, Math.min(1, (av.sav[(lagnaSign + h - 1) % 12] - 20) / 16));
  const kStr = (p) => (sb[p] ? Math.max(0, Math.min(1, sb[p].ratio - 0.5)) : 0.5);
  const area = (label, hs, ks) => { const s = 100 * (0.4 * (hs.reduce((a, h) => a + savH(h), 0) / hs.length) + 0.35 * (hs.reduce((a, h) => a + lordStrength(h), 0) / hs.length) + 0.25 * (ks.reduce((a, k) => a + kStr(k), 0) / ks.length)); return { label, score: Math.round(Math.max(5, Math.min(98, s))), houses: hs, karakas: ks }; };
  const lifeAreas = [
    area('Career', [10], ['Su', 'Sa', 'Me']), area('Wealth', [2, 11], ['Ju']), area('Marriage', [7], [I.gender === 'female' ? 'Ju' : 'Ve']),
    area('Health', [1], ['Su', 'Mo']), area('Education', [4, 5], ['Me', 'Ju']), area('Children', [5], ['Ju']),
    area('Property', [4], ['Ma', 'Mo']), area('Spirituality', [9, 12], ['Ju']),
  ];

  // ---------- predictions
  const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const dashaText = (p) => `${PLANETS[p].en} rules your ${P[p].lordOf.length ? P[p].lordOf.map(ord).join(' & ') + ' house' + (P[p].lordOf.length > 1 ? 's' : '') : 'no sign (shadow planet; acts like its dispositor ' + PLANETS[SIGNS[P[p].sign].lord].en + ')'} and sits in the ${ord(P[p].house)} house in ${P[p].signName} (${P[p].dignity.label}). Themes: ${DASHA_THEMES[p]}. Focus areas: ${HOUSES[P[p].house - 1].theme.toLowerCase()}${P[p].lordOf.length ? '; ' + P[p].lordOf.map((h) => HOUSES[h - 1].theme.split(',')[0].toLowerCase()).join(', ') : ''}.`;
  const predictions = {
    lagna: LAGNA_TEXT[lagnaSign], rashi: RASHI_TEXT[signs.Mo], nakshatra: NAKSHATRA_TEXT[Math.floor(P.Mo.lon / NAK_LEN)],
    planets: PLANET_IDS.map((p) => ({ id: p, house: P[p].house, text: PLANET_HOUSE[p][P[p].house - 1] })),
    dasha: vimNow.length ? { md: vimNow[0].lord, ad: vimNow[1]?.lord, mdText: dashaText(vimNow[0].lord), adText: vimNow[1] ? dashaText(vimNow[1].lord) : '' } : null,
  };

  // ---------- house (bhava) analysis
  const houses = HOUSES.map((H, i) => {
    const s = (lagnaSign + i) % 12;
    const L = SIGNS[s].lord;
    const occ = PLANET_IDS.filter((p) => signs[p] === s);
    const asp = PLANET_IDS.filter((p) => ASPECTS[p].some((n) => (signs[p] + n - 1) % 12 === s));
    const benOcc = occ.filter((p) => C.isBenefic(p)).length, malOcc = occ.length - benOcc;
    let score = 50 + (av.sav[s] - 28) * 3 + (lordStrength(i + 1) - 0.5) * 40 + benOcc * 6 - malOcc * 4;
    if ([3, 6, 11].includes(i + 1)) score += malOcc * 8; // malefics do well in upachaya
    return { ...H, sign: s, signName: SIGNS[s].en, lord: L, lordHouse: P[L].house, lordDignity: P[L].dignity.label, occupants: occ, aspectedBy: asp, sav: av.sav[s], madhya: bh.madhya[i], sandhi: bh.sandhi[i], score: Math.round(Math.max(5, Math.min(98, score))) };
  });

  // ---------- element / modality balance
  const balance = { element: { Fire: 0, Earth: 0, Air: 0, Water: 0 }, quality: { Movable: 0, Fixed: 0, Dual: 0 } };
  for (const p of [...SEVEN]) { balance.element[SIGNS[signs[p]].element]++; balance.quality[SIGNS[signs[p]].quality]++; }
  balance.element[SIGNS[lagnaSign].element]++; balance.quality[SIGNS[lagnaSign].quality]++;

  const out = {
    version: VERSION,
    input: { name: I.name || '', gender: I.gender, date: I.date, time: I.time, tz: I.tz, lat: I.lat, lon: I.lon, place: I.place || '', ayanamsa: I.ayanamsa, node: I.node },
    meta: { utc: I.utc, jd: jdUT(date), ayanamsa: frame.ayan, ayanamsaName: ayanamsaLabel(I.ayanamsa), obliquity: frame.eps, nutation: frame.dpsi, lst: LM.lst, computedAt: nowMs },
    lagna, planets: P, vargas, bhava: { madhya: bh.madhya, sandhi: bh.sandhi }, houses,
    panchang: pan, avakhada,
    dasha: { vimshottari: vim, yogini: yog, current: { vimshottari: vimNow, yogini: yogNow } },
    ashtakavarga: av, shadbala: sb, vimshopaka: vimsh, relations,
    yogas, negativeYogas: negYogas,
    doshas: { mangal, kaalsarp: ks, sadesati: ss, others: minor },
    jaimini: { karakas, karakamsha: vargas.D9.planets[ak], arudhas },
    gulika, transit: { at: nowMs, planets: transit, ingress: ingress.sort((a, b) => a.at - b.at) },
    remedies, lifeAreas, predictions, balance,
  };
  out.nabhasa = nabhasa;
  out.advanced = {
    special: specialPoints(out, { solarDay: sd, sunAtSunrise: sd ? siderealLon('Su', sd.sunrise, I.ayanamsa) : null }),
    details: planetDetails(out), functional: functionalNature(out),
    taras: taraBala(Math.floor(P.Mo.lon / NAK_LEN)), bhavesh: bhaveshPhal(out),
  };
  out.kp = kpSystem(out);
  const rahuFromL1 = ((signs.Ra - signs[SIGNS[lagnaSign].lord] + 12) % 12) + 1;
  const ashtoOk = [4, 5, 7, 9, 10].includes(rahuFromL1);
  out.dasha.ashtottari = { ...ashtottari(P.Mo.lon, I.utc), applicable: ashtoOk, rahuFromLagnaLord: rahuFromL1, rule: `Rahu is in house ${rahuFromL1} counted from the lagna lord${ashtoOk ? ' (kendra/trikona) — Ashtottari applies' : ' — Ashtottari is secondary for this chart'}; ${pan.isDayBirth ? 'day' : 'night'} birth in ${pan.tithi.paksha} paksha.` };
  out.dasha.ashtottari.current = currentChain(out.dasha.ashtottari.periods, nowMs);
  out.dasha.chara = charaDasha(out);
  for (const md of vim.periods) for (const ad of md.sub) ad.phal = adPhal(out, md.lord, ad.lord);
  out.lalkitab = lalKitab(out);
  out.jaimini.argala = argala(out);
  out.jaimini.rashiDrishti = rashiDrishti(out);
  out.bhavaBala = bhavaBala(out);
  out.drishtiMatrix = drishtiMatrix(out);
  out.dasha.chhidra = dashaChhidra(out);
  out.vargaAnalysis = vargaAnalysis(out);
  out.gochar = { depth: transitDepth(out) };
  try { out.pitra = pitraAnalysis(out); } catch (e) { out.pitra = null; }
  if (out.pitra) { const d = out.doshas.others.find((x) => x.key === 'pitra'); if (d) Object.assign(d, { present: out.pitra.present, level: { Strong: 'High', Moderate: 'Medium', Mild: 'Low', None: 'None' }[out.pitra.level], severity: out.pitra.severity, details: out.pitra.factors.map((f) => f.en), summary: out.pitra.present ? `${out.pitra.level} indication (score ${out.pitra.score}) from ${out.pitra.factors.length} factor(s)${out.pitra.mitigations.length ? ', partly eased by ' + out.pitra.mitigations.length + ' protective factor(s)' : ''}. See the Pitra Dosh section for details, timing and remedies.` : 'No significant affliction of the Sun, 9th house or 9th lord.' }); }
  if (vimNow.length >= 2) out.dasha.guide = { md: dashaGuide(out, vimNow[0].lord, null, vimNow[0]), ad: dashaGuide(out, vimNow[0].lord, vimNow[1].lord, vimNow[1]) };
  if (opts.extras !== false) {
    out.report = lifeReport(out);
    out.varshphal = varshphal(out, currentAge(out, nowMs));
    out.gochar.hits = transitHits(out, 5);
    out.gochar.shubh = shubhDays(out, 30);
    out.gochar.today = todayPanchang(out);
    out.vrat = vratCalendar(nowMs, 60, I.tz, I.ayanamsa);
    out.festivals = festivalCalendar(nowMs, 365, I.tz, I.ayanamsa);
    out.rashifal = rashifal(nowMs, I.ayanamsa);
  }
  return out;
}

function isFunctionalBenefic(p, lagnaSign) {
  const ruled = [...Array(12).keys()].map((i) => i + 1).filter((h) => SIGNS[(lagnaSign + h - 1) % 12].lord === p);
  if (ruled.some((h) => [1, 5, 9].includes(h))) return true;
  if (ruled.length && ruled.every((h) => [6, 8, 12].includes(h))) return false;
  if (ruled.some((h) => [6, 8, 12].includes(h)) && !ruled.some((h) => [4, 7, 10, 2, 11].includes(h))) return false;
  return ruled.some((h) => [2, 4, 7, 10, 11].includes(h)) ? null : null;
}

function ishta(karakamsha, P, d9) {
  // Ishta devata from the 12th from Karakamsha (Jaimini): planet there, else its lord
  const s12 = (karakamsha + 11) % 12;
  const occ = PLANET_IDS.filter((p) => d9.planets[p] === s12);
  const p = occ[0] || SIGNS[s12].lord;
  const DEV = { Su: 'Shiva / Rama (Surya)', Mo: 'Gauri / Parvati / Krishna', Ma: 'Hanuman / Kartikeya / Narasimha', Me: 'Vishnu (Narayana)', Ju: 'Vishnu / Dakshinamurthy / Guru', Ve: 'Lakshmi / Parvati', Sa: 'Hanuman / Shani / Kurma', Ra: 'Durga / Varaha', Ke: 'Ganesha / Matsya' };
  return { planet: p, deity: DEV[p], sign: SIGNS[s12].en };
}

export function computeMatch(boyInput, girlInput, opts = {}) {
  const b = computeKundali({ ...boyInput, gender: 'male' }, { ...opts, extras: false });
  const g = computeKundali({ ...girlInput, gender: 'female' }, { ...opts, extras: false });
  const bm = b.doshas.mangal.present && b.doshas.mangal.cancellations.length === 0;
  const gm = g.doshas.mangal.present && g.doshas.mangal.cancellations.length === 0;
  const res = gunaMilan({ moonLon: b.planets.Mo.lon, name: boyInput.name, mangal: bm }, { moonLon: g.planets.Mo.lon, name: girlInput.name, mangal: gm });
  return { ...res, porutham: porutham(b.planets.Mo.lon, g.planets.Mo.lon), boyChart: summary(b), girlChart: summary(g) };
}
function summary(k) {
  return { name: k.input.name, lagna: k.lagna.signName, rashi: k.planets.Mo.signName, nakshatra: `${k.planets.Mo.nakName} ${k.planets.Mo.pada}`, mangal: k.doshas.mangal.effective, kaalsarp: k.doshas.kaalsarp.level, lagnaSign: k.lagna.sign, planets: Object.fromEntries(Object.entries(k.planets).map(([p, v]) => [p, v.sign])) };
}

export { gunaMilan, varshphal, currentAge, lifeReport, planetQuality, numerology, vimSub, dashaGuide };
export * as constants from './constants.js';

export { vargaInsight, VARGA_INFO } from './vargainfo.js';
export { pitraAnalysis, pitruCalendar, vratCalendar, rashifal, festivalCalendar, ekadashiName } from './pitra.js';
