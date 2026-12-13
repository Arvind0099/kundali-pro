// Ashtakoota Guna Milan (36 points) + Manglik compatibility
import { NAKSHATRAS, SIGNS, PLANETS } from './constants.js';
import { naturalRel } from './strength.js';

const VARNA = (s) => ([3, 7, 11].includes(s) ? 4 : [0, 4, 8].includes(s) ? 3 : [1, 5, 9].includes(s) ? 2 : 1);
const VARNA_N = { 4: 'Brahmin', 3: 'Kshatriya', 2: 'Vaishya', 1: 'Shudra' };
// 0 Chatushpada, 1 Manava, 2 Jalachara, 3 Vanachara, 4 Keeta
export function vashyaOf(lon) {
  const s = Math.floor(lon / 30), deg = lon % 30;
  if (s === 0 || s === 1) return 0;
  if ([2, 5, 6, 10].includes(s)) return 1;
  if (s === 3 || s === 11) return 2;
  if (s === 4) return 3;
  if (s === 7) return 4;
  if (s === 8) return deg < 15 ? 1 : 0;
  if (s === 9) return deg < 15 ? 0 : 2;
  return 1;
}
export const VASHYA_N = ['Chatushpada (Quadruped)', 'Manava (Human)', 'Jalachara (Aquatic)', 'Vanachara (Wild)', 'Keeta (Insect)'];
const VASHYA_T = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];
const YONIS = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
const YONI_T = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];
const GANA_I = { Deva: 0, Manushya: 1, Rakshasa: 2 };
const GANA_T = [[6, 6, 0], [5, 6, 0], [1, 0, 6]]; // [boy][girl]
const NADI_I = { Adi: 0, Madhya: 1, Antya: 2 };

function maitriPoints(a, b) {
  if (a === b) return 5;
  const r1 = naturalRel(a, b), r2 = naturalRel(b, a);
  const k = [r1, r2].sort().join(',');
  return { '1,1': 5, '0,1': 4, '0,0': 3, '-1,1': 1, '-1,0': 0.5, '-1,-1': 0 }[k];
}

function taraOk(from, to) { const n = ((to - from + 27) % 27) + 1; const r = n % 9 || 9; return ![3, 5, 7].includes(r); }

