// Interpretive texts for Life Report and Varshphal (traditional Parashari / Phaladeepika / Tajika themes, condensed)

// Gochar (transit) results counted from the natal Moon — Phaladeepika ch. 26 themes
export const GOCHAR = {
  Su: ['fatigue, restlessness and heat-related health issues; avoid ego clashes', 'expenses, eye strain, friction in family talk', 'success, good health, recognition from seniors', 'domestic unrest and mental restlessness; vehicle care', 'worries about children or studies; avoid speculation', 'victory over rivals, recovery from illness, gains', 'travel, digestive issues, friction with partner', 'low energy, conflicts with authority; health care needed', 'obstacles in luck, differences with father or boss', 'career success, honour and recognition', 'gains, promotion, fulfilment of wishes', 'expenses, travel, low vitality; rest well'],
  Ma: ['anger, fevers or minor injuries; keep calm', 'harsh words and family arguments; control spending', 'courage, wins, gains through effort and property', 'tension at home, property disputes; chest care', 'stress about children or plans; avoid impulsive bets', 'victory over enemies, debts clear, competitive success', 'arguments with spouse/partners; avoid litigation', 'accident and injury risk — drive carefully, avoid risks', 'loss of face or weakness; avoid arguments with elders', 'heavy workload; success only through hard effort', 'gains, property, support from friends', 'expenses, sleep issues and hidden opposition'],
  Me: ['misunderstandings and wasted effort; verify advice', 'money gains, good speech and learning', 'friction with friends or siblings; double-check messages', 'family happiness, gains, good for studies', 'mental unrest, minor issues with children', 'success in tests and competition, popularity', 'disputes, discomfort in partnerships', 'gains, success, good news', 'obstacles, mental tension', 'success at work, good deals, recognition', 'income, good news, helpful networks', 'expenses, loss of focus; avoid signing in haste'],
  Ju: ['change of place or role, expenses; mixed results', 'wealth, family happiness, good for marriage and savings', 'obstacles, transfers; effort needed for progress', 'domestic worries, troubles from relatives', 'children, success, wisdom, romance and creativity', 'health issues and opposition; avoid lending money', 'marriage, partnerships, pleasures and good health', 'losses, health issues and grief; move cautiously', 'fortune, religious merit, prosperity and travel', 'career pressure or change of position', 'gains, promotion, recovery of wealth, wishes fulfilled', 'expenses on travel, family or spiritual causes'],
  Ve: ['comforts, romance and enjoyment', 'wealth and family happiness', 'gains, honour and prosperity', 'happiness at home, friends, comforts', 'joy from children, romance, creative gains', 'opposition and minor health issues; avoid excess', 'relationship friction or health issues of partner', 'wealth, comforts and pleasures', 'fortune, devotion and gains', 'quarrels or insult at work; stay diplomatic', 'gains, luxury, social success', 'gains, luxury purchases and pleasures'],
  Sa: ['Sade Sati peak: fatigue, mental pressure, delays; stay disciplined', 'Sade Sati setting: financial pressure, family responsibilities', 'success, gains, good health — strong period', 'Kantaka Shani: domestic stress, property issues, mother\'s health', 'worries over children or investments; mental strain', 'victory over enemies, health improves, steady gains', 'partner\'s health or disputes; travel and hard work', 'Ashtama Shani: obstacles, illness, delays — be careful', 'less luck, obstacles in dharma or with father', 'heavy responsibility at work; change of job possible', 'income, success and fulfilment', 'Sade Sati rising: expenses, sleep issues, travel abroad'],
  Ra: ['anxiety, confusion and health fluctuations', 'money leaks, family misunderstandings; mind your words', 'courage, success and gains', 'domestic unrest, mother\'s health, property confusion', 'confusion about children; avoid speculation', 'victory over rivals, health improves', 'partnership misunderstandings; partner\'s health', 'sudden events and health scares — be careful', 'obstacles in luck, travel and with mentors', 'ambition, sudden career changes', 'gains and fulfilment of desires', 'expenses, foreign travel, disturbed sleep'],
  Ke: ['health fluctuations and detachment', 'harsh speech, family friction, money leaks', 'success and courage', 'unrest at home', 'anxiety about children or studies', 'success over enemies, healing', 'tension or distance in partnerships', 'accident/health caution, interest in occult', 'spiritual inclination, obstacles in luck', 'career obstacles or sudden shifts', 'gains and spiritual satisfaction', 'expenses, spiritual growth, pilgrimages'],
};

