// UI dictionary: exact-text translations used when the Hindi toggle is on
import { constants as K } from './engine.js';

const D = {
  // navigation & actions
  'Janam Kundali': 'जन्म कुंडली', 'Kundali Milan': 'कुंडली मिलान', 'API': 'API', 'North Indian': 'उत्तर भारतीय', 'South Indian': 'दक्षिण भारतीय',
  'Generate Kundali': 'कुंडली बनाएँ', 'Prashna (now)': 'प्रश्न कुंडली (अभी)', 'Guna Milan (36) + 10 Porutham': 'गुण मिलान (36) + 10 पोरुत्तम', 'KP · Lal Kitab · Jaimini': 'केपी · लाल किताब · जैमिनी', 'Try a sample': 'नमूना देखें', 'Match Kundalis': 'कुंडली मिलाएँ', '✎ Edit': '✎ बदलें', '🔗 Share': '🔗 साझा करें', '⤓ JSON': '⤓ JSON', '⎙ Print / PDF': '⎙ प्रिंट / PDF',
  'Full dosha analysis →': 'पूरा दोष विश्लेषण →', 'All periods →': 'सभी दशाएँ →', 'All yogas →': 'सभी योग →', 'Full Varshphal & monthly forecast →': 'पूरा वर्षफल व मासिक फल →', 'Marriage & spouse details →': 'विवाह व जीवनसाथी विवरण →', 'Full life report →': 'पूरी जीवन रिपोर्ट →', 'What to do in this dasha →': 'इस दशा में क्या करें →',
  'Recent:': 'हाल की:', 'Advanced: coordinates, timezone, ayanamsa': 'उन्नत: अक्षांश-देशांतर, समय क्षेत्र, अयनांश',
  'Latitude': 'अक्षांश', 'Longitude': 'देशांतर', 'UTC offset (h)': 'UTC अंतर (घंटे)', 'Timezone': 'समय क्षेत्र', 'Ayanamsa': 'अयनांश', 'Rahu/Ketu': 'राहु/केतु', 'Mean Node': 'मध्यम राहु', 'True Node': 'स्पष्ट राहु', 'Male': 'पुरुष', 'Female': 'स्त्री', 'Other': 'अन्य',
  // hero / static
  'ॐ · Vedic Jyotish · Parashari': 'ॐ · वैदिक ज्योतिष · पाराशरी', 'Your complete': 'आपकी संपूर्ण', ', computed with astronomical precision.': ', खगोलीय सटीकता से गणना की गई।',
  'Sidereal (Lahiri) positions from a modern ephemeris, 16 divisional charts, Panchang, Vimshottari & Yogini dasha, Mangal · Kaal Sarp · Sade Sati · Pitra dosha, 30+ yogas, Ashtakavarga, Shadbala, Jaimini karakas, Gochar and traditional remedies.': 'आधुनिक एफ़ेमेरिस से निरयण (लाहिरी) ग्रह स्पष्ट, 16 वर्ग कुंडलियाँ, पंचांग, विंशोत्तरी व योगिनी दशा, मंगल · काल सर्प · साढ़े साती · पितृ दोष, 30+ योग, अष्टकवर्ग, षड्बल, जैमिनी कारक, गोचर और पारंपरिक उपाय।',
  'North & South Indian charts': 'उत्तर व दक्षिण भारतीय कुंडली', 'D1 → D60 Shodashavarga': 'D1 → D60 षोडशवर्ग', 'Dosha with cancellations': 'दोष व उनका भंग', 'Dasha up to Pratyantar': 'प्रत्यंतर तक दशा', 'Varshphal & monthly forecast': 'वर्षफल व मासिक फल', 'Marriage, career & life report': 'विवाह, करियर व जीवन रिपोर्ट', 'Guna Milan (36)': 'गुण मिलान (36)', 'Private: runs in your browser': 'निजी: आपके ब्राउज़र में चलता है',
  // tabs
  'Overview': 'सारांश', 'Is Saal · Varshphal': 'इस साल · वर्षफल', 'Life Report': 'जीवन रिपोर्ट', 'Charts': 'कुंडलियाँ', 'Planets & Houses': 'ग्रह व भाव', 'Panchang': 'पंचांग', 'Dasha': 'दशा', 'Doshas': 'दोष', 'Yogas': 'योग', 'Ashtakavarga': 'अष्टकवर्ग', 'Strength': 'बल', 'Jaimini': 'जैमिनी', 'Gochar': 'गोचर', 'Remedies': 'उपाय', 'Predictions': 'फलादेश', 'KP System': 'केपी पद्धति', 'Advanced': 'विशेष गणना', 'Lal Kitab': 'लाल किताब',
  // chips & headings
  'Lagna': 'लग्न', 'Rashi': 'राशि', 'Nakshatra': 'नक्षत्र', 'Rashi (Moon)': 'राशि (चंद्र)', 'Sun sign': 'सूर्य राशि', 'Tithi': 'तिथि', 'Yoga · Karana': 'योग · करण', 'Vara': 'वार', 'Name letters': 'नाम अक्षर', 'Gana · Nadi · Yoni': 'गण · नाड़ी · योनि',
  'Sunrise': 'सूर्योदय', 'Sunset': 'सूर्यास्त', 'Moonrise': 'चंद्रोदय', 'Moonset': 'चंद्रास्त', 'Moon illumination': 'चंद्र प्रकाश', 'Sun sign · Moon sign': 'सूर्य राशि · चंद्र राशि', 'Rahu Kaal': 'राहु काल', 'Yamaganda': 'यमगंड', 'Gulika Kaal': 'गुलिक काल', 'Abhijit': 'अभिजित',
  'Masa (Amanta)': 'मास (अमांत)', 'Masa (Purnimanta)': 'मास (पूर्णिमांत)', 'Paksha': 'पक्ष', 'Vikram Samvat': 'विक्रम संवत', 'Shaka Samvat': 'शक संवत', 'Kali Yuga': 'कलियुग', 'Ritu': 'ऋतु', 'Ayana': 'अयन',
  'Lagna lord': 'लग्नेश', 'Rashi lord': 'राशि स्वामी', 'Nakshatra – Pada': 'नक्षत्र – चरण', 'Nakshatra lord': 'नक्षत्र स्वामी', 'Varna': 'वर्ण', 'Vashya': 'वश्य', 'Yoni': 'योनि', 'Gana': 'गण', 'Nadi': 'नाड़ी', 'Tatva': 'तत्त्व', 'Paya': 'पाया', 'Name alphabet': 'नामाक्षर', 'Nakshatra deity': 'नक्षत्र देवता', 'Nakshatra symbol': 'नक्षत्र प्रतीक', 'Nakshatra nature': 'नक्षत्र स्वभाव', 'Yoga': 'योग', 'Karana': 'करण',
  'Varsha Pravesh': 'वर्ष प्रवेश', 'Varsha Lagna': 'वर्ष लग्न', 'Muntha': 'मुंथा', 'Varsheshwar': 'वर्षेश', 'Rudraksha': 'रुद्राक्ष', 'Ishta Devata': 'इष्ट देवता', 'Lucky days': 'शुभ दिन', 'Lucky colours': 'शुभ रंग', 'Lucky numbers': 'शुभ अंक', 'Planet': 'ग्रह', 'Substitute': 'उपरत्न', 'Metal · Finger': 'धातु · उँगली', 'Day · Weight': 'दिन · वज़न',
  'Nature': 'स्वभाव', 'Appearance hint': 'रूप संकेत', 'Likely professions': 'संभावित पेशा', 'Direction (traditional)': 'दिशा (पारंपरिक)', 'How you may meet': 'कैसे मिल सकते हैं', 'Love vs arranged': 'प्रेम या व्यवस्थित विवाह',
  // table headers
  'Graha': 'ग्रह', 'Degree': 'अंश', 'Nakshatra · Pada': 'नक्षत्र · चरण', 'Star L.': 'नक्षत्रेश', 'Sub L.': 'उप-स्वामी', 'House': 'भाव', 'Bhava': 'भाव (चलित)', 'Dignity': 'स्थिति', 'Speed/day': 'गति/दिन', 'Status': 'अवस्था', 'Avastha': 'अवस्था', 'Sign': 'राशि', 'Lord → placed in': 'स्वामी → स्थित', 'Occupants': 'स्थित ग्रह', 'Aspected by': 'दृष्टि', 'Cusp (madhya)': 'भाव मध्य', 'SAV': 'सर्वाष्टक', 'From house': 'भाव से', 'Aspects houses': 'दृष्ट भाव', 'Aspects grahas': 'दृष्ट ग्रह',
  'Antardasha': 'अंतर्दशा', 'Start': 'आरंभ', 'End': 'अंत', 'Pratyantar dashas': 'प्रत्यंतर दशाएँ', 'Yogini': 'योगिनी', 'Years': 'वर्ष', 'From': 'से', 'To': 'तक', 'Sade Sati cycle': 'साढ़े साती चक्र', 'Rising (12th)': 'आरंभ (12वाँ)', 'Peak (1st)': 'चरम (1ला)', 'Setting (2nd)': 'उतार (2रा)', 'Varga': 'वर्ग', 'Karaka': 'कारक', 'Degree in sign': 'राशि में अंश', 'Signifies': 'कारकत्व', 'From Moon': 'चंद्र से', 'From Lagna': 'लग्न से', 'Effect': 'प्रभाव', 'Koota': 'कूट', 'Boy': 'वर', 'Girl': 'कन्या', 'Score': 'अंक', 'Area': 'क्षेत्र', 'Period': 'अवधि', 'Mahadasha': 'महादशा', 'Age': 'आयु', 'What it brings': 'क्या देती है', 'Sthana': 'स्थान', 'Dig': 'दिक्', 'Kala': 'काल', 'Cheshta': 'चेष्टा', 'Naisargika': 'नैसर्गिक', 'Drik': 'दृक्', 'Total': 'कुल', 'Rupas': 'रूप', 'Required': 'आवश्यक', 'Ratio': 'अनुपात', 'Rank': 'क्रम', 'Baladi (age)': 'बालादि', 'Result capacity': 'फल क्षमता', 'Jagradadi': 'जाग्रदादि', 'D60 Shashtiamsha': 'D60 षष्ट्यंश', 'Phal': 'फल', 'Guide': 'मार्गदर्शन', 'Points': 'बिंदु',
  // statuses / ratings
  'Excellent': 'उत्तम', 'Good': 'शुभ', 'Mixed': 'मिश्रित', 'Challenging': 'चुनौतीपूर्ण', 'Average': 'सामान्य', 'Needs care': 'ध्यान दें', 'Strong': 'प्रबल', 'Medium': 'मध्यम', 'Weak': 'निर्बल', 'Moderate': 'मध्यम', 'Possible': 'संभव', 'running': 'चालू', 'running now': 'अभी चालू', 'now': 'अभी', 'past': 'बीता', 'balance at birth': 'जन्म शेष', 'Favourable': 'अनुकूल', 'Tough': 'कठिन', 'Combust': 'अस्त', 'Vargottama': 'वर्गोत्तम', 'Not present': 'नहीं है', 'Not running now': 'अभी नहीं', 'benefic': 'शुभ', 'malefic': 'अशुभ', 'High': 'उच्च', 'Low': 'निम्न', 'None': 'कोई नहीं', 'Cancelled': 'भंग', 'No': 'नहीं', 'High chance': 'प्रबल संभावना', 'Not running': 'नहीं चल रही', 'this month': 'यह माह', 'Present': 'उपस्थित', 'Applicable': 'लागू', 'Secondary': 'गौण',
  'Exalted': 'उच्च', 'Own Sign': 'स्वराशि', 'Debilitated': 'नीच', 'Moolatrikona': 'मूलत्रिकोण', "Great Friend's sign": 'अधिमित्र राशि', "Friend's sign": 'मित्र राशि', "Neutral's sign": 'सम राशि', "Enemy's sign": 'शत्रु राशि', "Great Enemy's sign": 'अधिशत्रु राशि',
  'Mangal': 'मंगल', 'Kaal Sarp': 'काल सर्प', 'Sade Sati': 'साढ़े साती', 'Pitra': 'पितृ', 'Grahan': 'ग्रहण', 'Guru Chandal': 'गुरु चांडाल', 'Shrapit': 'श्रापित', 'Angarak': 'अंगारक', 'Vish (Visha)': 'विष', 'Gandmool': 'गंडमूल', 'Full': 'पूर्ण', 'Partial (Anshik)': 'आंशिक',
  'Career': 'करियर', 'Wealth': 'धन', 'Marriage': 'विवाह', 'Health': 'स्वास्थ्य', 'Education': 'शिक्षा', 'Children': 'संतान', 'Property': 'संपत्ति', 'Spirituality': 'आध्यात्म',
  'Career & Work': 'करियर व कार्य', 'Money & Finance': 'धन व वित्त', 'Love & Marriage': 'प्रेम व विवाह', 'Family & Home': 'परिवार व घर', 'Education & Travel': 'शिक्षा व यात्रा',
  'Personality & Nature': 'व्यक्तित्व व स्वभाव', 'Marriage & Wife': 'विवाह व पत्नी', 'Marriage & Husband': 'विवाह व पति', 'Marriage & Partner': 'विवाह व जीवनसाथी', 'Career & Profession': 'करियर व व्यवसाय', 'Wealth & Finance': 'धन व वित्त', 'Health & Vitality': 'स्वास्थ्य व ऊर्जा', 'Education & Intellect': 'शिक्षा व बुद्धि', 'Children & Progeny': 'संतान', 'Parents & Siblings': 'माता-पिता व भाई-बहन', 'Foreign Travel & Settlement': 'विदेश यात्रा व निवास', 'Property & Vehicles': 'संपत्ति व वाहन', 'Spirituality & Dharma': 'आध्यात्म व धर्म',
  'Brahmin': 'ब्राह्मण', 'Kshatriya': 'क्षत्रिय', 'Vaishya': 'वैश्य', 'Shudra': 'शूद्र', 'Deva': 'देव', 'Manushya': 'मनुष्य', 'Rakshasa': 'राक्षस', 'Adi': 'आदि', 'Madhya': 'मध्य', 'Antya': 'अंत्य', 'Fire': 'अग्नि', 'Earth': 'पृथ्वी', 'Air': 'वायु', 'Water': 'जल', 'Shukla': 'शुक्ल', 'Krishna': 'कृष्ण', 'Uttarayana': 'उत्तरायण', 'Dakshinayana': 'दक्षिणायन',
  'Movable (Chara)': 'चर', 'Fixed (Sthira)': 'स्थिर', 'Dual (Dwiswabhava)': 'द्विस्वभाव', 'Counted for 7 grahas + Lagna.': '7 ग्रह + लग्न की गणना।', 'indicative': 'संकेतात्मक',
};

