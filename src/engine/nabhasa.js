// Nabhasa yogas (BPHS ch. 35: Ashraya, Dala, Akriti, Sankhya) and additional classical yogas
import { PLANETS, SIGNS, SEVEN } from './constants.js';

export function nabhasaYogas(C) {
  const S = SEVEN;
  const H = S.map((p) => C.house(p));
  const occ = new Set(H);
  const out = [];
  const add = (name, hi, group, desc) => out.push({ name, hi, group, desc });
  const allIn = (set) => H.every((h) => set.includes(h));
  const exactly = (set) => occ.size === set.length && set.every((h) => occ.has(h));
  if (S.every((p) => C.signs[p] % 3 === 0)) add('Rajju Yoga', 'रज्जु योग', 'Ashraya', 'All planets in movable signs — fond of travel, ambitious, may live away from the birthplace.');
  if (S.every((p) => C.signs[p] % 3 === 1)) add('Musala Yoga', 'मुसल योग', 'Ashraya', 'All planets in fixed signs — steady, proud, wealthy and firm-minded.');
  if (S.every((p) => C.signs[p] % 3 === 2)) add('Nala Yoga', 'नल योग', 'Ashraya', 'All planets in dual signs — skilful, clever and versatile.');
  const K = [1, 4, 7, 10];
  const benK = new Set(['Ju', 'Ve', 'Me'].map((p) => C.house(p)).filter((h) => K.includes(h)));
  const malK = new Set(['Su', 'Ma', 'Sa'].map((p) => C.house(p)).filter((h) => K.includes(h)));
  if (benK.size >= 3 && !malK.size) add('Mala (Srik) Yoga', 'माला योग', 'Dala', 'Benefics in three kendras — comforts, vehicles, wealth and a happy life.');
  if (malK.size >= 3 && !benK.size) add('Sarpa Yoga', 'सर्प योग', 'Dala', 'Malefics in three kendras — struggles and hardship; strengthening benefics helps.');
  const AK = [];
  for (const [a, b] of [[1, 4], [4, 7], [7, 10], [10, 1]]) if (exactly([a, b])) AK.push(['Gada Yoga', 'गदा योग', `All planets in two adjacent kendras (${a} & ${b}) — wealth through effort, religious, skilled in arts.`]);
  if (exactly([1, 7])) AK.push(['Shakata Yoga (Nabhasa)', 'शकट योग', 'All planets in the 1st and 7th — livelihood through vehicles/transport; fluctuating fortune.']);
  if (exactly([4, 10])) AK.push(['Vihaga Yoga', 'विहग योग', 'All planets in the 4th and 10th — a traveller or messenger, restless.']);
  if (allIn([1, 5, 9]) && occ.size >= 2) AK.push(['Shringataka Yoga', 'शृंगाटक योग', 'All planets in the trikonas — fortunate and liked by those in power.']);
  for (const g of [[2, 6, 10], [3, 7, 11], [4, 8, 12]]) if (allIn(g) && occ.size >= 2) AK.push(['Hala Yoga', 'हल योग', 'All planets in a non-lagna trine group — land, agriculture, hard work, many dependants.']);
  const benH = ['Ju', 'Ve', 'Me'].map((p) => C.house(p)), malH = ['Su', 'Ma', 'Sa'].map((p) => C.house(p));
  if (benH.every((h) => [1, 7].includes(h)) && malH.every((h) => [4, 10].includes(h))) AK.push(['Vajra Yoga', 'वज्र योग', 'Benefics in 1st/7th and malefics in 4th/10th — happy in youth and old age, brave.']);
  if (malH.every((h) => [1, 7].includes(h)) && benH.every((h) => [4, 10].includes(h))) AK.push(['Yava Yoga', 'यव योग', 'Malefics in 1st/7th and benefics in 4th/10th — happiest in middle age, charitable.']);
  if (exactly(K)) AK.push(['Kamala (Padma) Yoga', 'कमल योग', 'Planets in all four kendras — virtuous, famous and a leader.']);
  if (allIn([2, 5, 8, 11]) || allIn([3, 6, 9, 12])) AK.push(['Vapi Yoga', 'वापी योग', 'All planets in panapharas or apoklimas — accumulates and conserves wealth.']);
  const FOUR = [[[1, 2, 3, 4], 'Yupa Yoga', 'यूप योग', 'charitable, ritualistic, self-controlled'], [[4, 5, 6, 7], 'Shara (Ishu) Yoga', 'शर योग', 'skilled with tools and crafts, can be harsh'], [[7, 8, 9, 10], 'Shakti Yoga', 'शक्ति योग', 'persevering, fights for a cause'], [[10, 11, 12, 1], 'Danda Yoga', 'दण्ड योग', 'serves others, separation from loved ones']];
  for (const [set, name, hi, d] of FOUR) if (exactly(set)) AK.push([name, hi, `Planets in houses ${set.join(', ')} — ${d}.`]);
  const SEVENH = { 1: ['Nauka Yoga', 'नौका योग', 'gains through water/travel; famous but restless'], 4: ['Kuta Yoga', 'कूट योग', 'shrewd dealings, lives in difficult places'], 7: ['Chhatra Yoga', 'छत्र योग', 'protects others, kind, happy early and late in life'], 10: ['Chapa (Karmuka) Yoga', 'चाप योग', 'brave, wanders, happy in middle life'] };
  for (let st = 1; st <= 12; st++) {
    const set = Array.from({ length: 7 }, (_, i) => ((st + i - 1) % 12) + 1);
    if (exactly(set)) { const n = SEVENH[st] || ['Ardhachandra Yoga', 'अर्धचन्द्र योग', 'handsome, a commander, respected']; AK.push([n[0], n[1], `Planets in seven consecutive houses from the ${st}th — ${n[2]}.`]); }
  }
  if (exactly([1, 3, 5, 7, 9, 11])) AK.push(['Chakra Yoga', 'चक्र योग', 'Planets in alternate houses from lagna — royal status.']);
  if (exactly([2, 4, 6, 8, 10, 12])) AK.push(['Samudra Yoga', 'समुद्र योग', 'Planets in alternate houses from the 2nd — wealthy and generous.']);
  AK.forEach(([n, h, d]) => add(n, h, 'Akriti', d));
  const nSigns = new Set(S.map((p) => C.signs[p])).size;
  const SANKHYA = { 7: ['Vallaki (Veena) Yoga', 'वीणा योग', 'fond of music and arts, many friends, prosperous'], 6: ['Daama Yoga', 'दाम योग', 'generous, helpful, wealthy, supports many'], 5: ['Pasha Yoga', 'पाश योग', 'skilled worker with many connections; can feel bound by circumstances'], 4: ['Kedara Yoga', 'केदार योग', 'land and agriculture, truthful, useful to others'], 3: ['Shoola Yoga', 'शूल योग', 'sharp and brave; struggles bring strength'], 2: ['Yuga Yoga', 'युग योग', 'unconventional, must make conscious effort for wealth'], 1: ['Gola Yoga', 'गोल योग', 'struggles and wandering; skills must be built'] };
  const sk = SANKHYA[nSigns];
  add(sk[0], sk[1], 'Sankhya', `Seven planets occupy ${nSigns} sign(s) — ${sk[2]}. (Sankhya yogas apply fully only when no other Nabhasa yoga is present.)`);
  return out;
}