// Spouse nature by sign on the 7th house
export const SPOUSE_SIGN = [
  'energetic, independent and direct; sporty and quick to act, may have a short temper and likes to lead',
  'calm, loyal, attractive and family-oriented; fond of comfort, food and stability; good with money but can be stubborn',
  'witty, talkative, youthful and educated; curious, versatile, likes travel and conversation',
  'caring, emotional and homely; deeply attached to family, nurturing but moody at times',
  'confident, dignified and generous; proud, wants respect and often comes from a reputed family',
  'practical, intelligent and detail-minded; health-conscious and helpful, sometimes critical',
  'graceful, balanced and artistic; social and diplomatic, values harmony and fairness',
  'intense, magnetic and deeply loyal; private and strong-willed, can be possessive',
  'honest, optimistic and principled; religious or philosophical, educated, fond of travel',
  'mature, responsible and hard-working; reserved and practical, possibly older or serious by nature',
  'friendly, intellectual and unconventional; independent, humanitarian, may come from a different background',
  'gentle, compassionate and spiritual; imaginative, artistic and devoted, sensitive by nature',
];

// Planet occupying the 7th house — effect on spouse and married life
export const SPOUSE_PLANET = {
  Su: 'Sun in 7th: dignified, proud spouse, possibly from an influential or government-connected family; ego clashes need care and marriage may be slightly delayed.',
  Mo: 'Moon in 7th: caring, attractive and emotional spouse; strong attachment, changing moods; marriage brings public popularity.',
  Ma: 'Mars in 7th: energetic, passionate but argumentative spouse; Manglik influence — patience and space keep harmony.',
  Me: 'Mercury in 7th: youthful, intelligent and talkative spouse; friendship-like marriage; spouse may be business-minded.',
  Ju: 'Jupiter in 7th: wise, ethical, well-educated and respected spouse; a strong protection for married life.',
  Ve: 'Venus in 7th: attractive, romantic and artistic spouse; strong attraction and a comfortable married life (avoid over-indulgence).',
  Sa: 'Saturn in 7th: mature, serious and hard-working spouse, possibly older; marriage may be delayed but tends to be long-lasting.',
  Ra: 'Rahu in 7th: unconventional match — different culture, caste, place or background is possible; sudden or unusual marriage; manage misunderstandings.',
  Ke: 'Ketu in 7th: spiritual or reserved spouse; past-life bond; consciously express feelings to avoid distance.',
};

// 7th lord placement — how/where you may meet and theme of married life
export const SEVENTH_LORD_HOUSE = [
  'spouse may be someone already known or close to you; partner strongly shapes your identity and you are devoted to them',
  'marriage through family introduction; spouse adds to family wealth and values; family ties matter in marriage',
  'meeting through siblings, neighbours, short trips, social media or communication work; spouse is courageous and may live nearby',
  'meeting through mother, relatives or your home locality; homely spouse; marriage brings property and comforts',
  'love marriage tendency — meeting through romance, studies, creative work or entertainment; intelligent spouse',
  'meeting at the workplace, service or a competitive setting; disputes possible, patience and adjustment are needed',
  'strong, independent spouse; meeting through public dealings or business; excellent for partnership',
  'sudden or unexpected meeting; gains through in-laws; married life goes through transformations — care and trust needed',
  'meeting through religious places, long travel, higher education, a teacher or father; fortune rises after marriage',
  'meeting at the workplace or career setting; ambitious spouse; status rises after marriage',
  'meeting through friends, social circles or elder siblings; marriage fulfils desires and brings gains',
  'meeting far away or abroad; spouse may be from a distant place; spiritual bond, but distance or expenses to manage',
];