export function gunaMilan(boy, girl) {
  // boy/girl: { moonLon, name, mangal }
  const bS = Math.floor(boy.moonLon / 30), gS = Math.floor(girl.moonLon / 30);
  const bN = Math.floor(boy.moonLon / (360 / 27)), gN = Math.floor(girl.moonLon / (360 / 27));
  const bNk = NAKSHATRAS[bN], gNk = NAKSHATRAS[gN];
  const K = [];
  // 1 Varna
  const bv = VARNA(bS), gv = VARNA(gS);
  K.push({ key: 'varna', name: 'Varna', hi: 'वर्ण', max: 1, score: bv >= gv ? 1 : 0, boy: VARNA_N[bv], girl: VARNA_N[gv], area: 'Spiritual compatibility / ego' });
  // 2 Vashya
  const bva = vashyaOf(boy.moonLon), gva = vashyaOf(girl.moonLon);
  K.push({ key: 'vashya', name: 'Vashya', hi: 'वश्य', max: 2, score: VASHYA_T[bva][gva], boy: VASHYA_N[bva], girl: VASHYA_N[gva], area: 'Mutual attraction & control' });
  // 3 Tara
  const t1 = taraOk(gN, bN), t2 = taraOk(bN, gN);
  K.push({ key: 'tara', name: 'Tara / Dina', hi: 'तारा', max: 3, score: (t1 ? 1.5 : 0) + (t2 ? 1.5 : 0), boy: bNk.en, girl: gNk.en, area: 'Destiny, health & wellbeing' });
  // 4 Yoni
  const by = YONIS.indexOf(bNk.yoni), gy = YONIS.indexOf(gNk.yoni);
  K.push({ key: 'yoni', name: 'Yoni', hi: 'योनि', max: 4, score: YONI_T[by][gy], boy: bNk.yoni, girl: gNk.yoni, area: 'Physical & intimate compatibility' });
  // 5 Graha Maitri
  const bl = SIGNS[bS].lord, gl = SIGNS[gS].lord;
  K.push({ key: 'maitri', name: 'Graha Maitri', hi: 'ग्रह मैत्री', max: 5, score: maitriPoints(bl, gl), boy: PLANETS[bl].en, girl: PLANETS[gl].en, area: 'Mental wavelength & friendship' });
  // 6 Gana
  K.push({ key: 'gana', name: 'Gana', hi: 'गण', max: 6, score: GANA_T[GANA_I[bNk.gana]][GANA_I[gNk.gana]], boy: bNk.gana, girl: gNk.gana, area: 'Temperament' });
  // 7 Bhakoot
  const d1 = ((gS - bS + 12) % 12) + 1, d2 = ((bS - gS + 12) % 12) + 1;
  const badPair = [[2, 12], [12, 2], [5, 9], [9, 5], [6, 8], [8, 6]].some(([x, y]) => x === d1 && y === d2);
  K.push({ key: 'bhakoot', name: 'Bhakoot', hi: 'भकूट', max: 7, score: badPair ? 0 : 7, boy: SIGNS[bS].en, girl: SIGNS[gS].en, area: 'Love, family welfare & finances' });
  // 8 Nadi
  const sameNadi = bNk.nadi === gNk.nadi;
  K.push({ key: 'nadi', name: 'Nadi', hi: 'नाड़ी', max: 8, score: sameNadi ? 0 : 8, boy: bNk.nadi, girl: gNk.nadi, area: 'Health & progeny (genes)' });

  const total = K.reduce((a, k) => a + k.score, 0);
  const notes = [];
  if (sameNadi) {
    const exc = [];
    if (bS === gS && bN !== gN) exc.push('same Rashi but different Nakshatra');
    if (bN === gN && bS !== gS) exc.push('same Nakshatra but different Rashi');
    if (bl === gl) exc.push('same Rashi lord');
    notes.push({ type: exc.length ? 'warn' : 'bad', text: `Nadi Dosha (same ${bNk.nadi} Nadi).${exc.length ? ' Cancellation (Parihara): ' + exc.join(', ') + '.' : ' Traditionally considered serious; Mahamrityunjaya japa / Nadi dosha puja advised.'}` });
  }
  if (badPair) {
    const exc = bl === gl || (naturalRel(bl, gl) >= 0 && naturalRel(gl, bl) >= 0) ? 'Cancelled because Rashi lords are the same/friendly.' : 'Rashi lords are not friendly; consider remedies.';
    notes.push({ type: exc.startsWith('Cancelled') ? 'warn' : 'bad', text: `Bhakoot Dosha (${d1}/${d2} relationship). ${exc}` });
  }
  if (K[5].score === 0) notes.push({ type: 'warn', text: 'Gana Dosha: temperaments differ; can be ignored if Rashi lords are friends or Bhakoot is good.' });
  const bm = boy.mangal, gm = girl.mangal;
  let manglik;
  if (bm && gm) manglik = { ok: true, text: 'Both are Manglik — Mangal dosha cancels out (compatible).' };
  else if (!bm && !gm) manglik = { ok: true, text: 'Neither is Manglik — compatible.' };
  else manglik = { ok: false, text: `${bm ? boy.name || 'Boy' : girl.name || 'Girl'} is Manglik and the other is not — traditionally remedies or careful chart analysis are advised.` };
  let verdict;
  if (total < 18) verdict = { label: 'Not recommended', tone: 'bad', text: 'Below 18 gunas — traditionally not advised without deep chart matching.' };
  else if (total < 25) verdict = { label: 'Average match', tone: 'warn', text: '18–24 gunas — acceptable; check doshas and planetary support.' };
  else if (total < 33) verdict = { label: 'Very good match', tone: 'good', text: '25–32 gunas — a good, harmonious match.' };
  else verdict = { label: 'Excellent match', tone: 'good', text: '33–36 gunas — excellent compatibility.' };
  return { kootas: K, total, max: 36, notes, manglik, verdict, boy: { rashi: SIGNS[bS].en, nakshatra: bNk.en }, girl: { rashi: SIGNS[gS].en, nakshatra: gNk.en } };
}

// ---------------- South Indian Dasha Porutham (10 kootas) ----------------
const RAJJU = { Pada: [0, 8, 9, 17, 18, 26], Kati: [1, 7, 10, 16, 19, 25], Nabhi: [2, 6, 11, 15, 20, 24], Kanta: [3, 5, 12, 14, 21, 23], Siro: [4, 13, 22] };
const RAJJU_HI = { Pada: 'पाद', Kati: 'कटि', Nabhi: 'नाभि', Kanta: 'कंठ', Siro: 'शिर' };
const VEDHA_PAIRS = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [13, 22], [4, 22]];
const VASYA_RASI = { 0: [4, 7], 1: [3, 6], 2: [5], 3: [7, 8], 4: [6], 5: [2, 11], 6: [9, 5], 7: [3], 8: [11], 9: [0, 10], 10: [0], 11: [9] };
const rajjuOf = (n) => Object.keys(RAJJU).find((r) => RAJJU[r].includes(n));

