// Core Jyotish reference data (Parashari tradition, BPHS based)

export const PLANET_IDS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
export const SEVEN = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

export const PLANETS = {
  Su: { en: 'Sun', hi: 'सूर्य', sa: 'Surya', short: 'Su', shortHi: 'सू', glyph: '☉', color: '#e8590c', nature: 'malefic', gender: 'M', element: 'Fire', karaka: 'Soul, father, authority, government, vitality, self-esteem' },
  Mo: { en: 'Moon', hi: 'चन्द्र', sa: 'Chandra', short: 'Mo', shortHi: 'च', glyph: '☽', color: '#0c8599', nature: 'benefic', gender: 'F', element: 'Water', karaka: 'Mind, mother, emotions, public, liquids, peace' },
  Ma: { en: 'Mars', hi: 'मंगल', sa: 'Mangal', short: 'Ma', shortHi: 'मं', glyph: '♂', color: '#e03131', nature: 'malefic', gender: 'M', element: 'Fire', karaka: 'Courage, siblings, land, energy, surgery, police/army' },
  Me: { en: 'Mercury', hi: 'बुध', sa: 'Budha', short: 'Me', shortHi: 'बु', glyph: '☿', color: '#2f9e44', nature: 'benefic', gender: 'N', element: 'Earth', karaka: 'Intellect, speech, trade, writing, mathematics, friends' },
  Ju: { en: 'Jupiter', hi: 'गुरु', sa: 'Guru', short: 'Ju', shortHi: 'गु', glyph: '♃', color: '#f59f00', nature: 'benefic', gender: 'M', element: 'Ether', karaka: 'Wisdom, children, wealth, dharma, teacher, husband' },
  Ve: { en: 'Venus', hi: 'शुक्र', sa: 'Shukra', short: 'Ve', shortHi: 'शु', glyph: '♀', color: '#d6336c', nature: 'benefic', gender: 'F', element: 'Water', karaka: 'Love, marriage, wife, luxury, arts, vehicles, beauty' },
  Sa: { en: 'Saturn', hi: 'शनि', sa: 'Shani', short: 'Sa', shortHi: 'श', glyph: '♄', color: '#4c6ef5', nature: 'malefic', gender: 'N', element: 'Air', karaka: 'Karma, discipline, longevity, servants, delays, justice' },
  Ra: { en: 'Rahu', hi: 'राहु', sa: 'Rahu', short: 'Ra', shortHi: 'रा', glyph: '☊', color: '#7950f2', nature: 'malefic', gender: 'N', element: 'Air', karaka: 'Obsession, foreign lands, technology, illusion, sudden events' },
  Ke: { en: 'Ketu', hi: 'केतु', sa: 'Ketu', short: 'Ke', shortHi: 'के', glyph: '☋', color: '#868e96', nature: 'malefic', gender: 'N', element: 'Fire', karaka: 'Moksha, detachment, intuition, occult, past-life skills' },
};

export const SIGNS = [
  { en: 'Aries', sa: 'Mesha', hi: 'मेष', glyph: '♈', lord: 'Ma', element: 'Fire', quality: 'Movable', odd: true },
  { en: 'Taurus', sa: 'Vrishabha', hi: 'वृषभ', glyph: '♉', lord: 'Ve', element: 'Earth', quality: 'Fixed', odd: false },
  { en: 'Gemini', sa: 'Mithuna', hi: 'मिथुन', glyph: '♊', lord: 'Me', element: 'Air', quality: 'Dual', odd: true },
  { en: 'Cancer', sa: 'Karka', hi: 'कर्क', glyph: '♋', lord: 'Mo', element: 'Water', quality: 'Movable', odd: false },
  { en: 'Leo', sa: 'Simha', hi: 'सिंह', glyph: '♌', lord: 'Su', element: 'Fire', quality: 'Fixed', odd: true },
  { en: 'Virgo', sa: 'Kanya', hi: 'कन्या', glyph: '♍', lord: 'Me', element: 'Earth', quality: 'Dual', odd: false },
  { en: 'Libra', sa: 'Tula', hi: 'तुला', glyph: '♎', lord: 'Ve', element: 'Air', quality: 'Movable', odd: true },
  { en: 'Scorpio', sa: 'Vrishchika', hi: 'वृश्चिक', glyph: '♏', lord: 'Ma', element: 'Water', quality: 'Fixed', odd: false },
  { en: 'Sagittarius', sa: 'Dhanu', hi: 'धनु', glyph: '♐', lord: 'Ju', element: 'Fire', quality: 'Dual', odd: true },
  { en: 'Capricorn', sa: 'Makara', hi: 'मकर', glyph: '♑', lord: 'Sa', element: 'Earth', quality: 'Movable', odd: false },
  { en: 'Aquarius', sa: 'Kumbha', hi: 'कुम्भ', glyph: '♒', lord: 'Sa', element: 'Air', quality: 'Fixed', odd: true },
  { en: 'Pisces', sa: 'Meena', hi: 'मीन', glyph: '♓', lord: 'Ju', element: 'Water', quality: 'Dual', odd: false },
];