export function moreYogas(C) {
  const Y = [], N = [];
  const h = C.house;
  const nm = (p) => PLANETS[p].en;
  const fromMoon = (p) => C.houseFrom(p, C.moonSign);
  const ben = ['Ju', 'Ve', 'Me'];
  if (ben.every((p) => [3, 6, 10, 11].includes(h(p))) || ben.every((p) => [3, 6, 10, 11].includes(fromMoon(p)))) Y.push({ key: 'vasumati', name: 'Vasumati Yoga', hi: 'वसुमती योग', category: 'Dhana Yoga', strength: 'Strong', planets: ben, desc: 'All natural benefics in upachaya houses (3, 6, 10, 11) — steadily growing wealth and independence.' });
  if ([1, 4, 7, 10].every((x) => C.occupants(x).length)) Y.push({ key: 'chatussagara', name: 'Chatussagara Yoga', hi: 'चतुस्सागर योग', category: 'Raja Yoga', strength: 'Medium', planets: [1, 4, 7, 10].flatMap((x) => C.occupants(x)), desc: 'All four kendras occupied — widespread fame, comforts and long life.' });
  const L2 = C.lordOf(2), L9 = C.lordOf(9), L1 = C.lordOf(1);
  if (h(L2) === 9 && h(L9) === 2 && (C.isKendra(h(L1)) || C.isTrikona(h(L1)))) Y.push({ key: 'khadga', name: 'Khadga Yoga', hi: 'खड्ग योग', category: 'Dhana Yoga', strength: 'Strong', planets: [L2, L9], desc: '2nd and 9th lords exchange houses with a well-placed lagna lord — wealth, learning and fortune.' });
  if (['Ju', 'Ve', L1].every((p) => C.isKendra(h(p))) && C.strongDignity(L9)) Y.push({ key: 'bheri', name: 'Bheri Yoga', hi: 'भेरी योग', category: 'Raja Yoga', strength: 'Strong', planets: ['Ju', 'Ve', L1], desc: 'Jupiter, Venus and the lagna lord in kendras with a strong 9th lord — wealth, fame and a good family.' });
  const lb = ben.filter((p) => [6, 7, 8].includes(h(p)));
  if (lb.length >= 2 && !['Sa', 'Ma', 'Ra', 'Ke'].some((p) => [6, 7, 8].includes(h(p)))) Y.push({ key: 'lagnadhi', name: 'Lagnadhi Yoga', hi: 'लग्नाधि योग', category: 'Raja Yoga', strength: 'Medium', planets: lb, desc: 'Benefics in the 6th/7th/8th from lagna free of malefics — authority, learning and comfort.' });
  const bySign = {};
  SEVEN.forEach((p) => (bySign[C.signs[p]] = (bySign[C.signs[p]] || []).concat(p)));
  const big = Object.entries(bySign).find(([, ps]) => ps.length >= 4);
  if (big) Y.push({ key: 'pravrajya', name: 'Pravrajya Yoga (tendency)', hi: 'प्रव्रज्या योग', category: 'Spiritual', strength: 'Medium', planets: big[1], desc: `${big[1].length} planets in ${SIGNS[+big[0]].en} — a strong pull towards detachment, spirituality or an unconventional path (classical sanyasa indication; depends on the strongest planet).` });
  const occH = new Set(SEVEN.map((p) => h(p)));
  let best = { len: 0, start: 0 };
  for (let st = 1; st <= 12; st++) { let L = 0; while (L < 12 && occH.has(((st + L - 1) % 12) + 1)) L++; if (L > best.len) best = { len: L, start: st }; }
  if (best.len >= 5) {
    const MN = ['Lagna', 'Dhana', 'Vikrama', 'Sukha', 'Putra', 'Shatru', 'Kalatra', 'Randhra', 'Bhagya', 'Karma', 'Labha', 'Vyaya'];
    Y.push({ key: 'malika', name: `${MN[best.start - 1]} Malika Yoga`, hi: 'मालिका योग', category: 'Malika', strength: best.len >= 7 ? 'Strong' : 'Medium', planets: SEVEN.filter((p) => (h(p) - best.start + 12) % 12 < best.len), desc: `Planets form an unbroken chain across ${best.len} houses from the ${best.start}th — the ${MN[best.start - 1].toLowerCase()} house theme becomes a lifelong driving force.` });
  }
  const L10 = C.lordOf(10);
  if (C.isDusthana(h(L10))) N.push({ key: 'duryoga', name: 'Duryoga', hi: 'दुर्योग', present: true, cancelled: C.strongDignity(L10), cancellations: C.strongDignity(L10) ? [`10th lord ${nm(L10)} is strong in its own/exalted sign`] : [], desc: `10th lord ${nm(L10)} in the ${h(L10)}th house — recognition needs extra effort; results come after struggle or behind the scenes.` });
  return { yogas: Y, negative: N };
}
