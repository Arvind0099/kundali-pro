// Pitra Dosha (ancestral affliction) analysis, Pitru Paksha / Amavasya dates,
// Hindu vrat & parv calendar and Rashifal for all 12 Moon signs.
// Traditions differ: Pitra Dosha has no single fixed rule. It is judged from the Sun (father),
// the 9th house (ancestors, dharma, father) and its lord, with Rahu/Ketu/Saturn as afflictors.
import { PLANETS, SIGNS, NAKSHATRAS, NAK_LEN, TITHIS, TITHIS_HI, VARAS } from './constants.js';
import * as Astro from 'astronomy-engine';
import { norm, sep, DAY, siderealLon, moonPhaseSearch, sunTimeOfLongitude } from './astro.js';

const nm = (p) => PLANETS[p].en;
const nh = (p) => PLANETS[p].hi;
const MAL = ['Sa', 'Ma', 'Ra', 'Ke'];
const ORD = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

export function pitraAnalysis(k) {
  const P = k.planets, lag = k.lagna.sign;
  const lordOf = (h) => SIGNS[(lag + h - 1) % 12].lord;
  const same = (a, b) => P[a].sign === P[b].sign;
  const aspects = (q, h) => P[q].aspectsHouses.includes(h);
  const L9 = lordOf(9), L5 = lordOf(5);
  const factors = [];
  const add = (w, en, hi, planets) => factors.push({ weight: w, en, hi, planets });

  if (same('Su', 'Ra')) add(sep(P.Su.lon, P.Ra.lon) < 10 ? 3.5 : 3, `Sun conjunct Rahu in ${SIGNS[P.Su.sign].en} (${sep(P.Su.lon, P.Ra.lon).toFixed(1)}° apart) — the classic Pitra/Grahan combination`, `सूर्य-राहु युति ${SIGNS[P.Su.sign].hi} में (${sep(P.Su.lon, P.Ra.lon).toFixed(1)}° दूरी) — पितृ/ग्रहण दोष का प्रमुख योग`, ['Su', 'Ra']);
  if (same('Su', 'Ke')) add(2.5, `Sun conjunct Ketu in ${SIGNS[P.Su.sign].en}`, `सूर्य-केतु युति ${SIGNS[P.Su.sign].hi} में`, ['Su', 'Ke']);
  if (same('Su', 'Sa')) add(2, 'Sun conjunct Saturn (father–son karaka conflict)', 'सूर्य-शनि युति (पिता-पुत्र कारकों का विरोध)', ['Su', 'Sa']);
  else if (aspects('Sa', P.Su.house)) add(1.5, 'Saturn aspects the Sun', 'शनि की सूर्य पर दृष्टि', ['Su', 'Sa']);
  if (P.Ra.house === 9) add(2.5, 'Rahu in the 9th house (house of ancestors and father)', 'राहु नवम भाव (पितृ एवं पिता का भाव) में', ['Ra']);
  if (P.Ke.house === 9) add(2, 'Ketu in the 9th house', 'केतु नवम भाव में', ['Ke']);
  if (P.Sa.house === 9 && !['own', 'exalted', 'moolatrikona'].includes(P.Sa.dignity.key)) add(1, 'Saturn in the 9th house', 'शनि नवम भाव में', ['Sa']);
  if (P.Su.house === 9 && MAL.some((m) => same('Su', m))) add(1.5, 'Sun in the 9th house with a malefic', 'नवम भाव में सूर्य पाप ग्रह के साथ', ['Su']);
  if (!['Ra', 'Ke'].includes(L9)) {
    const nodes = ['Ra', 'Ke'].filter((n) => same(L9, n));
    if (nodes.length) add(2, `9th lord ${nm(L9)} conjunct ${nodes.map(nm).join(' & ')}`, `नवमेश ${nh(L9)} की ${nodes.map(nh).join(' व ')} से युति`, [L9, ...nodes]);
    if (L9 !== 'Sa' && same(L9, 'Sa')) add(1.5, `9th lord ${nm(L9)} conjunct Saturn`, `नवमेश ${nh(L9)} की शनि से युति`, [L9, 'Sa']);
    if ([6, 8, 12].includes(P[L9].house)) add(1.5, `9th lord ${nm(L9)} placed in the ${ORD(P[L9].house)} house (dusthana)`, `नवमेश ${nh(L9)} ${P[L9].house}वें भाव (दुःस्थान) में`, [L9]);
    if (P[L9].dignity.key === 'debilitated') add(1.5, `9th lord ${nm(L9)} is debilitated`, `नवमेश ${nh(L9)} नीच राशि में`, [L9]);
    if (P[L9].combust && L9 !== 'Su') add(1, `9th lord ${nm(L9)} is combust`, `नवमेश ${nh(L9)} अस्त`, [L9]);
  }
  const in8 = MAL.filter((m) => P[m].house === 8), in10 = MAL.filter((m) => P[m].house === 10);
  if (in8.length && in10.length) add(1.5, `9th house hemmed between malefics (${in8.map(nm).join(', ')} in 8th, ${in10.map(nm).join(', ')} in 10th) — Papakartari`, `नवम भाव पापकर्तरी में (8वें में ${in8.map(nh).join(', ')}, 10वें में ${in10.map(nh).join(', ')})`, [...in8, ...in10]);
  if (P.Su.dignity.key === 'debilitated') add(1, 'Sun is debilitated (Libra)', 'सूर्य नीच राशि (तुला) में', ['Su']);
  if ([6, 8, 12].includes(P.Su.house) && MAL.some((m) => same('Su', m))) add(1, `Sun in the ${ORD(P.Su.house)} house with a malefic`, `सूर्य ${P.Su.house}वें भाव में पाप ग्रह के साथ`, ['Su']);
  if (P.Ra.house === 5) add(1, 'Rahu in the 5th house (progeny side of ancestral karma)', 'राहु पंचम भाव (संतान पक्ष) में', ['Ra']);
  if ([5, 9].includes(P.Ju.house) && (same('Ju', 'Ra') || same('Ju', 'Ke'))) add(1, `Jupiter with a node in the ${ORD(P.Ju.house)} house`, `गुरु ${P.Ju.house}वें भाव में राहु/केतु के साथ`, ['Ju']);

  const mitigations = [];
  const mit = (w, en, hi) => mitigations.push({ weight: w, en, hi });
  if (P.Ju.house === 9 || aspects('Ju', 9)) mit(1.5, 'Jupiter occupies or aspects the 9th house — ancestral blessings protect', 'गुरु नवम भाव में या उस पर दृष्टि — पितरों का आशीर्वाद रक्षा करता है');
  if (same('Ju', 'Su') || aspects('Ju', P.Su.house)) mit(1, 'Jupiter joins or aspects the Sun', 'गुरु की सूर्य से युति या दृष्टि');
  const L9strong = ['own', 'exalted', 'moolatrikona'].includes(P[L9].dignity.key) || (k.shadbala?.[L9] && k.shadbala[L9].ratio >= 1.2);
  if (L9strong) mit(1, `9th lord ${nm(L9)} is strong`, `नवमेश ${nh(L9)} बलवान`);
  if (['own', 'exalted', 'moolatrikona'].includes(P.Su.dignity.key)) mit(1, 'Sun is strong by sign (own/exalted)', 'सूर्य स्वराशि/उच्च में बलवान');
  const ben9 = ['Ju', 'Ve', 'Me'].filter((b) => P[b].house === 9 && !MAL.some((m) => same(b, m)));
  if (ben9.length) mit(0.5, `Benefic ${ben9.map(nm).join(', ')} in the 9th house`, `नवम भाव में शुभ ग्रह ${ben9.map(nh).join(', ')}`);

  const raw = factors.reduce((a, f) => a + f.weight, 0);
  const relief = mitigations.reduce((a, m) => a + m.weight, 0);
  const score = Math.max(0, Math.round((raw - Math.min(relief, raw * 0.6)) * 10) / 10);
  const level = score >= 5 ? 'Strong' : score >= 2.5 ? 'Moderate' : score >= 1 ? 'Mild' : 'None';
  const levelHi = { Strong: 'प्रबल', Moderate: 'मध्यम', Mild: 'हल्का', None: 'नहीं' }[level];
  const involved = [...new Set(factors.flatMap((f) => f.planets))];

  // related ancestral indicators (not scored)
  const related = [];
  if (same('Mo', 'Ra') || same('Mo', 'Ke')) related.push({ en: 'Moon with Rahu/Ketu — Matru (mother\'s side) indicator', hi: 'चंद्र के साथ राहु/केतु — मातृ पक्ष का संकेत' });
  const lk = k.lalkitab?.rins?.find((r) => r.key === 'pitri');
  if (lk?.present) related.push({ en: `Lal Kitab Pitri Rin: ${lk.by.join(', ')}`, hi: `लाल किताब पितृ ऋण: ${lk.by.join(', ')}` });
  if (P[L5].house && [6, 8, 12].includes(P[L5].house) && same(L5, 'Ra')) related.push({ en: `5th lord ${nm(L5)} with Rahu in a dusthana — progeny-related karmic indicator`, hi: `पंचमेश ${nh(L5)} राहु के साथ दुःस्थान में — संतान संबंधी कर्म संकेत` });

  // dasha windows when the involved planets run
  const now = k.meta.computedAt, horizon = now + 15 * 365.25 * DAY;
  const windows = [];
  for (const md of k.dasha.vimshottari.periods) {
    if (md.e < now || md.s > horizon) continue;
    for (const ad of md.sub || []) {
      if (ad.e < now || ad.s > horizon) continue;
      if (involved.includes(ad.lord) || (involved.includes(md.lord) && ['Ra', 'Ke', 'Su', 'Sa'].includes(ad.lord))) windows.push({ md: md.lord, ad: ad.lord, s: ad.s, e: ad.e });
    }
  }

  return {
    key: 'pitra', present: level !== 'None', level, levelHi, score, severity: Math.min(95, Math.round(score * 14)),
    ninthLord: L9, factors, mitigations, related, involved, windows: windows.slice(0, 8),
    calendar: pitruCalendar(now, k.input.tz, k.input.ayanamsa),
  };
}

