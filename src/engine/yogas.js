// Classical yogas (BPHS, Phaladeepika, Saravali) evaluated on the D1 chart
import { PLANETS, SIGNS, EXALT, DEBIL, SEVEN } from './constants.js';

const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const nm = (p) => PLANETS[p].en;

export function findYogas(C, extra) {
  const Y = [];
  const add = (o) => Y.push({ strength: 'Medium', ...o });
  const h = C.house, P = C.P;
  const real = SEVEN; // seven visible grahas
  const fromMoon = (p) => C.houseFrom(p, C.moonSign);
  const fromSun = (p) => C.houseFrom(p, C.signs.Su);

  // ---------- Pancha Mahapurusha
  const MPY = { Ma: ['Ruchaka', 'रुचक', 'bold, commanding, wealthy, leader of army/organisation'], Me: ['Bhadra', 'भद्र', 'learned, eloquent, intelligent, long-lived and respected'], Ju: ['Hamsa', 'हंस', 'righteous, wise, respected by the learned, spiritual'], Ve: ['Malavya', 'मालव्य', 'charming, wealthy, enjoys vehicles, luxury and a happy marriage'], Sa: ['Shasha', 'शश', 'authoritative, head of groups or institutions, strategic and wealthy'] };
  for (const p of Object.keys(MPY)) {
    const strong = C.strongDignity(p) || P[p].dignity.key === 'exalted';
    if (strong && C.isKendra(h(p))) {
      add({ key: 'mpy_' + p, name: MPY[p][0] + ' Yoga', hi: MPY[p][1] + ' योग', category: 'Pancha Mahapurusha', strength: P[p].combust ? 'Medium' : 'Strong', planets: [p], desc: `${nm(p)} in ${P[p].dignity.label.toLowerCase()} (${SIGNS[P[p].sign].en}) in the ${ord(h(p))} house (kendra). Makes the native ${MPY[p][2]}.` });
    }
  }

  // ---------- Gaja Kesari
  const jm = fromMoon('Ju');
  if (C.isKendra(jm)) {
    const weak = P.Ju.dignity.key === 'debilitated' || P.Ju.combust;
    add({ key: 'gajakesari', name: 'Gaja Kesari Yoga', hi: 'गजकेसरी योग', category: 'Chandra Yoga', strength: weak ? 'Weak' : C.strongDignity('Ju') ? 'Strong' : 'Medium', planets: ['Ju', 'Mo'], desc: `Jupiter is in the ${ord(jm)} from the Moon. Gives intelligence, reputation, wealth and the ability to overcome enemies like a lion among elephants.${weak ? ' Jupiter is weak, so results are reduced.' : ''}` });
  }

  // ---------- Budhaditya
  if (C.conj('Su', 'Me')) {
    add({ key: 'budhaditya', name: 'Budhaditya Yoga', hi: 'बुधादित्य योग', category: 'Surya Yoga', strength: P.Me.combust ? 'Weak' : 'Strong', planets: ['Su', 'Me'], desc: `Sun and Mercury together in the ${ord(h('Su'))} house. Sharp intellect, communication skill, good education and recognition.${P.Me.combust ? ' Mercury is combust, so the yoga is diluted (still gives cleverness).' : ''}` });
  }

  // ---------- Chandra-Mangala
  if (C.conj('Mo', 'Ma') || C.mutualAspect('Mo', 'Ma')) add({ key: 'chandramangal', name: 'Chandra-Mangala Yoga', hi: 'चन्द्र-मंगल योग', category: 'Dhana Yoga', planets: ['Mo', 'Ma'], desc: 'Moon and Mars are associated. Gives earning ability, enterprise and wealth through own effort, business, real estate or trade.' });

  // ---------- Guru-Mangala
  if (C.conj('Ju', 'Ma') || C.mutualAspect('Ju', 'Ma')) add({ key: 'gurumangal', name: 'Guru-Mangala Yoga', hi: 'गुरु-मंगल योग', category: 'Raja Yoga', planets: ['Ju', 'Ma'], desc: 'Jupiter and Mars are associated: righteous courage, leadership, technical and administrative success.' });

  // ---------- Kendra-Trikona Raja Yogas
  const kendraLords = [1, 4, 7, 10].map((x) => [x, C.lordOf(x)]);
  const trikonaLords = [1, 5, 9].map((x) => [x, C.lordOf(x)]);
  const seen = new Set();
  for (const [kh, kl] of kendraLords) for (const [th, tl] of trikonaLords) {
    if (kh === 1 && th === 1) continue;
    if (kl === tl) continue;
    const key = [kl, tl].sort().join('-');
    if (seen.has(key)) continue;
    const rel = C.relation(kl, tl);
    if (rel) {
      seen.add(key);
      const weak = C.weak(kl) && C.weak(tl);
      add({ key: 'rajyoga_' + key, name: 'Raja Yoga (Kendra–Trikona)', hi: 'राजयोग', category: 'Raja Yoga', strength: weak ? 'Weak' : C.isKendra(h(kl)) || C.isTrikona(h(kl)) ? 'Strong' : 'Medium', planets: [kl, tl], desc: `${nm(kl)} (lord of ${ord(kh)}) and ${nm(tl)} (lord of ${ord(th)}) are linked by ${rel} in the ${ord(h(kl))}${C.conj(kl, tl) ? '' : ' / ' + ord(h(tl))} house. Brings power, status and success, especially in their dashas.` });
    }
  }
  // ---------- Yogakaraka
  for (const p of real) {
    const ruled = C.housesRuled(p);
    const k = ruled.filter((x) => [4, 7, 10].includes(x)), t = ruled.filter((x) => [5, 9].includes(x));
    if (k.length && t.length) add({ key: 'yogakaraka', name: 'Yogakaraka Planet', hi: 'योगकारक', category: 'Raja Yoga', strength: C.weak(p) ? 'Weak' : 'Strong', planets: [p], desc: `${nm(p)} rules both a kendra (${k.map(ord).join(', ')}) and a trikona (${t.map(ord).join(', ')}), making it the most auspicious planet for this ascendant. Its dasha gives Raja Yoga results.` });
  }

  // ---------- Dharma-Karmadhipati
  const l9 = C.lordOf(9), l10 = C.lordOf(10);
  if (l9 !== l10 && C.relation(l9, l10)) add({ key: 'dkadhipati', name: 'Dharma-Karmadhipati Yoga', hi: 'धर्म-कर्माधिपति योग', category: 'Raja Yoga', strength: 'Strong', planets: [l9, l10], desc: `Lords of 9th (${nm(l9)}) and 10th (${nm(l10)}) are linked by ${C.relation(l9, l10)}. Fortune supports career — righteous success and high status.` });

  // ---------- Dhana yogas
  const dl = [1, 2, 5, 9, 11].map((x) => [x, C.lordOf(x)]);
  const dseen = new Set();
  for (let i = 0; i < dl.length; i++) for (let j = i + 1; j < dl.length; j++) {
    const [ha, a] = dl[i], [hb, b] = dl[j];
    if (a === b) continue;
    if (!((ha === 2 || ha === 11 || hb === 2 || hb === 11))) continue;
    const key = [a, b].sort().join('-');
    if (dseen.has(key)) continue;
    const rel = C.relation(a, b);
    if (rel) { dseen.add(key); add({ key: 'dhana_' + key, name: 'Dhana Yoga', hi: 'धन योग', category: 'Dhana Yoga', planets: [a, b], desc: `${nm(a)} (lord of ${ord(ha)}) and ${nm(b)} (lord of ${ord(hb)}) linked by ${rel}. Indicates accumulation of wealth.` }); }
  }

  // ---------- Lakshmi yoga
  const L9 = C.lordOf(9), L1 = C.lordOf(1);
  if (C.strongDignity(L9) && (C.isKendra(h(L9)) || C.isTrikona(h(L9))) && !C.weak(L1)) add({ key: 'lakshmi', name: 'Lakshmi Yoga', hi: 'लक्ष्मी योग', category: 'Dhana Yoga', strength: 'Strong', planets: [L9, L1], desc: `9th lord ${nm(L9)} is strong (${P[L9].dignity.label}) in a kendra/trikona and the lagna lord is strong — blessings of Goddess Lakshmi: wealth, nobility and fame.` });

  // ---------- Saraswati yoga
  const good = [1, 2, 4, 5, 7, 9, 10];
  if (['Ju', 'Ve', 'Me'].every((p) => good.includes(h(p))) && ['exalted', 'own', 'moolatrikona', 'greatfriend', 'friend'].includes(P.Ju.dignity.key)) add({ key: 'saraswati', name: 'Saraswati Yoga', hi: 'सरस्वती योग', category: 'Vidya Yoga', strength: 'Strong', planets: ['Ju', 'Ve', 'Me'], desc: 'Jupiter, Venus and Mercury occupy kendras/trikonas/2nd with Jupiter well placed — learning, eloquence, poetry, arts and fame for wisdom.' });

  // ---------- Kahala
  const l4 = C.lordOf(4);
  const mk = ((C.signs[l4] - C.signs[l9] + 12) % 12) + 1;
  if (l4 !== l9 && C.isKendra(mk) && !C.weak(L1)) add({ key: 'kahala', name: 'Kahala Yoga', hi: 'कहल योग', category: 'Raja Yoga', planets: [l4, l9], desc: `Lords of 4th (${nm(l4)}) and 9th (${nm(l9)}) are in mutual kendras with a strong lagna lord — bold, stubborn, heads an army/organisation.` });

  // ---------- Amala
  for (const [ref, label] of [[C.lagnaSign, 'Lagna'], [C.moonSign, 'Moon']]) {
    const tenth = (ref + 9) % 12;
    const occ = C.inSign(tenth).filter((p) => p !== 'Mo' || label === 'Lagna');
    if (occ.length && occ.every((p) => C.isBenefic(p))) { add({ key: 'amala', name: 'Amala Yoga', hi: 'अमल योग', category: 'Kirti Yoga', planets: occ, desc: `Only natural benefic(s) ${occ.map(nm).join(', ')} in the 10th from ${label} — spotless reputation, prosperity and virtuous deeds.` }); break; }
  }

  // ---------- Adhi yoga
  const adhi = ['Me', 'Ju', 'Ve'].filter((p) => [6, 7, 8].includes(fromMoon(p)));
  const adhiHouses = new Set(adhi.map(fromMoon));
  if (adhi.length >= 2 && adhiHouses.size >= 2) add({ key: 'adhi', name: 'Adhi Yoga', hi: 'अधि योग', category: 'Chandra Yoga', strength: adhiHouses.size === 3 ? 'Strong' : 'Medium', planets: adhi, desc: `Benefics ${adhi.map(nm).join(', ')} occupy the 6th/7th/8th from the Moon — leadership, comfort, victory over enemies and good health.` });

  // ---------- Sunapha / Anapha / Durudhara / Kemadruma
  const ex = ['Su', 'Ra', 'Ke', 'Mo'];
  const second = C.inSign((C.moonSign + 1) % 12, ex), twelfth = C.inSign((C.moonSign + 11) % 12, ex);
  if (second.length && twelfth.length) add({ key: 'durudhara', name: 'Durudhara Yoga', hi: 'दुरुधरा योग', category: 'Chandra Yoga', planets: [...second, ...twelfth], desc: `Planets on both sides of the Moon (${second.map(nm).join(', ')} in 2nd; ${twelfth.map(nm).join(', ')} in 12th) — wealth, vehicles, generosity and fame.` });
  else if (second.length) add({ key: 'sunapha', name: 'Sunapha Yoga', hi: 'सुनफा योग', category: 'Chandra Yoga', planets: second, desc: `${second.map(nm).join(', ')} in the 2nd from Moon — self-earned wealth, intelligence and good reputation.` });
  else if (twelfth.length) add({ key: 'anapha', name: 'Anapha Yoga', hi: 'अनफा योग', category: 'Chandra Yoga', planets: twelfth, desc: `${twelfth.map(nm).join(', ')} in the 12th from Moon — good health, pleasing personality, comforts and spiritual leaning.` });

  // ---------- Vesi / Vasi / Ubhayachari
  const exs = ['Mo', 'Ra', 'Ke', 'Su'];
  const s2 = C.inSign((C.signs.Su + 1) % 12, exs), s12 = C.inSign((C.signs.Su + 11) % 12, exs);
  if (s2.length && s12.length) add({ key: 'ubhayachari', name: 'Ubhayachari Yoga', hi: 'उभयचरी योग', category: 'Surya Yoga', planets: [...s2, ...s12], desc: 'Planets on both sides of the Sun — eloquent, balanced, wealthy and king-like.' });
  else if (s2.length) add({ key: 'vesi', name: 'Vesi Yoga', hi: 'वेशि योग', category: 'Surya Yoga', planets: s2, desc: `${s2.map(nm).join(', ')} in the 2nd from Sun — truthful, balanced, fortunate.` });
  else if (s12.length) add({ key: 'vasi', name: 'Vasi Yoga', hi: 'वासि योग', category: 'Surya Yoga', planets: s12, desc: `${s12.map(nm).join(', ')} in the 12th from Sun — skilful, charitable, prosperous.` });

  // ---------- Vipareeta Raja Yogas
  const VRY = { 6: ['Harsha', 'हर्ष', 'happiness, good health, victory over enemies'], 8: ['Sarala', 'सरल', 'long life, fearlessness, prosperity, learning'], 12: ['Vimala', 'विमल', 'frugal, independent, good conduct, noble'] };
  for (const d of [6, 8, 12]) {
    const lord = C.lordOf(d);
    if (C.isDusthana(h(lord))) add({ key: 'vry_' + d, name: VRY[d][0] + ' Vipareeta Raja Yoga', hi: VRY[d][1] + ' विपरीत राजयोग', category: 'Vipareeta Raja Yoga', planets: [lord], desc: `${ord(d)} lord ${nm(lord)} is in the ${ord(h(lord))} house (a dusthana). Adversity turns into gain: ${VRY[d][2]}.` });
  }

  // ---------- Neecha Bhanga Raja Yoga
  for (const p of real) {
    if (P[p].dignity.key !== 'debilitated') continue;
    const reasons = [];
    const dispositor = SIGNS[P[p].sign].lord;
    const exaltLord = SIGNS[EXALT[p]].lord;
    const exaltedHere = real.find((q) => EXALT[q] === P[p].sign);
    const kendraLM = (q) => C.isKendra(h(q)) || C.isKendra(fromMoon(q));
    if (kendraLM(dispositor)) reasons.push(`dispositor ${nm(dispositor)} in kendra from Lagna/Moon`);
    if (exaltLord !== p && kendraLM(exaltLord)) reasons.push(`lord of exaltation sign ${nm(exaltLord)} in kendra from Lagna/Moon`);
    if (exaltedHere && kendraLM(exaltedHere)) reasons.push(`${nm(exaltedHere)} (exalted in this sign) in kendra`);
    if (dispositor !== p && (C.conj(p, dispositor) || C.aspects(dispositor, p))) reasons.push(`aspected/joined by dispositor ${nm(dispositor)}`);
    if (extra.nav[p] === EXALT[p]) reasons.push('exalted in Navamsha');
    if (reasons.length) add({ key: 'nbry_' + p, name: 'Neecha Bhanga Raja Yoga', hi: 'नीचभंग राजयोग', category: 'Raja Yoga', strength: reasons.length > 1 ? 'Strong' : 'Medium', planets: [p], desc: `${nm(p)} is debilitated in ${SIGNS[P[p].sign].en} but the debility is cancelled: ${reasons.join('; ')}. Rise after early struggle.` });
  }

  // ---------- Parivartana
  const pseen = new Set();
  for (const a of real) for (const b of real) {
    if (a >= b || !C.exchange(a, b)) continue;
    const key = a + b; if (pseen.has(key)) continue; pseen.add(key);
    const ha = h(a), hb = h(b);
    const type = [6, 8, 12].includes(ha) || [6, 8, 12].includes(hb) ? ['Dainya', 'दैन्य', 'mixed results; struggle followed by gains'] : ha === 3 || hb === 3 ? ['Khala', 'खल', 'fluctuating fortune, bold but restless'] : ['Maha', 'महा', 'very auspicious — wealth, status and success'];
    add({ key: 'pari_' + key, name: `${type[0]} Parivartana Yoga`, hi: `${type[1]} परिवर्तन योग`, category: 'Parivartana', strength: type[0] === 'Maha' ? 'Strong' : 'Medium', planets: [a, b], desc: `${nm(a)} and ${nm(b)} exchange signs (houses ${ha} & ${hb}): ${type[2]}.` });
  }

  // ---------- Mahabhagya
  const odd = (s) => s % 2 === 0;
  if (extra.gender === 'male' && extra.isDay && odd(C.signs.Su) && odd(C.signs.Mo) && odd(C.lagnaSign)) add({ key: 'mahabhagya', name: 'Mahabhagya Yoga', hi: 'महाभाग्य योग', category: 'Raja Yoga', strength: 'Strong', planets: ['Su', 'Mo'], desc: 'Male born in daytime with Sun, Moon and Lagna in odd signs — great fortune, fame, long life and leadership.' });
  if (extra.gender === 'female' && !extra.isDay && !odd(C.signs.Su) && !odd(C.signs.Mo) && !odd(C.lagnaSign)) add({ key: 'mahabhagya', name: 'Mahabhagya Yoga', hi: 'महाभाग्य योग', category: 'Raja Yoga', strength: 'Strong', planets: ['Su', 'Mo'], desc: 'Female born at night with Sun, Moon and Lagna in even signs — great fortune, good character and prosperity.' });

  // ---------- Kartari on lagna
  const l2 = C.occupants(2, ['Ra', 'Ke']).concat(C.occupants(2).filter((p) => ['Ra', 'Ke'].includes(p)));
  const l12 = C.occupants(12);
  if (l2.length && l12.length) {
    if ([...l2, ...l12].every((p) => C.isBenefic(p))) add({ key: 'shubhakartari', name: 'Shubha Kartari Yoga', hi: 'शुभ कर्तरी योग', category: 'Lagna Yoga', planets: [...l2, ...l12], desc: 'Lagna hemmed between benefics — protection, good health, wealth and respect.' });
  }

  // ---------- Kalanidhi
  if ([2, 5].includes(h('Ju')) && (C.conj('Ju', 'Me') || C.aspects('Me', 'Ju')) && (C.conj('Ju', 'Ve') || C.aspects('Ve', 'Ju'))) add({ key: 'kalanidhi', name: 'Kalanidhi Yoga', hi: 'कलानिधि योग', category: 'Vidya Yoga', planets: ['Ju', 'Me', 'Ve'], desc: 'Jupiter in 2nd/5th associated with Mercury and Venus — mastery of arts, wealth and royal honour.' });

  // ---------- Parvata
  const kendraOcc = [1, 4, 7, 10].flatMap((x) => C.occupants(x, ['Ra', 'Ke']));
  const sixEight = [6, 8].flatMap((x) => C.occupants(x));
  if (kendraOcc.length && kendraOcc.every((p) => C.isBenefic(p)) && sixEight.every((p) => C.isBenefic(p))) add({ key: 'parvata', name: 'Parvata Yoga', hi: 'पर्वत योग', category: 'Raja Yoga', planets: kendraOcc, desc: 'Benefics in kendras with 6th/8th free from malefics — fortunate, charitable, eloquent, famous leader.' });

  // ---------- Chamara
  if (P[L1].dignity.key === 'exalted' && C.isKendra(h(L1)) && C.aspects('Ju', L1)) add({ key: 'chamara', name: 'Chamara Yoga', hi: 'चामर योग', category: 'Raja Yoga', strength: 'Strong', planets: [L1, 'Ju'], desc: 'Exalted lagna lord in a kendra aspected by Jupiter — royal honours, eloquence, long life.' });

  // ---------- Shankha
  const l5 = C.lordOf(5), l6 = C.lordOf(6);
  const m56 = ((C.signs[l6] - C.signs[l5] + 12) % 12) + 1;
  if (l5 !== l6 && C.isKendra(m56) && !C.weak(L1)) add({ key: 'shankha', name: 'Shankha Yoga', hi: 'शंख योग', category: 'Raja Yoga', planets: [l5, l6], desc: 'Lords of 5th and 6th in mutual kendras with a strong lagna lord — humane, virtuous, wealthy, long life.' });

  return Y;
}