// Vimshottari order begins with Ketu (Ashwini)
export const DASHA_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
export const DASHA_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

const NK = (en, hi, deity, symbol, gana, yoni, yoniSex, nadi, nature, syl) => ({ en, hi, deity, symbol, gana, yoni, yoniSex, nadi, nature, syllables: syl });
export const NAKSHATRAS = [
  NK('Ashwini', 'अश्विनी', 'Ashwini Kumaras', 'Horse head', 'Deva', 'Horse', 'M', 'Adi', 'Kshipra (Swift)', ['Chu', 'Che', 'Cho', 'La']),
  NK('Bharani', 'भरणी', 'Yama', 'Yoni', 'Manushya', 'Elephant', 'M', 'Madhya', 'Ugra (Fierce)', ['Li', 'Lu', 'Le', 'Lo']),
  NK('Krittika', 'कृत्तिका', 'Agni', 'Razor / flame', 'Rakshasa', 'Sheep', 'F', 'Antya', 'Mishra (Mixed)', ['A', 'I', 'U', 'E']),
  NK('Rohini', 'रोहिणी', 'Brahma (Prajapati)', 'Chariot', 'Manushya', 'Serpent', 'M', 'Antya', 'Dhruva (Fixed)', ['O', 'Va', 'Vi', 'Vu']),
  NK('Mrigashira', 'मृगशिरा', 'Soma', 'Deer head', 'Deva', 'Serpent', 'F', 'Madhya', 'Mridu (Soft)', ['Ve', 'Vo', 'Ka', 'Ki']),
  NK('Ardra', 'आर्द्रा', 'Rudra', 'Teardrop', 'Manushya', 'Dog', 'F', 'Adi', 'Tikshna (Sharp)', ['Ku', 'Gha', 'Ng', 'Chha']),
  NK('Punarvasu', 'पुनर्वसु', 'Aditi', 'Bow & quiver', 'Deva', 'Cat', 'F', 'Adi', 'Chara (Movable)', ['Ke', 'Ko', 'Ha', 'Hi']),
  NK('Pushya', 'पुष्य', 'Brihaspati', "Cow's udder", 'Deva', 'Sheep', 'M', 'Madhya', 'Kshipra (Swift)', ['Hu', 'He', 'Ho', 'Da']),
  NK('Ashlesha', 'आश्लेषा', 'Sarpa (Nagas)', 'Coiled serpent', 'Rakshasa', 'Cat', 'M', 'Antya', 'Tikshna (Sharp)', ['Di', 'Du', 'De', 'Do']),
  NK('Magha', 'मघा', 'Pitris', 'Royal throne', 'Rakshasa', 'Rat', 'M', 'Antya', 'Ugra (Fierce)', ['Ma', 'Mi', 'Mu', 'Me']),
  NK('Purva Phalguni', 'पूर्वा फाल्गुनी', 'Bhaga', 'Front legs of bed', 'Manushya', 'Rat', 'F', 'Madhya', 'Ugra (Fierce)', ['Mo', 'Ta', 'Ti', 'Tu']),
  NK('Uttara Phalguni', 'उत्तरा फाल्गुनी', 'Aryaman', 'Back legs of bed', 'Manushya', 'Cow', 'M', 'Adi', 'Dhruva (Fixed)', ['Te', 'To', 'Pa', 'Pi']),
  NK('Hasta', 'हस्त', 'Savitr', 'Hand', 'Deva', 'Buffalo', 'F', 'Adi', 'Kshipra (Swift)', ['Pu', 'Sha', 'Na', 'Tha']),
  NK('Chitra', 'चित्रा', 'Vishwakarma', 'Bright jewel', 'Rakshasa', 'Tiger', 'F', 'Madhya', 'Mridu (Soft)', ['Pe', 'Po', 'Ra', 'Ri']),
  NK('Swati', 'स्वाति', 'Vayu', 'Young sprout', 'Deva', 'Buffalo', 'M', 'Antya', 'Chara (Movable)', ['Ru', 'Re', 'Ro', 'Ta']),
  NK('Vishakha', 'विशाखा', 'Indra-Agni', 'Triumphal arch', 'Rakshasa', 'Tiger', 'M', 'Antya', 'Mishra (Mixed)', ['Ti', 'Tu', 'Te', 'To']),
  NK('Anuradha', 'अनुराधा', 'Mitra', 'Lotus', 'Deva', 'Deer', 'F', 'Madhya', 'Mridu (Soft)', ['Na', 'Ni', 'Nu', 'Ne']),
  NK('Jyeshtha', 'ज्येष्ठा', 'Indra', 'Earring / umbrella', 'Rakshasa', 'Deer', 'M', 'Adi', 'Tikshna (Sharp)', ['No', 'Ya', 'Yi', 'Yu']),
  NK('Mula', 'मूल', 'Nirriti', 'Tied roots', 'Rakshasa', 'Dog', 'M', 'Adi', 'Tikshna (Sharp)', ['Ye', 'Yo', 'Bha', 'Bhi']),
  NK('Purva Ashadha', 'पूर्वाषाढ़ा', 'Apas', 'Winnowing fan', 'Manushya', 'Monkey', 'M', 'Madhya', 'Ugra (Fierce)', ['Bhu', 'Dha', 'Pha', 'Dha']),
  NK('Uttara Ashadha', 'उत्तराषाढ़ा', 'Vishvedevas', 'Elephant tusk', 'Manushya', 'Mongoose', 'M', 'Antya', 'Dhruva (Fixed)', ['Bhe', 'Bho', 'Ja', 'Ji']),
  NK('Shravana', 'श्रवण', 'Vishnu', 'Ear / three footprints', 'Deva', 'Monkey', 'F', 'Antya', 'Chara (Movable)', ['Ju/Khi', 'Je/Khu', 'Jo/Khe', 'Gha/Kho']),
  NK('Dhanishta', 'धनिष्ठा', 'Eight Vasus', 'Drum (mridanga)', 'Rakshasa', 'Lion', 'F', 'Madhya', 'Chara (Movable)', ['Ga', 'Gi', 'Gu', 'Ge']),
  NK('Shatabhisha', 'शतभिषा', 'Varuna', 'Empty circle', 'Rakshasa', 'Horse', 'F', 'Adi', 'Chara (Movable)', ['Go', 'Sa', 'Si', 'Su']),
  NK('Purva Bhadrapada', 'पूर्वा भाद्रपद', 'Aja Ekapada', 'Two-faced man / swords', 'Manushya', 'Lion', 'M', 'Adi', 'Ugra (Fierce)', ['Se', 'So', 'Da', 'Di']),
  NK('Uttara Bhadrapada', 'उत्तरा भाद्रपद', 'Ahir Budhnya', 'Twins / back of funeral cot', 'Manushya', 'Cow', 'F', 'Madhya', 'Dhruva (Fixed)', ['Du', 'Tha', 'Jha', 'Na']),
  NK('Revati', 'रेवती', 'Pushan', 'Fish / drum', 'Deva', 'Elephant', 'F', 'Antya', 'Mridu (Soft)', ['De', 'Do', 'Cha', 'Chi']),
];
NAKSHATRAS.forEach((n, i) => { n.lord = DASHA_ORDER[i % 9]; n.index = i; });