// ---------- calendars ----------
const tithiAt = (t) => Math.floor(norm(Astro.MoonPhase(new Date(t))) / 12) % 30 + 1; // 1..30 from Moon–Sun elongation
const localMidnight = (t, tz) => { const d = new Date(t + tz * 3600000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - tz * 3600000; };
// Local civil day whose afternoon (aparahna, ~14:00) falls in the target tithi, searched around an instant.
function tithiDay(instant, target, tz, ayan, hour = 14) {
  const base = localMidnight(instant, tz);
  for (const off of [-1, 0, 1]) { const day = base + off * DAY; if (tithiAt(day + hour * 3600000, ayan) === target) return day; }
  return base;
}

export function pitruCalendar(nowMs, tz = 5.5, ayan = 'lahiri') {
  const year = new Date(nowMs).getUTCFullYear();
  const paksha = (y) => {
    const ingress = sunTimeOfLongitude(150, new Date(Date.UTC(y, 8, 17)), ayan); // Sun enters sidereal Virgo (Kanya)
    const nm0 = moonPhaseSearch(0, ingress, 35); // first new moon after Kanya sankranti = Sarva Pitru (Mahalaya) Amavasya
    const fm = moonPhaseSearch(180, new Date(nm0.getTime() - 18 * DAY), 6); // Bhadrapada Purnima before it
    const end = tithiDay(nm0.getTime(), 30, tz, ayan), start = tithiDay(fm.getTime(), 15, tz, ayan);
    return { start, end, days: Math.round((end - start) / DAY) + 1 };
  };
  let pp = paksha(year);
  if (pp.end < localMidnight(nowMs, tz)) pp = paksha(year + 1);
  const amavasya = [];
  let t = new Date(nowMs - 2 * DAY);
  for (let i = 0; i < 12; i++) {
    const nmT = moonPhaseSearch(0, t, 35); if (!nmT) break;
    const day = tithiDay(nmT.getTime(), 30, tz, ayan);
    const wd = new Date(day + tz * 3600000 + 12 * 3600000).getUTCDay();
    amavasya.push({ day, weekday: VARAS[wd].en, weekdayHi: VARAS[wd].hi, special: wd === 1 ? 'Somvati' : wd === 6 ? 'Shani' : '' });
    t = new Date(nmT.getTime() + 2 * DAY);
  }
  return { pitruPaksha: pp, amavasya: amavasya.filter((a) => a.day >= localMidnight(nowMs, tz)).slice(0, 12) };
}


// ---------- lunar months (amanta) with Adhik Maas ----------
export const MASA = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
export const MASA_HI = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
// Amanta month = named from the sidereal sign the Sun occupies at the opening new moon (Meena → Chaitra);
// a month with no solar ingress (same Sun sign at both new moons) is Adhik and shares the next month's name.
function lunarMonths(startMs, endMs, ayan) {
  const nms = [];
  let t = new Date(startMs - 35 * DAY);
  while (t.getTime() < endMs + 35 * DAY) { const nm = moonPhaseSearch(0, t, 40); if (!nm) break; nms.push(nm.getTime()); t = new Date(nm.getTime() + 2 * DAY); }
  const sign = nms.map((x) => Math.floor(siderealLon('Su', new Date(x), ayan) / 30));
  const months = [];
  for (let i = 0; i < nms.length - 1; i++) months.push({ s: nms[i], e: nms[i + 1], m: (sign[i] + 1) % 12, adhik: sign[i] === sign[i + 1] });
  return (ms) => months.find((x) => ms >= x.s && ms < x.e) || null;
}
const EKADASHI = [ // [Shukla, Krishna] per amanta month
  [['Kamada', 'कामदा'], ['Varuthini', 'वरूथिनी']], [['Mohini', 'मोहिनी'], ['Apara', 'अपरा']], [['Nirjala', 'निर्जला'], ['Yogini', 'योगिनी']],
  [['Devshayani', 'देवशयनी'], ['Kamika', 'कामिका']], [['Shravana Putrada', 'श्रावण पुत्रदा'], ['Aja', 'अजा']], [['Parivartini', 'परिवर्तिनी'], ['Indira', 'इंदिरा']],
  [['Papankusha', 'पापांकुशा'], ['Rama', 'रमा']], [['Devutthana (Prabodhini)', 'देवउठनी (प्रबोधिनी)'], ['Utpanna', 'उत्पन्ना']], [['Mokshada (Gita Jayanti)', 'मोक्षदा (गीता जयंती)'], ['Saphala', 'सफला']],
  [['Pausha Putrada', 'पौष पुत्रदा'], ['Shattila', 'षटतिला']], [['Jaya', 'जया'], ['Vijaya', 'विजया']], [['Amalaki', 'आमलकी'], ['Papmochani', 'पापमोचनी']],
];
const EK_ADHIK = [['Padmini', 'पद्मिनी'], ['Parama', 'परमा']];
// month index (amanta), tithi 1..30, observance hour (local)
const FESTIVALS = [
  ['vasant', 10, 5, 10, 'Vasant Panchami', 'वसंत पंचमी', 'Saraswati puja', 'सरस्वती पूजा'],
  ['mahashivratri', 10, 29, 23.9, 'Maha Shivratri', 'महाशिवरात्रि', 'Night-long worship of Shiva', 'रात्रि भर शिव आराधना'],
  ['holi', 11, 16, 6.5, 'Holi (Rangwali Holi)', 'होली (धुलंडी)', 'Festival of colours', 'रंगों का त्योहार'],
  ['navratri_c', 0, 1, 6.5, 'Chaitra Navratri begins · Hindu New Year (Gudi Padwa / Ugadi)', 'चैत्र नवरात्रि आरंभ · हिंदू नववर्ष (गुड़ी पड़वा / उगादि)', 'Ghatasthapana; 9 nights of Devi', 'घटस्थापना; देवी की 9 रातें'],
  ['ramnavami', 0, 9, 12, 'Ram Navami', 'राम नवमी', 'Birth of Shri Ram at midday', 'मध्याह्न में श्रीराम जन्म'],
  ['hanuman', 0, 15, 6.5, 'Hanuman Jayanti', 'हनुमान जयंती', 'Chaitra Purnima', 'चैत्र पूर्णिमा'],
  ['akshaya', 1, 3, 9, 'Akshaya Tritiya', 'अक्षय तृतीया', 'Auspicious for new beginnings and gold', 'नई शुरुआत और स्वर्ण के लिए शुभ'],
  ['buddha', 1, 15, 12, 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Vaishakha Purnima', 'वैशाख पूर्णिमा'],
  ['guru', 3, 15, 12, 'Guru Purnima', 'गुरु पूर्णिमा', 'Honour your teachers', 'गुरुजनों का सम्मान'],
  ['nagpanchami', 4, 5, 10, 'Nag Panchami', 'नाग पंचमी', 'Worship of serpent deities', 'नाग देवता की पूजा'],
  ['rakhi', 4, 15, 6.5, 'Raksha Bandhan', 'रक्षा बंधन', 'Shravana Purnima', 'श्रावण पूर्णिमा'],
  ['janmashtami', 4, 23, 23.9, 'Krishna Janmashtami', 'कृष्ण जन्माष्टमी', 'Midnight birth of Shri Krishna', 'मध्यरात्रि श्रीकृष्ण जन्म'],
  ['ganesh', 5, 4, 12, 'Ganesh Chaturthi', 'गणेश चतुर्थी', 'Ganesha sthapana at midday', 'मध्याह्न में गणेश स्थापना'],
  ['anant', 5, 14, 9, 'Anant Chaturdashi', 'अनंत चतुर्दशी', 'Ganesh visarjan', 'गणेश विसर्जन'],
  ['navratri_s', 6, 1, 6.5, 'Sharad Navratri begins', 'शारदीय नवरात्रि आरंभ', 'Ghatasthapana; 9 nights of Durga', 'घटस्थापना; दुर्गा की 9 रातें'],
  ['mahaashtami', 6, 8, 9, 'Durga Ashtami (Maha Ashtami)', 'दुर्गा अष्टमी (महाष्टमी)', 'Kanya puja', 'कन्या पूजन'],
  ['navami', 6, 9, 9, 'Maha Navami', 'महा नवमी', 'Last day of Navratri', 'नवरात्रि का अंतिम दिन'],
  ['dussehra', 6, 10, 14, 'Dussehra (Vijayadashami)', 'दशहरा (विजयादशमी)', 'Victory of good over evil', 'बुराई पर अच्छाई की विजय'],
  ['sharadpurnima', 6, 15, 21, 'Sharad Purnima', 'शरद पूर्णिमा', 'Moonlit kheer', 'चाँदनी में खीर'],
  ['karwa', 6, 19, 20.5, 'Karwa Chauth', 'करवा चौथ', 'Fast till moonrise', 'चंद्रोदय तक व्रत'],
  ['dhanteras', 6, 28, 18.5, 'Dhanteras', 'धनतेरस', 'Diwali begins — buy metal, Dhanvantari puja', 'दिवाली आरंभ — धातु खरीद, धन्वंतरि पूजा'],
  ['narak', 6, 29, 5.5, 'Narak Chaturdashi (Choti Diwali)', 'नरक चतुर्दशी (छोटी दिवाली)', 'Abhyanga snan before dawn', 'भोर से पहले अभ्यंग स्नान'],
  ['diwali', 6, 30, 18.5, 'Diwali — Lakshmi Puja', 'दीपावली — लक्ष्मी पूजन', 'Festival of lights; puja at Pradosh', 'दीपों का पर्व; प्रदोष काल में पूजा'],
  ['govardhan', 7, 1, 7, 'Govardhan Puja', 'गोवर्धन पूजा', 'Annakut', 'अन्नकूट'],
  ['bhaidooj', 7, 2, 13, 'Bhai Dooj', 'भाई दूज', 'Sisters pray for brothers', 'बहनें भाइयों के लिए प्रार्थना करती हैं'],
  ['chhath', 7, 6, 17, 'Chhath Puja', 'छठ पूजा', 'Evening arghya to the setting Sun', 'डूबते सूर्य को संध्या अर्घ्य'],
  ['kartikpurnima', 7, 15, 18, 'Kartik Purnima (Dev Deepawali)', 'कार्तिक पूर्णिमा (देव दीपावली)', 'Holy dip and lamps', 'पवित्र स्नान और दीपदान'],
];

export function festivalCalendar(nowMs, days = 365, tz = 5.5, ayan = 'lahiri') {
  const start = localMidnight(nowMs, tz), end = start + days * DAY;
  const monthAt = lunarMonths(start, end, ayan);
  const noon = [];
  for (let i = 0; i < days; i++) noon.push(tithiAt(start + i * DAY + 12 * 3600000));
  const seen = new Set(), out = [];
  for (const [key, m, th, hour0, en, hi, note, noteHi] of FESTIVALS) {
    // primary observance hour, then midday as a fallback so a skipped (kshaya) tithi never drops a festival
    for (const hour of hour0 === 12 ? [12] : [hour0, 12]) for (let i = 0; i < days; i++) {
      const dt = ((noon[i] - th + 30) % 30); if (dt > 1 && dt < 29) continue; // only days near the tithi
      const day = start + i * DAY, at = day + hour * 3600000;
      if (tithiAt(at) !== th) continue;
      const mo = monthAt(at); if (!mo || mo.adhik || mo.m !== m) continue;
      const id = `${key}:${mo.s}`; if (seen.has(id)) continue; seen.add(id);
      out.push({ day, key, en, hi, note, noteHi, festival: true, masa: MASA[m], masaHi: MASA_HI[m] });
      if (key === 'holi') out.push({ day: day - DAY, key: 'holika', en: 'Holika Dahan', hi: 'होलिका दहन', note: 'Bonfire on the evening of Phalguna Purnima', noteHi: 'फाल्गुन पूर्णिमा की संध्या होलिका दहन', festival: true, masa: MASA[11], masaHi: MASA_HI[11] });
    }
  }
  // solar festivals
  for (let i = 0; i < days; i++) {
    const day = start + i * DAY;
    const s0 = Math.floor(siderealLon('Su', new Date(day), ayan) / 30), s1 = Math.floor(siderealLon('Su', new Date(day + DAY), ayan) / 30);
    if (s0 !== s1 && s1 === 9) {
      out.push({ day, key: 'makar', en: 'Makar Sankranti · Pongal', hi: 'मकर संक्रांति · पोंगल', note: 'Sun enters Capricorn — til-gud, kite flying', noteHi: 'सूर्य मकर में — तिल-गुड़, पतंग', festival: true });
      out.push({ day: day - DAY, key: 'lohri', en: 'Lohri', hi: 'लोहड़ी', note: 'Bonfire festival of Punjab', noteHi: 'पंजाब का अलाव पर्व', festival: true });
    }
  }
  const wd = (d) => new Date(d + tz * 3600000 + 12 * 3600000).getUTCDay();
  return out.filter((x) => x.day >= start && x.day < end).sort((a, b) => a.day - b.day).map((x) => ({ ...x, weekday: VARAS[wd(x.day)].en, weekdayHi: VARAS[wd(x.day)].hi }));
}

export function ekadashiName(ms, ayan, tithi) {
  const mo = lunarMonths(ms - 20 * DAY, ms + 20 * DAY, ayan)(ms);
  if (!mo) return null;
  const k = tithi === 11 ? 0 : 1;
  const n = mo.adhik ? EK_ADHIK[k] : EKADASHI[mo.m][k];
  return { en: n[0], hi: n[1], masa: MASA[mo.m], masaHi: MASA_HI[mo.m], adhik: mo.adhik };
}

// Hindu vrat & parv calendar (tithi at a traditional observation time each local day)
const EVENTS = [
  { key: 'ekadashi', tithis: [11, 26], hour: 6.5, en: 'Ekadashi', hi: 'एकादशी', note: 'Fast for Vishnu; rice avoided', noteHi: 'विष्णु व्रत; चावल वर्जित' },
  { key: 'purnima', tithis: [15], hour: 18, en: 'Purnima', hi: 'पूर्णिमा', note: 'Satyanarayan katha, charity', noteHi: 'सत्यनारायण कथा, दान' },
  { key: 'amavasya', tithis: [30], hour: 14, en: 'Amavasya', hi: 'अमावस्या', note: 'Pitru tarpan, charity', noteHi: 'पितृ तर्पण, दान' },
  { key: 'pradosh', tithis: [13, 28], hour: 18.5, en: 'Pradosh', hi: 'प्रदोष', note: 'Shiva worship at dusk', noteHi: 'संध्या में शिव पूजा' },
  { key: 'sankashti', tithis: [19], hour: 21, en: 'Sankashti Chaturthi', hi: 'संकष्टी चतुर्थी', note: 'Ganesha fast till moonrise', noteHi: 'चंद्रोदय तक गणेश व्रत' },
  { key: 'vinayaka', tithis: [4], hour: 12, en: 'Vinayaka Chaturthi', hi: 'विनायक चतुर्थी', note: 'Ganesha puja at midday', noteHi: 'मध्याह्न में गणेश पूजा' },
  { key: 'shivratri', tithis: [29], hour: 23.9, en: 'Masik Shivratri', hi: 'मासिक शिवरात्रि', note: 'Night worship of Shiva', noteHi: 'रात्रि शिव पूजा' },
  { key: 'ashtami', tithis: [8], hour: 12, en: 'Masik Durgashtami', hi: 'मासिक दुर्गाष्टमी', note: 'Devi worship', noteHi: 'देवी पूजा' },
];
export function vratCalendar(nowMs, days = 60, tz = 5.5, ayan = 'lahiri') {
  const start = localMidnight(nowMs, tz), out = [];
  const last = {};
  for (let i = 0; i < days; i++) {
    const day = start + i * DAY;
    const wd = new Date(day + tz * 3600000 + 12 * 3600000).getUTCDay();
    for (const ev of EVENTS) {
      const th = tithiAt(day + ev.hour * 3600000);
      if (!ev.tithis.includes(th)) continue;
      if (last[ev.key] === day - DAY) { last[ev.key] = day; continue; } // tithi spans two days: keep the first
      last[ev.key] = day;
      let en = ev.en, hi = ev.hi;
      if (ev.key === 'ekadashi') { const nmE = ekadashiName(day + ev.hour * 3600000, ayan, th); en = nmE ? `${nmE.en} Ekadashi` : `${th === 11 ? 'Shukla' : 'Krishna'} Ekadashi`; hi = nmE ? `${nmE.hi} एकादशी` : `${th === 11 ? 'शुक्ल' : 'कृष्ण'} एकादशी`; }
      if (ev.key === 'pradosh') { const pre = { 1: ['Som', 'सोम'], 2: ['Bhaum', 'भौम'], 6: ['Shani', 'शनि'] }[wd]; if (pre) { en = `${pre[0]} Pradosh`; hi = `${pre[1]} प्रदोष`; } }
      if (ev.key === 'amavasya') { const pre = { 1: ['Somvati', 'सोमवती'], 6: ['Shani', 'शनि'] }[wd]; if (pre) { en = `${pre[0]} Amavasya`; hi = `${pre[1]} अमावस्या`; } }
      if (ev.key === 'sankashti' && wd === 2) { en = 'Angaraki Sankashti Chaturthi'; hi = 'अंगारकी संकष्टी चतुर्थी'; }
      out.push({ day, key: ev.key, en, hi, note: ev.note, noteHi: ev.noteHi, tithi: TITHIS[(th - 1) % 15], tithiHi: TITHIS_HI[(th - 1) % 15], weekday: VARAS[wd].en, weekdayHi: VARAS[wd].hi });
    }
    // Sankranti: Sun changes sidereal sign during this local day
    const s0 = Math.floor(siderealLon('Su', new Date(day), ayan) / 30), s1 = Math.floor(siderealLon('Su', new Date(day + DAY), ayan) / 30);
    if (s0 !== s1) out.push({ day, key: 'sankranti', en: `${SIGNS[s1].en} Sankranti`, hi: `${SIGNS[s1].hi} संक्रांति`, note: s1 === 9 ? 'Makar Sankranti — holy dip, til-gud daan' : 'Sun enters a new sign — snan & daan', noteHi: s1 === 9 ? 'मकर संक्रांति — स्नान, तिल-गुड़ दान' : 'सूर्य का राशि परिवर्तन — स्नान व दान', tithi: '', tithiHi: '', weekday: VARAS[wd].en, weekdayHi: VARAS[wd].hi });
  }
  const fest = festivalCalendar(nowMs, days, tz, ayan).filter((f) => !out.some((v) => v.day === f.day && v.key === 'sankranti' && f.key === 'makar'));
  return [...out, ...fest].sort((a, b) => a.day - b.day);
}

// ---------- Rashifal (Moon-sign horoscope) for all 12 rashis ----------
const MOON_H = [
  ['Moon in your sign: emotions run high — focus on self-care and personal goals.', 'चंद्रमा आपकी राशि में: भावनाएँ प्रबल — स्वयं की देखभाल और निजी लक्ष्यों पर ध्यान दें।'],
  ['Money and family matters take focus; speak gently and avoid impulsive spending.', 'धन और परिवार के विषय प्रमुख; मधुर बोलें, अनावश्यक खर्च से बचें।'],
  ['A good day for courage, short trips, communication and new initiatives.', 'साहस, छोटी यात्राओं, संवाद और नई पहल के लिए अच्छा दिन।'],
  ['Home, mother and comfort matter; avoid stress and get enough rest.', 'घर, माता और सुख-सुविधा पर ध्यान; तनाव से बचें, पर्याप्त विश्राम करें।'],
  ['Creativity, learning and romance are favoured; avoid speculation.', 'रचनात्मकता, पढ़ाई और प्रेम के लिए अनुकूल; सट्टे से बचें।'],
  ['Productive for work, health routines and pending tasks; rivals give way.', 'काम, स्वास्थ्य दिनचर्या और लंबित कार्यों के लिए उपयुक्त; विरोधी पीछे हटेंगे।'],
  ['Partnerships and meetings go well; cooperation brings results.', 'साझेदारी और मुलाकातें शुभ; सहयोग से परिणाम मिलेंगे।'],
  ['Chandrashtama — keep a low profile; avoid risks, arguments and big decisions.', 'चंद्राष्टम — सावधानी रखें; जोखिम, विवाद और बड़े निर्णयों से बचें।'],
  ['Luck and guidance support you; good for prayer, travel and learning.', 'भाग्य और मार्गदर्शन साथ; पूजा, यात्रा और अध्ययन के लिए अच्छा।'],
  ['Career and reputation get a boost; take responsibility with confidence.', 'करियर और प्रतिष्ठा में वृद्धि; आत्मविश्वास से ज़िम्मेदारी लें।'],
  ['Gains, good news and help from friends — a favourable day for goals.', 'लाभ, शुभ समाचार और मित्रों से सहयोग — लक्ष्यों के लिए अनुकूल दिन।'],
  ['Expenses and fatigue possible; rest, spiritual practice and planning help.', 'खर्च और थकान संभव; विश्राम, साधना और योजना लाभकारी।'],
];
const JU_H = [
  ['Jupiter in your sign — a year of change; keep expenses and health in check.', 'गुरु आपकी राशि में — परिवर्तन का वर्ष; खर्च और स्वास्थ्य पर नियंत्रण रखें।'],
  ['Jupiter in the 2nd — rise in income, family happiness and savings.', 'गुरु दूसरे भाव में — आय, परिवार सुख और बचत में वृद्धि।'],
  ['Jupiter in the 3rd — efforts need persistence; avoid hasty changes.', 'गुरु तीसरे भाव में — प्रयासों में धैर्य चाहिए; जल्दबाज़ी में बदलाव न करें।'],
  ['Jupiter in the 4th — domestic worries possible; handle property matters carefully.', 'गुरु चौथे भाव में — घरेलू चिंता संभव; संपत्ति के मामलों में सावधानी।'],
  ['Jupiter in the 5th — excellent for children, studies, creativity and wisdom.', 'गुरु पाँचवें भाव में — संतान, पढ़ाई, रचनात्मकता और बुद्धि के लिए उत्तम।'],
  ['Jupiter in the 6th — watch health and debts; work hard, avoid disputes.', 'गुरु छठे भाव में — स्वास्थ्य और ऋण पर ध्यान; परिश्रम करें, विवाद से बचें।'],
  ['Jupiter in the 7th — favourable for marriage, partnerships and travel.', 'गुरु सातवें भाव में — विवाह, साझेदारी और यात्रा के लिए शुभ।'],
  ['Jupiter in the 8th — unexpected obstacles; be careful with health and money.', 'गुरु आठवें भाव में — अप्रत्याशित बाधाएँ; स्वास्थ्य और धन में सावधानी।'],
  ['Jupiter in the 9th — fortune, blessings, pilgrimage and higher learning.', 'गुरु नौवें भाव में — भाग्य, आशीर्वाद, तीर्थ और उच्च शिक्षा।'],
  ['Jupiter in the 10th — career shifts; work steadily and avoid ego clashes.', 'गुरु दसवें भाव में — करियर में बदलाव; स्थिरता से काम करें, अहंकार के टकराव से बचें।'],
  ['Jupiter in the 11th — gains, fulfilled wishes and supportive friends.', 'गुरु ग्यारहवें भाव में — लाभ, इच्छापूर्ति और सहयोगी मित्र।'],
  ['Jupiter in the 12th — spending on good causes; travel and spirituality.', 'गुरु बारहवें भाव में — शुभ कार्यों पर खर्च; यात्रा और आध्यात्मिकता।'],
];
const SA_H = [
  ['Sade Sati peak — heavy responsibilities; stay disciplined and patient.', 'साढ़ेसाती का चरम — भारी ज़िम्मेदारियाँ; अनुशासन और धैर्य रखें।'],
  ['Sade Sati final phase — handle finances and family with care.', 'साढ़ेसाती का अंतिम चरण — धन और परिवार को सँभालकर चलें।'],
  ['Saturn in the 3rd — a strong period; hard work brings success.', 'शनि तीसरे भाव में — मज़बूत समय; मेहनत से सफलता।'],
  ['Saturn Dhaiya (4th) — domestic and property stress; keep peace at home.', 'शनि ढैया (चौथा) — घर और संपत्ति का तनाव; घर की शांति बनाए रखें।'],
  ['Saturn in the 5th — worries over children or studies; invest thoughtfully.', 'शनि पाँचवें भाव में — संतान या पढ़ाई की चिंता; निवेश सोच-समझकर।'],
  ['Saturn in the 6th — victory over rivals; good health with routine.', 'शनि छठे भाव में — शत्रुओं पर विजय; नियमित दिनचर्या से अच्छा स्वास्थ्य।'],
  ['Saturn in the 7th — partnerships and marriage need patience.', 'शनि सातवें भाव में — साझेदारी और दांपत्य में धैर्य चाहिए।'],
  ['Saturn Dhaiya (8th) — avoid risks; take care of health and long journeys.', 'शनि ढैया (आठवाँ) — जोखिम से बचें; स्वास्थ्य और लंबी यात्रा में सावधानी।'],
  ['Saturn in the 9th — slower luck; respect elders and stay on the right path.', 'शनि नौवें भाव में — भाग्य धीमा; बड़ों का सम्मान करें, सही मार्ग पर रहें।'],
  ['Saturn in the 10th — heavy workload; steady effort builds status.', 'शनि दसवें भाव में — काम का बोझ; निरंतर प्रयास से प्रतिष्ठा।'],
  ['Saturn in the 11th — excellent for gains and long-term goals.', 'शनि ग्यारहवें भाव में — लाभ और दीर्घकालीन लक्ष्यों के लिए उत्तम।'],
  ['Sade Sati begins (12th) — watch expenses and sleep; plan your finances.', 'साढ़ेसाती आरंभ (बारहवाँ) — खर्च और नींद का ध्यान; धन की योजना बनाएँ।'],
];
const LUCK = { Su: ['Orange', 'नारंगी', 1], Mo: ['White', 'सफ़ेद', 2], Ma: ['Red', 'लाल', 9], Me: ['Green', 'हरा', 5], Ju: ['Yellow', 'पीला', 3], Ve: ['Pink', 'गुलाबी', 6], Sa: ['Blue', 'नीला', 8] };

export function rashifal(nowMs, ayan = 'lahiri') {
  const t = new Date(nowMs);
  const mo = siderealLon('Mo', t, ayan), ju = siderealLon('Ju', t, ayan), sa = siderealLon('Sa', t, ayan), ra = siderealLon('Ra', t, ayan);
  const ms = Math.floor(mo / 30), js = Math.floor(ju / 30), ss = Math.floor(sa / 30), rs = Math.floor(ra / 30);
  const wdLord = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'][t.getUTCDay()];
  return SIGNS.map((s, i) => {
    const h = (x) => ((x - i + 12) % 12) + 1;
    const mh = h(ms), jh = h(js), sh = h(ss), rh = h(rs);
    const mScore = [1, 3, 6, 7, 10, 11].includes(mh) ? 1 : [4, 8, 12].includes(mh) ? -1 : 0;
    const jScore = [2, 5, 7, 9, 11].includes(jh) ? 1 : [4, 8, 12].includes(jh) ? -0.5 : 0;
    const sScore = [3, 6, 11].includes(sh) ? 1 : [12, 1, 2, 4, 8].includes(sh) ? -1 : 0;
    const rScore = [3, 6, 11].includes(rh) ? 0.5 : 0;
    const day = Math.round(Math.max(1, Math.min(5, 3 + mScore * 1.4 + jScore * 0.4 + sScore * 0.3)));
    const period = Math.round(Math.max(1, Math.min(5, 3 + jScore * 1.2 + sScore * 1.2 + rScore)));
    const luck = LUCK[[s.lord, wdLord][(nowMs / DAY | 0) % 2]] || LUCK[s.lord];
    return {
      sign: i, en: s.en, hi: s.hi, glyph: s.glyph, lord: s.lord,
      moonHouse: mh, jupiterHouse: jh, saturnHouse: sh, rahuHouse: rh,
      day, period, sadeSati: [12, 1, 2].includes(sh), dhaiya: [4, 8].includes(sh), chandrashtama: mh === 8,
      today: { en: MOON_H[mh - 1][0], hi: MOON_H[mh - 1][1] },
      jupiter: { en: JU_H[jh - 1][0], hi: JU_H[jh - 1][1] },
      saturn: { en: SA_H[sh - 1][0], hi: SA_H[sh - 1][1] },
      lucky: { color: luck[0], colorHi: luck[1], number: luck[2] },
    };
  });
}

export { NAKSHATRAS, NAK_LEN };
