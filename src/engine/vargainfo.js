// Varga explanations: what each divisional chart means + chart-specific insight (English / Hindi)
import { PLANETS, SIGNS, PLANET_IDS, SEVEN } from './constants.js';
import { dignity } from './strength.js';

const B2 = (en, hi) => ({ en, hi });
const nm = (p) => PLANETS[p].en;
const nmH = (p) => PLANETS[p].hi;
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const HI_ORD = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const HI_ORDN = ['पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ', 'छठा', 'सातवाँ', 'आठवाँ', 'नौवाँ', 'दसवाँ', 'ग्यारहवाँ', 'बारहवाँ'];
const ordH = (n) => HI_ORD[n - 1];
const ordHN = (n) => HI_ORDN[n - 1];

export const VARGA_INFO = {
  D1: { name: B2('Rashi (birth chart)', 'राशि (जन्म कुंडली)'), focus: [1, 10, 7], karakas: ['Su', 'Mo'], what: B2('The birth chart itself — body, personality and the overall promise of life. Every other divisional chart only refines what D1 promises; a result absent in D1 rarely appears through vargas.', 'मूल जन्म कुंडली — शरीर, व्यक्तित्व और जीवन का संपूर्ण वादा। बाकी सभी वर्ग इसी के फल को सूक्ष्म करते हैं; जो D1 में नहीं, वह वर्गों से भी कम ही मिलता है।'), how: B2('Each of the 12 signs is taken whole (30°).', 'हर राशि पूरी (30°) ली जाती है।') },
  D2: { name: B2('Hora', 'होरा'), focus: [2, 11], karakas: ['Ju'], what: B2("Wealth — the ability to earn, save and enjoy money. Planets fall either in the Sun's hora (Leo) or the Moon's hora (Cancer).", 'धन — कमाने, बचाने और भोगने की क्षमता। ग्रह या तो सूर्य की होरा (सिंह) में या चंद्र की होरा (कर्क) में आते हैं।'), how: B2("Each sign is split into two halves of 15°; in odd signs the first half is the Sun's hora, in even signs the Moon's.", 'हर राशि 15°-15° के दो भागों में; विषम राशि में पहला भाग सूर्य की होरा, सम राशि में चंद्र की।') },
  D3: { name: B2('Drekkana', 'द्रेष्काण'), focus: [3, 11], karakas: ['Ma'], what: B2('Siblings, courage, initiative and short journeys; also used for health and the nature of events.', 'भाई-बहन, साहस, पहल और छोटी यात्राएँ; स्वास्थ्य व घटनाओं के स्वभाव के लिए भी।'), how: B2('Three parts of 10°: the same sign, then the 5th and 9th from it.', '10° के तीन भाग: वही राशि, फिर उससे 5वीं और 9वीं।') },
  D4: { name: B2('Chaturthamsha', 'चतुर्थांश'), focus: [4], karakas: ['Ma', 'Ve', 'Mo'], what: B2('Property, home, land, vehicles, fixed assets and overall fortune (bhagya).', 'संपत्ति, घर, भूमि, वाहन, अचल संपत्ति और समग्र भाग्य।'), how: B2('Four parts of 7°30′: the 1st, 4th, 7th and 10th from the sign.', '7°30′ के चार भाग: राशि से 1, 4, 7 और 10वीं।') },
  D7: { name: B2('Saptamsha', 'सप्तांश'), focus: [5], karakas: ['Ju'], what: B2('Children and progeny, creativity and what you pass on to the next generation.', 'संतान, रचनात्मकता और अगली पीढ़ी को मिलने वाली विरासत।'), how: B2('Seven parts of 4°17′; odd signs count from the same sign, even signs from the 7th.', '4°17′ के सात भाग; विषम राशि उसी से, सम राशि 7वीं से गिनी जाती है।') },
  D9: { name: B2('Navamsha', 'नवांश'), focus: [7, 1], karakas: ['Ve', 'Ju'], what: B2('Marriage and spouse, dharma and the inner strength of every planet — the "fruit" of the chart. A planet strong in D1 but weak in D9 often under-delivers, and vice versa.', 'विवाह व जीवनसाथी, धर्म और हर ग्रह की आंतरिक शक्ति — कुंडली का "फल"। D1 में बलवान पर D9 में कमज़ोर ग्रह अक्सर पूरा फल नहीं देता, और इसका उल्टा भी।'), how: B2('Nine parts of 3°20′ (one nakshatra pada each), starting from Aries, Capricorn, Libra or Cancer by element.', '3°20′ के नौ भाग (हर एक नक्षत्र चरण), तत्त्व अनुसार मेष, मकर, तुला या कर्क से आरंभ।') },
  D10: { name: B2('Dashamsha', 'दशमांश'), focus: [10, 1], karakas: ['Su', 'Sa', 'Me', 'Ju'], what: B2('Career, profession, status and achievements in society.', 'करियर, पेशा, पद और समाज में उपलब्धियाँ।'), how: B2('Ten parts of 3°; odd signs from the same sign, even signs from the 9th.', '3° के दस भाग; विषम राशि उसी से, सम राशि 9वीं से।') },
  D12: { name: B2('Dwadashamsha', 'द्वादशांश'), focus: [9, 4], karakas: ['Su', 'Mo'], what: B2('Parents and ancestry — the 9th shows the father, the 4th the mother.', 'माता-पिता और वंश — 9वाँ भाव पिता, 4था भाव माता।'), how: B2('Twelve parts of 2°30′ starting from the same sign.', 'उसी राशि से 2°30′ के बारह भाग।') },
  D16: { name: B2('Shodashamsha', 'षोडशांश'), focus: [4], karakas: ['Ve'], what: B2('Vehicles, comforts, luxuries and everyday happiness.', 'वाहन, सुख-सुविधाएँ, विलासिता और रोज़मर्रा की खुशी।'), how: B2('Sixteen parts of 1°52′30″; movable signs start from Aries, fixed from Leo, dual from Sagittarius.', '1°52′30″ के सोलह भाग; चर राशि मेष से, स्थिर सिंह से, द्विस्वभाव धनु से।') },
  D20: { name: B2('Vimshamsha', 'विंशांश'), focus: [9, 5, 12], karakas: ['Ju', 'Ke'], what: B2('Spiritual progress, worship, devotion and upasana.', 'आध्यात्मिक उन्नति, पूजा, भक्ति और उपासना।'), how: B2('Twenty parts of 1°30′; movable signs from Aries, fixed from Sagittarius, dual from Leo.', '1°30′ के बीस भाग; चर मेष से, स्थिर धनु से, द्विस्वभाव सिंह से।') },
  D24: { name: B2('Chaturvimshamsha (Siddhamsha)', 'चतुर्विंशांश (सिद्धांश)'), focus: [4, 5, 9], karakas: ['Me', 'Ju'], what: B2('Education, learning, knowledge and academic success.', 'शिक्षा, विद्या, ज्ञान और अकादमिक सफलता।'), how: B2('Twenty-four parts of 1°15′; odd signs from Leo, even signs from Cancer.', '1°15′ के चौबीस भाग; विषम राशि सिंह से, सम राशि कर्क से।') },
  D27: { name: B2('Saptavimshamsha (Bhamsha)', 'सप्तविंशांश (भांश)'), focus: [1, 3], karakas: ['Ma'], what: B2('Physical strength, stamina and general strengths and weaknesses.', 'शारीरिक बल, सहनशक्ति और सामान्य शक्तियाँ-कमज़ोरियाँ।'), how: B2('Twenty-seven parts of 1°06′40″ — one per nakshatra.', '1°06′40″ के सत्ताईस भाग — हर नक्षत्र का एक।') },
  D30: { name: B2('Trimshamsha', 'त्रिंशांश'), focus: [6, 8, 12], karakas: ['Sa', 'Ma'], what: B2('Misfortunes, illnesses, hidden troubles and the moral character of a person.', 'दुर्भाग्य, रोग, छिपी परेशानियाँ और व्यक्ति का नैतिक चरित्र।'), how: B2('Five unequal parts per sign ruled by Mars, Saturn, Jupiter, Mercury and Venus.', 'हर राशि के पाँच असमान भाग — मंगल, शनि, गुरु, बुध और शुक्र के।') },
  D40: { name: B2('Khavedamsha', 'खवेदांश'), focus: [4], karakas: ['Mo'], what: B2("Maternal lineage and the auspicious or inauspicious effects carried from the mother's side.", 'मातृ वंश और माता की ओर से आने वाले शुभ-अशुभ प्रभाव।'), how: B2('Forty parts of 0°45′; odd signs from Aries, even signs from Libra.', '0°45′ के चालीस भाग; विषम मेष से, सम तुला से।') },
  D45: { name: B2('Akshavedamsha', 'अक्षवेदांश'), focus: [9, 1], karakas: ['Su'], what: B2('Paternal lineage, character and conduct.', 'पितृ वंश, चरित्र और आचरण।'), how: B2('Forty-five parts of 0°40′; movable from Aries, fixed from Leo, dual from Sagittarius.', '0°40′ के पैंतालीस भाग; चर मेष से, स्थिर सिंह से, द्विस्वभाव धनु से।') },
  D60: { name: B2('Shashtiamsha', 'षष्ट्यंश'), focus: [1], karakas: ['Su', 'Mo'], what: B2('Past-life karma — Parashara gives it the highest weight among vargas. Each planet falls in one of 60 deity portions, benefic or malefic. It needs a very accurate birth time.', 'पूर्वजन्म का कर्म — पराशर इसे सभी वर्गों में सबसे अधिक महत्व देते हैं। हर ग्रह 60 में से किसी शुभ या अशुभ देवता के अंश में आता है। इसके लिए बहुत सटीक जन्म समय चाहिए।'), how: B2('Sixty parts of 0°30′; even signs count the deities in reverse.', '0°30′ के साठ भाग; सम राशियों में देवताओं का क्रम उल्टा।') },
  Chalit: { name: B2('Bhava Chalit', 'भाव चलित'), focus: [], karakas: [], what: B2('Shows the house in which a planet actually gives its results, using house cusps (Sripati). A planet that shifts house here gives the results of the new house, while its sign stays the same.', 'भाव मध्य (श्रीपति) के आधार पर बताता है कि ग्रह वास्तव में किस भाव का फल देगा। यहाँ भाव बदलने वाला ग्रह नए भाव का फल देता है, राशि वही रहती है।'), how: B2('Houses are measured from cusp to cusp instead of whole signs.', 'भाव पूरी राशि की जगह एक संधि से दूसरी संधि तक मापे जाते हैं।') },
  Moon: { name: B2('Chandra Lagna', 'चंद्र कुंडली'), focus: [1, 4, 10], karakas: ['Mo'], what: B2("The chart read with the Moon's sign as the 1st house — the mind, emotions and how life is experienced. Gochar (transits) and Sade Sati are judged from here.", 'चंद्र राशि को पहला भाव मानकर पढ़ी गई कुंडली — मन, भावनाएँ और जीवन का अनुभव। गोचर और साढ़े साती यहीं से देखे जाते हैं।'), how: B2('Same planet signs; houses counted from the Moon.', 'ग्रहों की राशियाँ वही; भाव चंद्र से गिने जाते हैं।') },
  Sun: { name: B2('Surya Lagna', 'सूर्य कुंडली'), focus: [1, 9, 10], karakas: ['Su'], what: B2("The chart from the Sun's sign — the soul, vitality, father, authority and career recognition.", 'सूर्य राशि से कुंडली — आत्मा, ऊर्जा, पिता, अधिकार और करियर में मान्यता।'), how: B2('Same planet signs; houses counted from the Sun.', 'ग्रहों की राशियाँ वही; भाव सूर्य से गिने जाते हैं।') },
};
const HOUSE_SHORT = [B2('self', 'स्वयं'), B2('wealth', 'धन'), B2('courage/siblings', 'पराक्रम/भाई-बहन'), B2('home/mother', 'घर/माता'), B2('children/intellect', 'संतान/बुद्धि'), B2('enemies/health', 'शत्रु/रोग'), B2('marriage/partners', 'विवाह/साझेदारी'), B2('longevity/sudden events', 'आयु/अचानक घटनाएँ'), B2('fortune/father', 'भाग्य/पिता'), B2('career', 'करियर'), B2('gains', 'लाभ'), B2('expenses/moksha', 'व्यय/मोक्ष')];