export const NAK_LEN = 360 / 27;

// Dignity data
export const EXALT = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7 };
export const EXALT_DEG = { Su: 10, Mo: 33, Ma: 298, Me: 165, Ju: 95, Ve: 357, Sa: 200 };
export const DEBIL = { Su: 6, Mo: 7, Ma: 3, Me: 11, Ju: 9, Ve: 5, Sa: 0, Ra: 7, Ke: 1 };
export const OWN = { Su: [4], Mo: [3], Ma: [0, 7], Me: [2, 5], Ju: [8, 11], Ve: [1, 6], Sa: [9, 10], Ra: [10], Ke: [7] };
export const MOOLA = { Su: [4, 0, 20], Mo: [1, 3, 30], Ma: [0, 0, 12], Me: [5, 15, 20], Ju: [8, 0, 10], Ve: [6, 0, 15], Sa: [10, 0, 20] };

// Naisargika (natural) relationships
export const NATURAL = {
  Su: { f: ['Mo', 'Ma', 'Ju'], n: ['Me'], e: ['Ve', 'Sa'] },
  Mo: { f: ['Su', 'Me'], n: ['Ma', 'Ju', 'Ve', 'Sa'], e: [] },
  Ma: { f: ['Su', 'Mo', 'Ju'], n: ['Ve', 'Sa'], e: ['Me'] },
  Me: { f: ['Su', 'Ve'], n: ['Ma', 'Ju', 'Sa'], e: ['Mo'] },
  Ju: { f: ['Su', 'Mo', 'Ma'], n: ['Sa'], e: ['Me', 'Ve'] },
  Ve: { f: ['Me', 'Sa'], n: ['Ma', 'Ju'], e: ['Su', 'Mo'] },
  Sa: { f: ['Me', 'Ve'], n: ['Ju'], e: ['Su', 'Mo', 'Ma'] },
  Ra: { f: ['Me', 'Ve', 'Sa'], n: ['Ju'], e: ['Su', 'Mo', 'Ma'] },
  Ke: { f: ['Ma', 'Ve', 'Sa'], n: ['Me', 'Ju'], e: ['Su', 'Mo'] },
};