export function porutham(boyMoonLon, girlMoonLon) {
  const bN = Math.floor(boyMoonLon / (360 / 27)), gN = Math.floor(girlMoonLon / (360 / 27));
  const bS = Math.floor(boyMoonLon / 30), gS = Math.floor(girlMoonLon / 30);
  const bNk = NAKSHATRAS[bN], gNk = NAKSHATRAS[gN];
  const n = ((bN - gN + 27) % 27) + 1; // count girl -> boy
  const r = ((bS - gS + 12) % 12) + 1;
  const P = [];
  const add = (key, name, hi, ok, detail, area) => P.push({ key, name, hi, ok, detail, area });
  const rem = n % 9;
  add('dinam', 'Dinam', 'दिनम्', n === 1 ? 'medium' : [0, 2, 4, 6, 8].includes(rem) ? 'good' : 'bad', `Count ${n} from girl's to boy's star (remainder ${rem} by 9)`, 'Health & daily harmony');
  const g = [gNk.gana, bNk.gana];
  const gan = g[0] === g[1] ? 'good' : g[0] === 'Deva' && g[1] === 'Manushya' ? 'good' : g[0] === 'Manushya' && g[1] === 'Deva' ? 'medium' : 'bad';
  add('ganam', 'Ganam', 'गणम्', gan, `Girl ${g[0]}, boy ${g[1]}`, 'Temperament');
  add('mahendram', 'Mahendram', 'माहेन्द्रम्', [4, 7, 10, 13, 16, 19, 22, 25].includes(n) ? 'good' : 'bad', `Count ${n}`, 'Progeny & prosperity');
  add('streedeergham', 'Stree Deergham', 'स्त्री दीर्घम्', n > 13 ? 'good' : n >= 7 ? 'medium' : 'bad', `Boy's star is ${n} from girl's (more than 13 is ideal)`, 'Well-being of the bride');
  const y = YONI_T[YONIS.indexOf(bNk.yoni)][YONIS.indexOf(gNk.yoni)];
  add('yoni', 'Yoni', 'योनि', y >= 2 ? 'good' : y === 1 ? 'medium' : 'bad', `${bNk.yoni} – ${gNk.yoni}`, 'Physical compatibility');
  add('rasi', 'Rasi', 'राशि', [2, 6, 8, 12].includes(r) ? 'bad' : r === 1 && bN === gN ? 'medium' : 'good', `Boy's rasi ${SIGNS[bS].en} is ${r} from girl's ${SIGNS[gS].en}`, 'Family growth');
  const bl = SIGNS[bS].lord, gl = SIGNS[gS].lord;
  const rel = bl === gl ? 2 : naturalRel(bl, gl) + naturalRel(gl, bl);
  add('rasiadhipathi', 'Rasi Adhipathi', 'राशि अधिपति', rel >= 1 ? 'good' : rel === 0 ? 'medium' : 'bad', `${PLANETS[bl].en} & ${PLANETS[gl].en}`, 'Mental friendship');
  const vas = (VASYA_RASI[gS] || []).includes(bS) || (VASYA_RASI[bS] || []).includes(gS);
  add('vasiyam', 'Vasiyam', 'वश्यम्', vas ? 'good' : 'bad', vas ? 'Mutual attraction (vasya rasi)' : 'Not vasya rasis', 'Attraction');
  const br = rajjuOf(bN), gr = rajjuOf(gN);
  add('rajju', 'Rajju', 'रज्जु', br === gr ? 'bad' : 'good', `Boy ${br} (${RAJJU_HI[br]}), girl ${gr} (${RAJJU_HI[gr]})${br === gr ? ' — same rajju (Rajju dosha)' : ''}`, 'Longevity of marriage (most important)');
  const ved = VEDHA_PAIRS.some(([a, b]) => (a === bN && b === gN) || (a === gN && b === bN));
  add('vedhai', 'Vedhai', 'वेध', ved ? 'bad' : 'good', ved ? `${bNk.en} and ${gNk.en} obstruct each other (vedha)` : 'No vedha between the stars', 'Obstacles / afflictions');
  const score = P.reduce((a, p) => a + (p.ok === 'good' ? 1 : p.ok === 'medium' ? 0.5 : 0), 0);
  const critical = P.filter((p) => ['rajju', 'vedhai'].includes(p.key) && p.ok === 'bad');
  const verdict = critical.length ? { tone: 'bad', label: 'Not advised', text: `${critical.map((p) => p.name).join(' & ')} dosha present — traditionally considered serious in South Indian matching.` } : score >= 7 ? { tone: 'good', label: 'Uttamam (excellent)', text: `${score} of 10 poruthams agree.` } : score >= 5 ? { tone: 'warn', label: 'Madhyamam (average)', text: `${score} of 10 poruthams agree.` } : { tone: 'bad', label: 'Adhamam (weak)', text: `Only ${score} of 10 poruthams agree.` };
  return { items: P, score, max: 10, verdict };
}