export function negativeYogas(C) {
  const out = [];
  const P = C.P;
  const fromMoon = (p) => C.houseFrom(p, C.moonSign);
  // Kemadruma
  const ex = ['Su', 'Ra', 'Ke', 'Mo'];
  const second = C.inSign((C.moonSign + 1) % 12, ex), twelfth = C.inSign((C.moonSign + 11) % 12, ex);
  const withMoon = C.inSign(C.moonSign, ex);
  if (!second.length && !twelfth.length && !withMoon.length) {
    const cancel = [];
    const kendraFromMoon = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].filter((p) => C.isKendra(fromMoon(p)));
    if (kendraFromMoon.length) cancel.push(`${kendraFromMoon.map(nm).join(', ')} in kendra from Moon`);
    if (C.isKendra(C.house('Mo'))) cancel.push('Moon in a kendra from Lagna');
    if (C.aspects('Ju', 'Mo')) cancel.push('Jupiter aspects the Moon');
    out.push({ key: 'kemadruma', name: 'Kemadruma Yoga', hi: 'केमद्रुम योग', present: true, cancelled: cancel.length > 0, cancellations: cancel, desc: 'No planets in the 2nd or 12th from the Moon (nor with it). Can bring periods of loneliness, financial struggle and mental stress.' });
  }
  // Shakata
  const mj = ((C.moonSign - C.signs.Ju + 12) % 12) + 1;
  if ([6, 8, 12].includes(mj)) {
    const cancel = C.isKendra(C.house('Mo')) ? ['Moon in a kendra from Lagna'] : [];
    out.push({ key: 'shakata', name: 'Shakata Yoga', hi: 'शकट योग', present: true, cancelled: cancel.length > 0, cancellations: cancel, desc: `Moon is ${mj}th from Jupiter — fortune rises and falls like a cart wheel; perseverance brings stability.` });
  }
  // Papa Kartari on Lagna
  const l2 = C.occupants(2), l12 = C.occupants(12);
  if (l2.length && l12.length && [...l2, ...l12].every((p) => C.isMalefic(p))) out.push({ key: 'papakartari', name: 'Papa Kartari Yoga (Lagna)', hi: 'पाप कर्तरी योग', present: true, cancelled: false, cancellations: [], desc: `Lagna hemmed between malefics (${l2.map(nm).join(', ')} / ${l12.map(nm).join(', ')}) — obstacles to health and self-expression; strengthen lagna lord.` });
  // Daridra
  const l11 = C.lordOf(11);
  if (C.isDusthana(C.house(l11))) out.push({ key: 'daridra', name: 'Daridra Yoga', hi: 'दरिद्र योग', present: true, cancelled: C.strongDignity(l11), cancellations: C.strongDignity(l11) ? [`11th lord ${nm(l11)} is in its own/exalted sign`] : [], desc: `11th lord ${nm(l11)} sits in the ${C.house(l11)}th house — gains come with difficulty; expenses need discipline.` });
  return out;
}