export const COMBUST_ORB = { Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15 };
export const COMBUST_ORB_RETRO = { Me: 12, Ve: 8 };

// Special graha drishti (in houses counted from the planet, 7th is universal)
export const ASPECTS = { Su: [7], Mo: [7], Ma: [4, 7, 8], Me: [7], Ju: [5, 7, 9], Ve: [7], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9] };

export const HOUSES = [
  { n: 1, name: 'Tanu', hi: 'तनु', theme: 'Self, body, personality, health, appearance', karaka: ['Su'] },
  { n: 2, name: 'Dhana', hi: 'धन', theme: 'Wealth, family, speech, food, early education', karaka: ['Ju'] },
  { n: 3, name: 'Sahaja', hi: 'सहज', theme: 'Courage, younger siblings, communication, short travels, skills', karaka: ['Ma'] },
  { n: 4, name: 'Sukha', hi: 'सुख', theme: 'Mother, home, property, vehicles, inner peace', karaka: ['Mo', 'Me'] },
  { n: 5, name: 'Putra', hi: 'पुत्र', theme: 'Children, intelligence, creativity, romance, past merit', karaka: ['Ju'] },
  { n: 6, name: 'Ari', hi: 'अरि', theme: 'Enemies, disease, debts, competition, service', karaka: ['Ma', 'Sa'] },
  { n: 7, name: 'Kalatra', hi: 'कलत्र', theme: 'Marriage, spouse, partnerships, business, public', karaka: ['Ve'] },
  { n: 8, name: 'Randhra', hi: 'रन्ध्र', theme: 'Longevity, secrets, sudden events, occult, inheritance', karaka: ['Sa'] },
  { n: 9, name: 'Dharma', hi: 'धर्म', theme: 'Fortune, father, guru, dharma, long journeys, higher learning', karaka: ['Ju', 'Su'] },
  { n: 10, name: 'Karma', hi: 'कर्म', theme: 'Career, status, authority, actions, reputation', karaka: ['Su', 'Me', 'Ju', 'Sa'] },
  { n: 11, name: 'Labha', hi: 'लाभ', theme: 'Gains, income, elder siblings, friends, aspirations', karaka: ['Ju'] },
  { n: 12, name: 'Vyaya', hi: 'व्यय', theme: 'Expenses, losses, foreign lands, moksha, sleep, isolation', karaka: ['Sa', 'Ke'] },
];