export function vargaInsight(k, key) {
  const info = VARGA_INFO[key];
  if (!info) return null;
  const P = k.planets;
  const lagSign = k.lagna.sign;
  let asc, signOf;
  if (k.vargas[key]) { asc = k.vargas[key].asc; signOf = (p) => k.vargas[key].planets[p]; }
  else if (key === 'Chalit') { asc = lagSign; signOf = (p) => (lagSign + P[p].bhava - 1) % 12; }
  else { asc = P[key === 'Moon' ? 'Mo' : 'Su'].sign; signOf = (p) => P[p].sign; }
  const signs = Object.fromEntries(PLANET_IDS.map((p) => [p, signOf(p)]));
  const hOf = (p) => ((signs[p] - asc + 12) % 12) + 1;
  const dg = (p) => dignity(p, signs[p], key === 'D1' ? P[p].deg : 15, signs, key === 'D1');
  const list = (ps, f) => ps.map(f).join(', ');
  const pts = [];
  const add = (en, hi, tone = 'neutral') => pts.push({ en, hi, tone });
  const L1 = SIGNS[asc].lord;
  const d1 = dg(L1);
  const occ1 = PLANET_IDS.filter((p) => hOf(p) === 1);
  add(`Lagna of this chart: ${SIGNS[asc].en}; its lord ${nm(L1)} is in the ${ord(hOf(L1))} house (${d1.label})${occ1.length ? `; in the lagna: ${list(occ1, nm)}` : ''}.`, `इस कुंडली का लग्न ${SIGNS[asc].hi}; लग्नेश ${nmH(L1)} ${ordH(hOf(L1))} भाव में (${d1.hi})${occ1.length ? `; लग्न में: ${list(occ1, nmH)}` : ''}।`, d1.score >= 3 ? 'good' : d1.score <= 1 ? 'bad' : 'neutral');
  for (const fh of info.focus.filter((x) => x !== 1)) {
    const s = (asc + fh - 1) % 12, lord = SIGNS[s].lord;
    const occ = PLANET_IDS.filter((p) => hOf(p) === fh);
    const d = dg(lord);
    const tone = d.score >= 3 || occ.some((p) => ['Ju', 'Ve', 'Me'].includes(p)) ? 'good' : d.score <= 1 || occ.some((p) => ['Sa', 'Ra', 'Ke'].includes(p)) ? 'bad' : 'neutral';
    add(`${ord(fh)} house (${HOUSE_SHORT[fh - 1].en}) is ${SIGNS[s].en}; its lord ${nm(lord)} sits in the ${ord(hOf(lord))} house (${d.label})${occ.length ? `; occupied by ${list(occ, nm)}` : ''}.`,
      `${ordHN(fh)} भाव (${HOUSE_SHORT[fh - 1].hi}): ${SIGNS[s].hi}; स्वामी ${nmH(lord)} ${ordH(hOf(lord))} भाव में (${d.hi})${occ.length ? `; यहाँ स्थित: ${list(occ, nmH)}` : ''}।`, tone);
  }
  if (k.vargas[key] && key !== 'D1') {
    const strong = SEVEN.filter((p) => ['exalted', 'own'].includes(dg(p).key));
    const weak = SEVEN.filter((p) => dg(p).key === 'debilitated');
    if (strong.length) add(`Strong here (exalted/own sign): ${list(strong, (p) => `${nm(p)} (${dg(p).label})`)} — they support the matters of this chart.`, `यहाँ बलवान (उच्च/स्वराशि): ${list(strong, (p) => `${nmH(p)} (${dg(p).hi})`)} — ये इस कुंडली के विषयों में सहायक हैं।`, 'good');
    if (weak.length) add(`Debilitated here: ${list(weak, nm)} — results linked to ${weak.length > 1 ? 'them' : 'it'} in this area come only with effort.`, `यहाँ नीच: ${list(weak, nmH)} — इस क्षेत्र में इनके फल प्रयास से ही मिलते हैं।`, 'bad');
    const same = SEVEN.filter((p) => signs[p] === P[p].sign);
    if (same.length) add(`Same sign as in D1 (stable, reliable results): ${list(same, nm)}.`, `D1 जैसी ही राशि (स्थिर, भरोसेमंद फल): ${list(same, nmH)}।`, 'good');
  }
  const ken = PLANET_IDS.filter((p) => [1, 4, 7, 10].includes(hOf(p))), tri = PLANET_IDS.filter((p) => [5, 9].includes(hOf(p)));
  if (ken.length) add(`In kendras (the pillars of this chart): ${list(ken, nm)}.`, `केंद्र में (इस कुंडली के स्तंभ): ${list(ken, nmH)}।`);
  if (tri.length) add(`In trikonas (luck and merit): ${list(tri, nm)}.`, `त्रिकोण में (भाग्य और पुण्य): ${list(tri, nmH)}।`, 'good');
  for (const p of info.karakas) {
    const d = dg(p);
    add(`Karaka ${nm(p)}: ${SIGNS[signs[p]].en}, ${ord(hOf(p))} house (${d.label}).`, `कारक ${nmH(p)}: ${SIGNS[signs[p]].hi}, ${ordH(hOf(p))} भाव में (${d.hi})।`, d.score >= 3.5 ? 'good' : d.score <= 1 ? 'bad' : 'neutral');
  }
  if (key === 'D2') {
    const sunH = SEVEN.filter((p) => signs[p] === 4), moonH = SEVEN.filter((p) => signs[p] === 3);
    add(`Sun's hora (Leo): ${list(sunH, nm) || '—'} — wealth through own effort, authority and enterprise.`, `सूर्य की होरा (सिंह): ${list(sunH, nmH) || '—'} — अपने प्रयास, पद और उद्यम से धन।`);
    add(`Moon's hora (Cancer): ${list(moonH, nm) || '—'} — wealth through family, savings, the public and nurturing work.`, `चंद्र की होरा (कर्क): ${list(moonH, nmH) || '—'} — परिवार, बचत, जनता और सेवा से धन।`);
  }
  if (key === 'D60') {
    add(`Shashtiamsha deities: ${list(SEVEN, (p) => `${nm(p)} – ${P[p].d60.name} (${P[p].d60.benefic ? 'benefic' : 'malefic'})`)}.`, `षष्ट्यंश देवता: ${list(SEVEN, (p) => `${nmH(p)} – ${P[p].d60.name} (${P[p].d60.benefic ? 'शुभ' : 'अशुभ'})`)}।`);
    const ben = SEVEN.filter((p) => P[p].d60.benefic).length;
    add(`${ben} of 7 planets are in benefic shashtiamshas — ${ben >= 5 ? 'strong past-life merit' : ben >= 3 ? 'a mixed karmic inheritance' : 'karmic lessons to work through'}.`, `7 में से ${ben} ग्रह शुभ षष्ट्यंश में — ${ben >= 5 ? 'पूर्वजन्म का प्रबल पुण्य' : ben >= 3 ? 'मिश्रित कर्म-फल' : 'कर्म के पाठ जिन्हें सुधारना है'}।`, ben >= 5 ? 'good' : ben >= 3 ? 'neutral' : 'bad');
  }
  if (key === 'Chalit') {
    const moved = PLANET_IDS.filter((p) => P[p].bhava !== P[p].house);
    add(moved.length ? `Planets that shift house: ${list(moved, (p) => `${nm(p)} ${P[p].house}→${P[p].bhava}`)} — they give the results of the new house.` : 'No planet changes house — the Rashi chart houses hold as they are.', moved.length ? `भाव बदलने वाले ग्रह: ${list(moved, (p) => `${nmH(p)} ${P[p].house}→${P[p].bhava}`)} — ये नए भाव का फल देते हैं।` : 'कोई ग्रह भाव नहीं बदलता — राशि कुंडली के भाव जस के तस हैं।', moved.length ? 'neutral' : 'good');
  }
  const net = pts.filter((x) => x.tone === 'good').length - pts.filter((x) => x.tone === 'bad').length;
  const verdict = net >= 2 ? B2('Overall: strong support in this area of life.', 'कुल मिलाकर: जीवन के इस क्षेत्र में प्रबल समर्थन।') : net <= -2 ? B2('Overall: this area needs patience, effort and remedies.', 'कुल मिलाकर: इस क्षेत्र में धैर्य, प्रयास और उपाय की आवश्यकता है।') : B2('Overall: mixed — results depend on the running dasha and your effort.', 'कुल मिलाकर: मिश्रित — फल चल रही दशा और आपके प्रयास पर निर्भर।');
  return { key, name: info.name, what: info.what, how: info.how, points: pts, verdict, tone: net >= 2 ? 'good' : net <= -2 ? 'bad' : 'warn' };
}