const add = (en, hi) => { if (en && hi && !D[en]) D[en] = hi; };
Object.values(K.PLANETS).forEach((p) => add(p.en, p.hi));
K.SIGNS.forEach((s) => { add(s.en, s.hi); add(s.sa, s.hi); });
K.NAKSHATRAS.forEach((n) => add(n.en, n.hi));
K.VARAS.forEach((v) => { add(v.en, v.hi); add(v.sa, v.hi); });
K.TITHIS.forEach((t, i) => add(t, K.TITHIS_HI[i]));
K.YOGAS_27.forEach((y, i) => add(y, K.YOGAS_27_HI[i]));
K.MASAS.forEach((m, i) => add(m, K.MASAS_HI[i]));
Object.entries(K.KARANAS_HI).forEach(([en, hi]) => add(en, hi));
add('Amavasya', 'अमावस्या');
K.HOUSES.forEach((h) => add(h.name, h.hi));
add('Ari', 'अरि');
add('Crafted with care by', 'सप्रेम निर्मित');
// avasthas, taras, karakas and other short technical labels
Object.entries({
  Bala: 'बाल', Kumara: 'कुमार', Yuva: 'युवा', Vriddha: 'वृद्ध', Mrita: 'मृत', Jagrat: 'जाग्रत', Swapna: 'स्वप्न', Sushupti: 'सुषुप्त',
  'Bala (Infant)': 'बाल (शिशु)', 'Kumara (Youth)': 'कुमार (किशोर)', 'Yuva (Adult)': 'युवा (वयस्क)', 'Vriddha (Old)': 'वृद्ध', 'Mrita (Dead)': 'मृत',
  'Jagrat (Awake)': 'जाग्रत (जागृत)', 'Swapna (Dreaming)': 'स्वप्न', 'Sushupti (Asleep)': 'सुषुप्त (निद्रा)',
  'Bala · Swapna': 'बाल · स्वप्न', 'Kumara · Jagrat': 'कुमार · जाग्रत', 'Mrita · Jagrat': 'मृत · जाग्रत', 'Mrita · Swapna': 'मृत · स्वप्न', 'Vriddha · Swapna': 'वृद्ध · स्वप्न', 'Mrita · Sushupti': 'मृत · सुषुप्त', 'Yuva · Swapna': 'युवा · स्वप्न',
  'Deepta (radiant)': 'दीप्त (तेजस्वी)', 'Swastha (healthy)': 'स्वस्थ', 'Mudita (delighted)': 'मुदित (प्रसन्न)', 'Mudita (happy)': 'मुदित (प्रसन्न)', 'Shanta (calm)': 'शांत', 'Shakta (capable)': 'शक्त (समर्थ)',
  'Duhkhita (distressed)': 'दुःखित', 'Vikala (crippled)': 'विकल', 'Khala (wicked)': 'खल', 'Kopa (angry)': 'कोप (क्रुद्ध)', 'Garvita (proud)': 'गर्वित', 'Kshudhita (hungry)': 'क्षुधित',
  'Trushita (thirsty), Mudita (happy)': 'तृषित, मुदित', 'Lajjita (ashamed)': 'लज्जित', 'Kshobhita (agitated)': 'क्षोभित', Deeptadi: 'दीप्तादि', Lajjitadi: 'लज्जितादि', Ishta: 'इष्ट', Kashta: 'कष्ट',
  Gandanta: 'गंडांत', 'Pushkara Navamsha': 'पुष्कर नवांश', 'Pushkara Bhaga': 'पुष्कर भाग', 'Pushkara Navamsha · Pushkara Bhaga': 'पुष्कर नवांश · पुष्कर भाग',
  Fast: 'तेज़', 'Sama (average)': 'सम (सामान्य)', 'Manda (slow)': 'मंद (धीमा)', 'Atichara (very fast)': 'अतिचार (बहुत तेज़)', 'Chara (fast)': 'चर (तेज़)', 'Vakri (retrograde)': 'वक्री', 'Always retrograde (node)': 'सदा वक्री (छाया ग्रह)',
  Janma: 'जन्म', Sampat: 'संपत', Vipat: 'विपत', Kshema: 'क्षेम', Pratyari: 'प्रत्यरि', Sadhaka: 'साधक', Vadha: 'वध', Mitra: 'मित्र', 'P.Mitra': 'परम मित्र', 'Param Mitra': 'परम मित्र',
  Vedha: 'वेध', Kakshya: 'कक्ष्या', 'Blocked by vedha': 'वेध से बाधित', 'Bhrigu Bindu': 'भृगु बिंदु', 'Yogi point': 'योगी बिंदु', 'Avayogi point': 'अवयोगी बिंदु',
  Atmakaraka: 'आत्मकारक', Amatyakaraka: 'अमात्यकारक', Bhratrikaraka: 'भ्रातृकारक', Matrikaraka: 'मातृकारक', Putrakaraka: 'पुत्रकारक', Gnatikaraka: 'ज्ञातिकारक', Darakaraka: 'दाराकारक',
  'Self, soul': 'स्वयं, आत्मा', 'Career, minister': 'करियर, मंत्री', 'Siblings, guru': 'भाई-बहन, गुरु', 'Mother, education': 'माता, शिक्षा', 'Children, intelligence': 'संतान, बुद्धि', 'Rivals, disease': 'प्रतिद्वंद्वी, रोग', 'Spouse, partners': 'जीवनसाथी, साझेदार',
  'Karakamsha:': 'कारकांश:', 'Ishta Devata:': 'इष्ट देवता:', 'Shubha argala (support)': 'शुभ अर्गला (सहायता)', 'Papa argala (pressure)': 'पाप अर्गला (दबाव)',
  'Raja Yoga': 'राजयोग', 'Dhana Yoga': 'धन योग', 'Chandra Yoga': 'चंद्र योग', 'Surya Yoga': 'सूर्य योग', 'Vipareeta Raja Yoga': 'विपरीत राजयोग', Parivartana: 'परिवर्तन', 'Anapha Yoga': 'अनफा योग', 'Sunapha Yoga': 'सुनफा योग', 'Vesi Yoga': 'वेशि योग', 'Vasi Yoga': 'वासि योग', 'Pasha Yoga': 'पाश योग', Sankhya: 'संख्या',
  'Day lord': 'वार स्वामी', 'Lagna sign lord': 'लग्न राशि स्वामी', 'Lagna star lord': 'लग्न नक्षत्र स्वामी', 'Lagna sub lord': 'लग्न उप-स्वामी', 'Moon sign lord': 'चंद्र राशि स्वामी', 'Moon star lord': 'चंद्र नक्षत्र स्वामी', 'Moon sub lord': 'चंद्र उप-स्वामी',
  Cusp: 'भाव संधि', 'Sign L.': 'राशि स्वामी', 'Sub-sub': 'उप-उप', 'A — in star of occupants': 'A — स्थित ग्रहों के नक्षत्र में', 'B — occupants': 'B — स्थित ग्रह', 'C — in star of owner': 'C — स्वामी के नक्षत्र में', 'D — owner': 'D — स्वामी',
  '■ Excellent': '■ उत्कृष्ट', '■ Good': '■ अच्छा', '■ Mixed': '■ मिश्रित', '■ Challenging': '■ चुनौतीपूर्ण', '■ Rising': '■ आरोही', '■ Peak': '■ चरम', '■ Setting': '■ अवरोही', '■ Dhaiya': '■ ढैया',
  'Fire (Agni) 3': 'अग्नि 3', Hora: 'होरा', Drekkana: 'द्रेष्काण', Chaturthamsha: 'चतुर्थांश', Saptamsha: 'सप्तांश', Navamsha: 'नवांश', Dashamsha: 'दशमांश', Dwadashamsha: 'द्वादशांश', Shodashamsha: 'षोडशांश', Vimshamsha: 'विंशांश', Chaturvimshamsha: 'चतुर्विंशांश', Saptavimshamsha: 'सप्तविंशांश', Trimshamsha: 'त्रिंशांश', Khavedamsha: 'खवेदांश', Akshavedamsha: 'अक्षवेदांश', Shashtiamsha: 'षष्ट्यंश',
  'Navamsha (D9)': 'नवांश (D9)', 'Body, overall life': 'शरीर, समग्र जीवन', Own: 'स्वराशि', 'Emerald': 'पन्ना', 'Blue Sapphire': 'नीलम', 'Diamond': 'हीरा', 'Ruby': 'माणिक्य', 'Pearl': 'मोती', 'Red Coral': 'मूँगा', 'Yellow Sapphire': 'पुखराज', 'Hessonite': 'गोमेद', "Cat's Eye": 'लहसुनिया',
  'Please note:': 'कृपया ध्यान दें:', 'Daan:': 'दान:', 'Muntha:': 'मुंथा:', 'Spouse indications': 'जीवनसाथी के संकेत', 'Love-marriage tendency': 'प्रेम-विवाह की प्रवृत्ति', 'Suited fields:': 'उपयुक्त क्षेत्र:',
}).forEach(([en, hi]) => add(en, hi));

export const HI = D;