export const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'];
export const TITHIS_HI = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा'];
export const TITHI_LORDS = ['Agni', 'Brahma', 'Gauri', 'Ganesha', 'Naga', 'Kartikeya', 'Surya', 'Shiva', 'Durga', 'Yama', 'Vishvedevas', 'Vishnu', 'Kamadeva', 'Shiva', 'Chandra'];
export const YOGAS_27 = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
export const YOGAS_27_HI = ['विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'];
export const INAUSPICIOUS_YOGAS = [0, 5, 8, 9, 12, 14, 16, 18, 26];
export const KARANAS_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];
export const KARANAS_HI = { Bava: 'बव', Balava: 'बालव', Kaulava: 'कौलव', Taitila: 'तैतिल', Gara: 'गर', Vanija: 'वणिज', 'Vishti (Bhadra)': 'विष्टि (भद्रा)', Shakuni: 'शकुनि', Chatushpada: 'चतुष्पद', Naga: 'नाग', Kimstughna: 'किंस्तुघ्न' };
export const VARAS = [
  { en: 'Sunday', sa: 'Ravivara', hi: 'रविवार', lord: 'Su' },
  { en: 'Monday', sa: 'Somavara', hi: 'सोमवार', lord: 'Mo' },
  { en: 'Tuesday', sa: 'Mangalavara', hi: 'मंगलवार', lord: 'Ma' },
  { en: 'Wednesday', sa: 'Budhavara', hi: 'बुधवार', lord: 'Me' },
  { en: 'Thursday', sa: 'Guruvara', hi: 'गुरुवार', lord: 'Ju' },
  { en: 'Friday', sa: 'Shukravara', hi: 'शुक्रवार', lord: 'Ve' },
  { en: 'Saturday', sa: 'Shanivara', hi: 'शनिवार', lord: 'Sa' },
];
export const MASAS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
export const MASAS_HI = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
export const RITUS = ['Vasanta (Spring)', 'Grishma (Summer)', 'Varsha (Monsoon)', 'Sharad (Autumn)', 'Hemanta (Pre-winter)', 'Shishira (Winter)'];
export const CHALDEAN = ['Sa', 'Ju', 'Ma', 'Su', 'Ve', 'Me', 'Mo'];

export const VARGAS = [
  { d: 1, key: 'D1', name: 'Rashi', area: 'Body, overall life' },
  { d: 2, key: 'D2', name: 'Hora', area: 'Wealth & family resources' },
  { d: 3, key: 'D3', name: 'Drekkana', area: 'Siblings, courage' },
  { d: 4, key: 'D4', name: 'Chaturthamsha', area: 'Property, fortune, home' },
  { d: 7, key: 'D7', name: 'Saptamsha', area: 'Children & progeny' },
  { d: 9, key: 'D9', name: 'Navamsha', area: 'Spouse, dharma, inner strength' },
  { d: 10, key: 'D10', name: 'Dashamsha', area: 'Career & profession' },
  { d: 12, key: 'D12', name: 'Dwadashamsha', area: 'Parents & ancestry' },
  { d: 16, key: 'D16', name: 'Shodashamsha', area: 'Vehicles, comforts, happiness' },
  { d: 20, key: 'D20', name: 'Vimshamsha', area: 'Spiritual progress, worship' },
  { d: 24, key: 'D24', name: 'Chaturvimshamsha', area: 'Education & learning' },
  { d: 27, key: 'D27', name: 'Saptavimshamsha', area: 'Strengths & weaknesses' },
  { d: 30, key: 'D30', name: 'Trimshamsha', area: 'Misfortunes, health troubles' },
  { d: 40, key: 'D40', name: 'Khavedamsha', area: 'Maternal legacy, auspiciousness' },
  { d: 45, key: 'D45', name: 'Akshavedamsha', area: 'Paternal legacy, character' },
  { d: 60, key: 'D60', name: 'Shashtiamsha', area: 'Past-life karma, overall' },
];