export const DK_SPOUSE = {
  Su: 'self-respecting, authoritative and leadership-oriented',
  Mo: 'caring, emotional, nurturing and good-looking',
  Ma: 'energetic, bold, protective and action-oriented',
  Me: 'youthful, witty, communicative and business-minded',
  Ju: 'wise, ethical, religious and teacher-like',
  Ve: 'charming, artistic, romantic and fond of luxury',
  Sa: 'mature, disciplined, hard-working and possibly older',
};

export const LOOKS = {
  Su: 'dignified presence and commanding personality',
  Mo: 'soft features and a pleasant, round face',
  Ma: 'athletic, strong build and sharp features',
  Me: 'youthful look and expressive eyes',
  Ju: 'well-built, graceful and dignified appearance',
  Ve: 'attractive, graceful and stylish appearance',
  Sa: 'lean or tall build and a mature look',
  Ra: 'striking or unusual looks',
  Ke: 'lean build and a quiet, spiritual look',
};

export const PROFESSIONS = {
  Su: ['Government & administration', 'Politics & leadership', 'Medicine', 'Management'],
  Mo: ['Hospitality & food', 'Nursing & care', 'Travel & tourism', 'Public relations', 'Psychology'],
  Ma: ['Engineering', 'Defence / police', 'Surgery', 'Real estate', 'Sports', 'Technical trades'],
  Me: ['IT & software', 'Accounting & commerce', 'Writing & media', 'Teaching', 'Trading'],
  Ju: ['Teaching & academics', 'Law', 'Banking & finance', 'Consulting', 'Religious / spiritual work'],
  Ve: ['Arts, film & music', 'Fashion & design', 'Beauty & luxury', 'Hospitality', 'Automobiles'],
  Sa: ['Manufacturing & industry', 'Law / judiciary', 'Civil engineering', 'Research', 'Mining, oil & agriculture'],
  Ra: ['Technology & AI', 'Aviation', 'Foreign companies', 'Media & cinema', 'Research & chemicals'],
  Ke: ['Research', 'Astrology / occult', 'Alternative medicine', 'Programming & mathematics', 'Spiritual work'],
};

export const TENTH_LORD_HOUSE = [
  'self-made career; your personality is your brand — entrepreneurship suits',
  'career linked to finance, family business, food, teaching, singing or speech',
  'career in media, communication, writing, sales or travel; success through own skills; job changes possible',
  'career in real estate, education, vehicles, agriculture or from home; stable government-type roles',
  'career in creative fields, education, advisory, investments or politics; recognised for intelligence',
  'service/job is favoured over business; health care, law, banking, competitive fields',
  'business and partnerships, trade, consultancy, public dealing or foreign trade',
  'research, insurance, taxation, occult or mining; career has sudden turns',
  'teaching, law, religion, publishing or foreign trade; fortunate career guided by mentors',
  'very strong career — authority, fame and self-driven leadership',
  'high income through work, large organisations and networking; several income streams',
  'foreign companies or work abroad, hospitals, export-import, behind-the-scenes roles',
];

export const BODY = ['head & brain', 'face, throat & neck', 'shoulders, arms & lungs', 'chest & heart', 'heart, upper back & stomach', 'intestines & digestion', 'kidneys, lower back & skin', 'reproductive & excretory organs', 'hips, thighs & liver', 'knees, bones & joints', 'calves, ankles & circulation', 'feet, sleep & lymphatic system'];
export const PLANET_HEALTH = {
  Su: 'heart, eyes, bones, vitality and blood pressure', Mo: 'mind, sleep, body fluids, chest and hormones', Ma: 'blood, injuries, inflammation, BP and acidity',
  Me: 'nerves, skin, speech and anxiety', Ju: 'liver, weight, diabetes and ears', Ve: 'kidneys, reproductive health, sugar and throat',
  Sa: 'joints, teeth, chronic and long-term conditions, fatigue', Ra: 'allergies, toxins, phobias and hard-to-trace ailments', Ke: 'infections, skin and hard-to-diagnose problems',
};