export const GEMS = {
  Su: { gem: 'Ruby', hi: 'माणिक्य', sub: 'Red Garnet / Red Spinel', metal: 'Gold', finger: 'Ring finger', day: 'Sunday', weight: '3–5 ratti', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', mantraEn: 'Om Hraam Hreem Hraum Sah Suryaya Namah', japa: 7000, rudraksha: '1 or 12 Mukhi', donate: 'Wheat, jaggery, copper, red cloth', deity: 'Surya (Aditya Hridayam)', fast: 'Sunday', color: 'Red, saffron', direction: 'East' },
  Mo: { gem: 'Pearl', hi: 'मोती', sub: 'Moonstone', metal: 'Silver', finger: 'Little finger', day: 'Monday', weight: '4–6 ratti', mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः', mantraEn: 'Om Shraam Shreem Shraum Sah Chandramase Namah', japa: 11000, rudraksha: '2 Mukhi', donate: 'Rice, milk, white cloth, silver', deity: 'Shiva / Parvati', fast: 'Monday', color: 'White, silver', direction: 'North-West' },
  Ma: { gem: 'Red Coral', hi: 'मूंगा', sub: 'Carnelian', metal: 'Gold / Copper', finger: 'Ring finger', day: 'Tuesday', weight: '6–9 ratti', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः', mantraEn: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah', japa: 10000, rudraksha: '3 Mukhi', donate: 'Red lentils (masoor), jaggery, red cloth', deity: 'Hanuman / Kartikeya', fast: 'Tuesday', color: 'Red, coral', direction: 'South' },
  Me: { gem: 'Emerald', hi: 'पन्ना', sub: 'Peridot / Green Tourmaline', metal: 'Gold', finger: 'Little finger', day: 'Wednesday', weight: '3–6 ratti', mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः', mantraEn: 'Om Braam Breem Braum Sah Budhaya Namah', japa: 9000, rudraksha: '4 Mukhi', donate: 'Green moong, green cloth, books to students', deity: 'Vishnu / Ganesha', fast: 'Wednesday', color: 'Green', direction: 'North' },
  Ju: { gem: 'Yellow Sapphire', hi: 'पुखराज', sub: 'Citrine / Yellow Topaz', metal: 'Gold', finger: 'Index finger', day: 'Thursday', weight: '3–5 ratti', mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः', mantraEn: 'Om Graam Greem Graum Sah Gurave Namah', japa: 19000, rudraksha: '5 Mukhi', donate: 'Chana dal, turmeric, yellow cloth, books', deity: 'Vishnu / Brihaspati', fast: 'Thursday', color: 'Yellow', direction: 'North-East' },
  Ve: { gem: 'Diamond', hi: 'हीरा', sub: 'White Sapphire / Opal / Zircon', metal: 'Platinum / Silver', finger: 'Middle or ring finger', day: 'Friday', weight: '0.5–1 ct', mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः', mantraEn: 'Om Draam Dreem Draum Sah Shukraya Namah', japa: 16000, rudraksha: '6 Mukhi', donate: 'Rice, sugar, white sweets, perfume, white cloth', deity: 'Lakshmi', fast: 'Friday', color: 'White, pastel', direction: 'South-East' },
  Sa: { gem: 'Blue Sapphire', hi: 'नीलम', sub: 'Amethyst / Iolite', metal: 'Silver / Iron (Panchdhatu)', finger: 'Middle finger', day: 'Saturday', weight: '3–5 ratti (trial first)', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', mantraEn: 'Om Praam Preem Praum Sah Shanaischaraya Namah', japa: 23000, rudraksha: '7 Mukhi', donate: 'Black sesame, mustard oil, iron, black cloth, urad', deity: 'Shani / Hanuman', fast: 'Saturday', color: 'Black, dark blue', direction: 'West' },
  Ra: { gem: 'Hessonite (Gomed)', hi: 'गोमेद', sub: 'Orange Zircon', metal: 'Silver / Panchdhatu', finger: 'Middle finger', day: 'Saturday', weight: '5–8 ratti', mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', mantraEn: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah', japa: 18000, rudraksha: '8 Mukhi', donate: 'Blanket, coconut, urad, blue cloth', deity: 'Durga / Bhairav', fast: 'Saturday', color: 'Smoky blue, grey', direction: 'South-West' },
  Ke: { gem: "Cat's Eye (Lehsunia)", hi: 'लहसुनिया', sub: 'Tiger eye', metal: 'Silver / Panchdhatu', finger: 'Ring or little finger', day: 'Tuesday / Thursday', weight: '3–5 ratti', mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः', mantraEn: 'Om Sraam Sreem Sraum Sah Ketave Namah', japa: 17000, rudraksha: '9 Mukhi', donate: 'Multicoloured blanket, sesame, dog feeding', deity: 'Ganesha', fast: 'Tuesday', color: 'Grey, multicolour', direction: 'North-West' },
};

export const NAISARGIKA_BALA = { Su: 60, Mo: 51.43, Ve: 42.86, Ju: 34.29, Me: 25.71, Ma: 17.14, Sa: 8.57 };
export const SHADBALA_REQ = { Su: 5, Mo: 6, Ma: 5, Me: 7, Ju: 6.5, Ve: 5.5, Sa: 5 };