export const ATMAKARAKA = {
  Su: 'the soul seeks recognition, self-realisation and leadership; learn humility',
  Mo: 'the soul seeks emotional fulfilment and nurturing others; learn detachment from moods',
  Ma: 'the soul seeks courage and conquest; learn non-violence and patience',
  Me: 'the soul seeks knowledge and expression; learn truthful speech',
  Ju: 'the soul seeks wisdom, teaching and dharma; learn to respect all paths',
  Ve: 'the soul seeks love, beauty and harmony; learn purity in relationships',
  Sa: 'the soul seeks service, patience and justice; learn to accept delays gracefully',
};

export const MUNTHA_HOUSE = [
  'success, good health and honour this year; your efforts are noticed',
  'gain of wealth and family happiness',
  'courage, gains and support from siblings and friends',
  'domestic worries, fear or property concerns; keep peace at home',
  'happiness from children, intelligence and creative success',
  'health issues and opposition; avoid disputes and loans',
  'disputes with spouse/partners or travel troubles; be diplomatic',
  'illness, fear or losses; move cautiously and protect health',
  'fortune, religious merit and prosperity — very good',
  'career success, authority and recognition — very good',
  'gains, fulfilment of wishes and new opportunities — very good',
  'expenses, losses or long travel; control spending',
];

export const YEAR_LORD = {
  Su: 'authority, recognition, government matters and father; watch heart/eye health and ego',
  Mo: 'emotions, travel, public dealings and mother; finances may fluctuate',
  Ma: 'courage, property, competition and quick action; guard against anger and accidents',
  Me: 'learning, trade, communication and new skills; good for business and studies',
  Ju: 'growth, wisdom, family additions, finance and spirituality',
  Ve: 'romance, marriage, comforts, vehicles and arts',
  Sa: 'hard work, discipline, slow but solid gains; patience with delays and fatigue',
};

export const NUMEROLOGY = {
  1: { planet: 'Su', traits: 'Leader, independent, ambitious and original; strong willpower.', day: 'Sunday', color: 'Gold, orange', friends: [2, 3, 9] },
  2: { planet: 'Mo', traits: 'Sensitive, imaginative, diplomatic and caring; values partnership.', day: 'Monday', color: 'White, silver', friends: [1, 3, 7] },
  3: { planet: 'Ju', traits: 'Wise, disciplined, optimistic; natural teacher and advisor.', day: 'Thursday', color: 'Yellow', friends: [1, 2, 9] },
  4: { planet: 'Ra', traits: 'Unconventional, hard-working, logical and technical; reformer.', day: 'Saturday', color: 'Grey, electric blue', friends: [1, 5, 6] },
  5: { planet: 'Me', traits: 'Quick-witted, communicative, versatile; excellent in business.', day: 'Wednesday', color: 'Green', friends: [1, 4, 6] },
  6: { planet: 'Ve', traits: 'Artistic, loving, responsible; enjoys beauty, family and luxury.', day: 'Friday', color: 'White, pink', friends: [3, 5, 9] },
  7: { planet: 'Ke', traits: 'Spiritual, intuitive, analytical; enjoys solitude and research.', day: 'Monday', color: 'Light green, white', friends: [1, 2, 4] },
  8: { planet: 'Sa', traits: 'Patient, hard-working and just; success arrives later but lasts.', day: 'Saturday', color: 'Dark blue, black', friends: [4, 5, 6] },
  9: { planet: 'Ma', traits: 'Energetic, courageous, generous; fighter with a quick temper.', day: 'Tuesday', color: 'Red', friends: [1, 3, 6] },
};

export const DIRECTIONS = ['East', 'South', 'West', 'North']; // fire, earth, air, water signs
