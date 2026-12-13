// Dasha guide (bilingual): what a Mahadasha/Antardasha can bring, risks, do's, don'ts and money advice
import { PLANETS, SIGNS } from './constants.js';
import { planetQuality, qualityLabel } from './report.js';

const B = (en, hi) => ({ en, hi });
const PD = {
  Su: {
    good: [B('Recognition from seniors or government; leadership roles open up', 'वरिष्ठों या सरकार से मान-सम्मान; नेतृत्व के अवसर'), B('Confidence and decision-making improve', 'आत्मविश्वास और निर्णय-क्षमता बढ़ती है'), B("Support from father; authority-related work gets done", 'पिता का सहयोग; अधिकार से जुड़े काम बनते हैं')],
    risk: [B('Ego clashes with boss or authorities', 'बॉस या अधिकारियों से अहं का टकराव'), B('Strain on heart, eyes, blood pressure or bones', 'हृदय, आँखें, रक्तचाप या हड्डियों पर दबाव'), B('Differences with father; government or tax notices', 'पिता से मतभेद; सरकारी या टैक्स नोटिस')],
    do: [B('Offer water to the rising Sun (Surya Arghya)', 'उगते सूर्य को अर्घ्य दें'), B('Lead with humility and take responsibility', 'विनम्रता से नेतृत्व करें और ज़िम्मेदारी लें'), B('Keep government and tax papers up to date', 'सरकारी व टैक्स कागज़ात समय पर पूरे रखें')],
    dont: [B("Don't let pride spoil relationships", 'अहंकार से रिश्ते न बिगाड़ें'), B('Avoid open confrontation with authorities', 'अधिकारियों से खुला टकराव न करें'), B("Don't skip eye and heart check-ups", 'आँख और हृदय की जाँच न टालें')],
    money: [B('Good for salary hikes and government contracts; avoid show-off spending', 'वेतन वृद्धि और सरकारी अनुबंध के लिए अच्छा; दिखावे के खर्च से बचें'), B('Prefer stable, reputable investments', 'स्थिर और भरोसेमंद निवेश चुनें')],
  },
  Mo: {
    good: [B('Emotional fulfilment, popularity and public support', 'भावनात्मक संतोष, लोकप्रियता और जन-सहयोग'), B("Travel, home comforts and mother's blessings", 'यात्रा, घर का सुख और माता का आशीर्वाद'), B('Good for hospitality, food, nursing and public-facing work', 'होटल, भोजन, नर्सिंग और जनता से जुड़े काम के लिए अच्छा')],
    risk: [B('Mood swings, anxiety and disturbed sleep', 'मनोदशा में उतार-चढ़ाव, चिंता और नींद की कमी'), B('Fluctuating income', 'आय में उतार-चढ़ाव'), B('Cold, cough, water retention or hormonal issues', 'सर्दी-खाँसी, पानी रुकना या हार्मोन संबंधी समस्या')],
    do: [B('Meditate daily; worship Shiva on Mondays', 'रोज़ ध्यान करें; सोमवार को शिव पूजा करें'), B('Spend time near water and nature', 'जल और प्रकृति के पास समय बिताएँ'), B('Serve and respect your mother', 'माता की सेवा और सम्मान करें')],
    dont: [B("Don't take big decisions when emotional", 'भावुक अवस्था में बड़े निर्णय न लें'), B('Avoid overthinking and late nights', 'अधिक सोचने और देर रात जागने से बचें'), B("Don't lend money out of emotion", 'भावना में आकर उधार न दें')],
    money: [B('Keep an emergency fund — income can swing', 'आपातकालीन फ़ंड रखें — आय घट-बढ़ सकती है'), B('Public-facing or liquid-related business can pay well', 'जनता या तरल पदार्थों से जुड़ा व्यापार लाभ दे सकता है')],
  },
  Ma: {
    good: [B('Courage, drive and success in competition', 'साहस, जोश और प्रतियोगिता में सफलता'), B('Gains from land, property and technical work', 'भूमि, संपत्ति और तकनीकी काम से लाभ'), B("Siblings' support; good for sports and fitness", 'भाई-बहनों का सहयोग; खेल और फिटनेस के लिए अच्छा')],
    risk: [B('Accidents, cuts, burns or surgery', 'दुर्घटना, कटना, जलना या सर्जरी'), B('Anger, fights and legal or property disputes', 'क्रोध, झगड़े और कानूनी या संपत्ति विवाद'), B('Blood pressure, inflammation or acidity', 'रक्तचाप, सूजन या एसिडिटी')],
    do: [B('Exercise regularly to channel energy', 'ऊर्जा को सही दिशा देने के लिए नियमित व्यायाम करें'), B('Recite Hanuman Chalisa on Tuesdays', 'मंगलवार को हनुमान चालीसा पढ़ें'), B('Drive carefully and follow safety rules', 'सावधानी से वाहन चलाएँ, सुरक्षा नियम मानें')],
    dont: [B('Avoid rash driving and risky stunts', 'तेज़ रफ़्तार और जोखिम भरे काम से बचें'), B("Don't react in anger or start fights", 'गुस्से में प्रतिक्रिया न दें, झगड़ा शुरू न करें'), B("Don't sign property deals without legal checks", 'कानूनी जाँच के बिना संपत्ति सौदा न करें')],
    money: [B('Good for real estate, but avoid high-interest loans', 'रियल एस्टेट के लिए अच्छा, पर महँगे ब्याज वाले कर्ज़ से बचें'), B('Keep health and vehicle insurance active', 'स्वास्थ्य और वाहन बीमा चालू रखें')],
  },
  Me: {
    good: [B('Learning, exams and new skills', 'पढ़ाई, परीक्षा और नए कौशल'), B('Business deals, trade, writing and IT work prosper', 'व्यापार, सौदे, लेखन और आईटी कार्य में प्रगति'), B('Helpful friends and good communication', 'सहायक मित्र और अच्छा संवाद')],
    risk: [B('Nervous stress, skin problems or insomnia', 'नसों का तनाव, त्वचा रोग या अनिद्रा'), B('Misunderstandings and errors in contracts', 'गलतफ़हमियाँ और अनुबंधों में त्रुटि'), B('Fraud through paperwork or online scams', 'कागज़ी धोखाधड़ी या ऑनलाइन ठगी')],
    do: [B('Upskill — take a course or certification', 'कौशल बढ़ाएँ — कोई कोर्स या सर्टिफ़िकेशन करें'), B('Read every document before signing', 'हस्ताक्षर से पहले हर दस्तावेज़ पढ़ें'), B('Worship Ganesha / Vishnu; feed green grass to cows', 'गणेश/विष्णु पूजा; गाय को हरी घास खिलाएँ')],
    dont: [B("Don't sign in a hurry", 'जल्दबाज़ी में हस्ताक्षर न करें'), B('Avoid gossip and false promises', 'गपशप और झूठे वादों से बचें'), B("Don't over-commit your time", 'क्षमता से अधिक काम न लें')],
    money: [B('Trading and business can profit — with research, not tips', 'ट्रेडिंग और व्यापार से लाभ — शोध से, टिप्स से नहीं'), B('Keep accounts and taxes neat', 'हिसाब-किताब और टैक्स साफ़ रखें')],
  },
  Ju: {
    good: [B('Growth, wisdom and blessings of elders', 'उन्नति, ज्ञान और बड़ों का आशीर्वाद'), B('Marriage, children or family celebrations', 'विवाह, संतान या पारिवारिक शुभ कार्य'), B('Promotion, wealth and respect in society', 'पदोन्नति, धन और समाज में सम्मान')],
    risk: [B('Overconfidence and over-promising', 'अति-आत्मविश्वास और बढ़-चढ़कर वादे'), B('Weight gain, liver or sugar problems', 'वज़न बढ़ना, लिवर या शुगर की समस्या'), B('Losses from standing guarantee for others', 'दूसरों की ज़मानत लेने से नुकसान')],
    do: [B('Respect teachers and elders; seek a mentor', 'गुरु और बड़ों का सम्मान करें; मार्गदर्शक बनाएँ'), B('Donate chana dal / yellow items on Thursdays', 'गुरुवार को चना दाल / पीली वस्तुओं का दान करें'), B('Study, teach or guide others', 'पढ़ें, पढ़ाएँ या दूसरों का मार्गदर्शन करें')],
    dont: [B("Don't stand as guarantor for loans", 'कर्ज़ के लिए ज़मानतदार न बनें'), B('Avoid over-eating and rich food', 'अधिक भोजन और गरिष्ठ खान-पान से बचें'), B("Don't lecture or be preachy", 'उपदेश देने की आदत से बचें')],
    money: [B('Excellent for long-term investment, education and property', 'दीर्घकालिक निवेश, शिक्षा और संपत्ति के लिए उत्कृष्ट'), B('Avoid lending large sums', 'बड़ी रकम उधार देने से बचें')],
  },
  Ve: {
    good: [B('Love, romance, marriage and harmony', 'प्रेम, रोमांस, विवाह और सामंजस्य'), B('Vehicles, comforts, luxury and arts', 'वाहन, सुख-सुविधा, विलास और कलाएँ'), B('Support from women; creative success', 'स्त्रियों से सहयोग; रचनात्मक सफलता')],
    risk: [B('Overspending on luxury and pleasures', 'विलास और भोग पर अधिक खर्च'), B('Relationship complications or temptations', 'रिश्तों में उलझन या प्रलोभन'), B('Sugar, kidney or reproductive health issues', 'शुगर, किडनी या प्रजनन स्वास्थ्य की समस्या')],
    do: [B('Keep home clean and fragrant; worship Lakshmi on Fridays', 'घर साफ़ और सुगंधित रखें; शुक्रवार को लक्ष्मी पूजा'), B('Respect your spouse and women', 'जीवनसाथी और स्त्रियों का सम्मान करें'), B('Pursue a creative hobby', 'कोई रचनात्मक शौक अपनाएँ')],
    dont: [B('Avoid extramarital temptations', 'विवाहेतर प्रलोभनों से बचें'), B("Don't buy luxuries on credit", 'उधार/क्रेडिट पर विलासिता न खरीदें'), B('Limit sweets and alcohol', 'मिठाई और शराब सीमित रखें')],
    money: [B('Fine for buying a vehicle or home items within budget', 'बजट में वाहन या घरेलू सामान खरीदना ठीक'), B('Watch credit-card and lifestyle spending', 'क्रेडिट कार्ड और जीवनशैली के खर्च पर नज़र रखें')],
  },
  Sa: {
    good: [B('Steady progress through discipline and hard work', 'अनुशासन और परिश्रम से स्थिर प्रगति'), B('Long-term gains, old property, service-sector success', 'दीर्घकालिक लाभ, पुरानी संपत्ति, सेवा क्षेत्र में सफलता'), B('Maturity, patience and respect for your effort', 'परिपक्वता, धैर्य और मेहनत का सम्मान')],
    risk: [B('Delays, fatigue and heavy workload', 'देरी, थकान और भारी काम का बोझ'), B('Joint pain, back pain, teeth or chronic illness', 'जोड़ों/कमर दर्द, दाँत या पुरानी बीमारी'), B('Loneliness, low mood or legal delays', 'अकेलापन, उदासी या कानूनी देरी')],
    do: [B('Be punctual, disciplined and honest', 'समय के पाबंद, अनुशासित और ईमानदार रहें'), B('Serve the elderly and workers; donate on Saturdays', 'बुज़ुर्गों और श्रमिकों की सेवा; शनिवार को दान'), B('Chant Shani mantra or Hanuman Chalisa', 'शनि मंत्र या हनुमान चालीसा का पाठ करें')],
    dont: [B('Avoid shortcuts and unethical deals', 'शॉर्टकट और अनैतिक सौदों से बचें'), B("Don't insult servants, workers or the poor", 'सेवकों, श्रमिकों या गरीबों का अपमान न करें'), B('Avoid alcohol and laziness', 'शराब और आलस्य से दूर रहें')],
    money: [B('Save slowly and steadily; repay debts', 'धीरे-धीरे स्थिर बचत करें; कर्ज़ चुकाएँ'), B('Stay away from get-rich-quick schemes', 'जल्दी अमीर बनाने वाली योजनाओं से दूर रहें')],
  },
  Ra: {
    good: [B('Sudden rise, big ambitions and bold opportunities', 'अचानक उन्नति, बड़ी महत्वाकांक्षाएँ और साहसिक अवसर'), B('Foreign links, technology, media or politics', 'विदेशी संपर्क, तकनीक, मीडिया या राजनीति'), B('Unconventional paths that work out', 'अपरंपरागत रास्ते सफल होते हैं')],
    risk: [B('Deception, fraud or misleading people', 'धोखा, ठगी या गुमराह करने वाले लोग'), B('Confusion, anxiety, phobias or addictions', 'भ्रम, चिंता, डर या लत'), B('Sudden losses, scandal or legal trouble', 'अचानक हानि, बदनामी या कानूनी परेशानी')],
    do: [B('Verify every person, offer and document', 'हर व्यक्ति, ऑफ़र और दस्तावेज़ की जाँच करें'), B('Worship Durga; keep a silver item', 'दुर्गा पूजा करें; चाँदी की वस्तु पास रखें'), B('Meditate to stay grounded', 'ध्यान करके मन को स्थिर रखें')],
    dont: [B('Avoid gambling, betting and hype-driven trades', 'जुआ, सट्टा और हवा-हवाई ट्रेडिंग से बचें'), B("Don't trust strangers or 'too good' offers", "अनजान लोगों या 'बहुत अच्छे' ऑफ़र पर भरोसा न करें"), B('Avoid intoxicants', 'नशे से दूर रहें')],
    money: [B('Big gains are possible but so are sudden losses — diversify', 'बड़ा लाभ संभव पर अचानक हानि भी — निवेश बाँटें'), B('No speculation on tips, crypto hype or shady schemes', 'टिप्स, क्रिप्टो-हाइप या संदिग्ध योजनाओं में पैसा न लगाएँ')],
  },
  Ke: {
    good: [B('Spiritual growth, intuition and research ability', 'आध्यात्मिक उन्नति, अंतर्ज्ञान और शोध-क्षमता'), B('Freedom from old attachments and bad habits', 'पुराने मोह और बुरी आदतों से मुक्ति'), B('Technical, occult or healing skills', 'तकनीकी, गूढ़ या उपचार संबंधी कौशल')],
    risk: [B('Sudden setbacks and confusion about goals', 'अचानक रुकावटें और लक्ष्यों को लेकर भ्रम'), B('Minor accidents or hard-to-diagnose health issues', 'छोटी दुर्घटनाएँ या जल्दी पकड़ में न आने वाली बीमारी'), B('Feeling isolated or detached from family', 'अकेलापन या परिवार से दूरी का भाव')],
    do: [B('Meditate; worship Ganesha; go on a pilgrimage', 'ध्यान करें; गणेश पूजा; तीर्थयात्रा करें'), B('Feed and care for dogs', 'कुत्तों को भोजन दें, उनकी देखभाल करें'), B('Finish pending tasks one by one', 'अधूरे काम एक-एक करके पूरे करें')],
    dont: [B("Don't make hasty career or life changes", 'करियर या जीवन में जल्दबाज़ी में बदलाव न करें'), B("Don't isolate yourself", 'स्वयं को अलग-थलग न करें'), B("Don't ignore small health signals", 'छोटे स्वास्थ्य संकेतों को अनदेखा न करें')],
    money: [B('Losses come through neglect — keep accounts tidy', 'लापरवाही से नुकसान — हिसाब साफ़ रखें'), B('Avoid big new ventures without research', 'बिना शोध के बड़ा नया काम शुरू न करें')],
  },
};

const HD = {
  1: { name: B('self & health', 'स्वयं व स्वास्थ्य'), good: B('personal growth, new beginnings and better vitality', 'व्यक्तिगत उन्नति, नई शुरुआत और बेहतर ऊर्जा'), risk: B('health needs attention if the lord is weak', 'स्वामी कमज़ोर हो तो स्वास्थ्य पर ध्यान आवश्यक'), money: B('invest in yourself — skills and health', 'स्वयं पर निवेश करें — कौशल और स्वास्थ्य'), do: B('fix a daily health routine', 'दैनिक स्वास्थ्य दिनचर्या तय करें'), dont: B("don't neglect self-care", 'स्व-देखभाल की उपेक्षा न करें') },
  2: { name: B('wealth & family', 'धन व परिवार'), good: B('income, savings and family support grow', 'आय, बचत और पारिवारिक सहयोग बढ़ता है'), risk: B('family disputes, harsh speech, teeth/eye issues', 'पारिवारिक विवाद, कटु वाणी, दाँत/आँख की समस्या'), money: B('excellent time to build savings; avoid lending to relatives', 'बचत बढ़ाने का उत्तम समय; रिश्तेदारों को उधार देने से बचें'), do: B('speak sweetly and eat healthy', 'मधुर बोलें और स्वस्थ भोजन करें'), dont: B("don't make harsh remarks in the family", 'परिवार में कटु बातें न कहें') },
  3: { name: B('courage & siblings', 'पराक्रम व भाई-बहन'), good: B('courage, short trips, communication and help from siblings', 'साहस, छोटी यात्राएँ, संवाद और भाई-बहनों का सहयोग'), risk: B('friction with siblings or neighbours; minor injuries to arms', 'भाई-बहन या पड़ोसियों से तनाव; हाथों में हल्की चोट'), money: B('returns come from your own effort and skills', 'अपने प्रयास और कौशल से ही लाभ'), do: B('take bold initiatives', 'साहसिक पहल करें'), dont: B('avoid impulsive messages and arguments', 'आवेग में संदेश और बहस से बचें') },
  4: { name: B('home, property & mother', 'घर, संपत्ति व माता'), good: B('property, vehicle, home comforts and mother\'s blessings', 'संपत्ति, वाहन, घरेलू सुख और माता का आशीर्वाद'), risk: B('domestic unrest, mother\'s health, vehicle trouble', 'घरेलू अशांति, माता का स्वास्थ्य, वाहन संबंधी परेशानी'), money: B('good for buying home/vehicle with clear papers', 'साफ़ कागज़ात के साथ घर/वाहन खरीदने के लिए अच्छा'), do: B('check property documents thoroughly', 'संपत्ति के दस्तावेज़ अच्छी तरह जाँचें'), dont: B("don't buy disputed property", 'विवादित संपत्ति न खरीदें') },
  5: { name: B('children, studies & creativity', 'संतान, शिक्षा व रचनात्मकता'), good: B('children, education, creativity, romance and advisory roles', 'संतान, शिक्षा, रचनात्मकता, प्रेम और सलाहकार भूमिकाएँ'), risk: B('speculation losses, worries over children, stomach issues', 'सट्टे में हानि, संतान की चिंता, पेट की समस्या'), money: B('avoid share speculation and gambling; prefer safe funds', 'शेयर सट्टा और जुए से बचें; सुरक्षित फ़ंड चुनें'), do: B('study and do mantra japa', 'अध्ययन और मंत्र-जाप करें'), dont: B("don't invest on tips", 'टिप्स के आधार पर निवेश न करें') },
  6: { name: B('competition, debts & health', 'प्रतियोगिता, ऋण व रोग'), good: B('victory over rivals, success in exams/jobs, debts cleared', 'प्रतिद्वंद्वियों पर विजय, परीक्षा/नौकरी में सफलता, ऋण-मुक्ति'), risk: B('disputes, litigation, loans, illness, office politics', 'विवाद, मुकदमे, कर्ज़, बीमारी, ऑफ़िस की राजनीति'), money: B('avoid new loans; repay old debts first', 'नए कर्ज़ से बचें; पहले पुराने ऋण चुकाएँ'), do: B('keep a health routine and settle disputes amicably', 'स्वास्थ्य दिनचर्या रखें, विवाद आपसी समझ से सुलझाएँ'), dont: B("don't borrow for luxuries or rush into court", 'विलासिता के लिए उधार न लें, जल्दबाज़ी में अदालत न जाएँ') },
  7: { name: B('marriage & partnerships', 'विवाह व साझेदारी'), good: B('marriage, partnerships, business deals and public dealings', 'विवाह, साझेदारी, व्यापारिक सौदे और जन-संपर्क'), risk: B('friction with spouse or partners; contract disputes', 'जीवनसाथी या साझेदार से तनाव; अनुबंध विवाद'), money: B('partnership profits — draft clear written agreements', 'साझेदारी से लाभ — स्पष्ट लिखित अनुबंध बनाएँ'), do: B('communicate openly with your partner', 'साथी से खुलकर बात करें'), dont: B('avoid hasty partnership deals', 'जल्दबाज़ी में साझेदारी न करें') },
  8: { name: B('sudden events & transformation', 'अचानक घटनाएँ व परिवर्तन'), good: B('inheritance, insurance gains, research, occult knowledge', 'विरासत, बीमा लाभ, शोध, गूढ़ ज्ञान'), risk: B('sudden events, accidents, surgery, hidden enemies, loss of reputation', 'अचानक घटनाएँ, दुर्घटना, सर्जरी, गुप्त शत्रु, मान-हानि'), money: B('keep insurance updated; avoid risky investments and guarantees', 'बीमा अपडेट रखें; जोखिम भरे निवेश और ज़मानत से बचें'), do: B('get regular health check-ups; Mahamrityunjaya japa', 'नियमित स्वास्थ्य जाँच; महामृत्युंजय जाप'), dont: B("don't take unnecessary risks or travel recklessly", 'अनावश्यक जोखिम न लें, लापरवाही से यात्रा न करें') },
  9: { name: B('luck, father & dharma', 'भाग्य, पिता व धर्म'), good: B('luck, father\'s support, higher studies, pilgrimage, mentors', 'भाग्य, पिता का सहयोग, उच्च शिक्षा, तीर्थ, मार्गदर्शक'), risk: B('differences with father or guru', 'पिता या गुरु से मतभेद'), money: B('fortunate investments; charity brings returns', 'भाग्यशाली निवेश; दान का शुभ फल'), do: B('respect elders and do charity', 'बड़ों का सम्मान और दान करें'), dont: B("don't disrespect teachers or traditions", 'गुरुओं या परंपराओं का अनादर न करें') },
  10: { name: B('career & status', 'करियर व प्रतिष्ठा'), good: B('career growth, promotion, authority or a new job', 'करियर में उन्नति, पदोन्नति, अधिकार या नई नौकरी'), risk: B('work pressure and conflicts with seniors', 'काम का दबाव और वरिष्ठों से टकराव'), money: B('income rises through career — invest bonuses wisely', 'करियर से आय बढ़ती है — बोनस समझदारी से निवेश करें'), do: B('take responsibility and upskill', 'ज़िम्मेदारी लें और कौशल बढ़ाएँ'), dont: B('stay away from office politics', 'ऑफ़िस की राजनीति से दूर रहें') },
  11: { name: B('gains & friends', 'लाभ व मित्र'), good: B('gains, fulfilment of wishes, new friends, elder siblings\' help', 'लाभ, इच्छापूर्ति, नए मित्र, बड़े भाई-बहनों की मदद'), risk: B('over-ambition or betrayal by friends', 'अति-महत्वाकांक्षा या मित्रों से धोखा'), money: B('excellent for profits — save a fixed share of every gain', 'लाभ के लिए उत्कृष्ट — हर लाभ का निश्चित हिस्सा बचाएँ'), do: B('network and collaborate', 'नेटवर्क बढ़ाएँ और मिलकर काम करें'), dont: B("don't blow the gains", 'लाभ को उड़ाएँ नहीं') },
  12: { name: B('expenses, foreign & moksha', 'व्यय, विदेश व मोक्ष'), good: B('foreign travel, spiritual growth, charity and rest', 'विदेश यात्रा, आध्यात्मिक उन्नति, दान और विश्राम'), risk: B('expenses, losses, hospital visits, sleep problems', 'खर्च, हानि, अस्पताल के चक्कर, नींद की समस्या'), money: B('budget strictly — spend on purpose (travel, charity), not impulse', 'सख़्त बजट रखें — उद्देश्य (यात्रा, दान) पर खर्च करें, आवेग में नहीं'), do: B('meditate and give in charity', 'ध्यान और दान करें'), dont: B('avoid unnecessary expenses and loans', 'अनावश्यक खर्च और कर्ज़ से बचें') },
};

const ordEn = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const LBL_HI = { Excellent: 'उत्तम', Good: 'शुभ', Mixed: 'मिश्रित', Challenging: 'चुनौतीपूर्ण' };

export function dashaGuide(k, md, ad, span) {
  const P = k.planets;
  const main = ad || md;
  const qa = planetQuality(k, main), qm = planetQuality(k, md);
  let score = ad ? qa * 0.65 + qm * 0.35 : qm;
  const r = ad ? ((P[ad].sign - P[md].sign + 12) % 12) + 1 : 1;
  if (ad && [6, 8, 12].includes(r)) score -= 0.25;
  const label = qualityLabel(score);
  const act = (p) => [...new Set([...P[p].lordOf, P[p].house])];
  const houses = [...new Set([...act(main), ...(ad ? act(md) : [])])];
  const pos = score > 0.1, neg = score < -0.15;
  const pick = (arr, n) => arr.slice(0, n);
  const good = [], risk = [], dos = [], donts = [], money = [];
  const pl = (p, cat, n) => pick(PD[p][cat], n);
  good.push(...pl(main, 'good', 3)); risk.push(...pl(main, 'risk', 3)); dos.push(...pl(main, 'do', 3)); donts.push(...pl(main, 'dont', 3)); money.push(...pl(main, 'money', 2));
  if (ad && ad !== md) { good.push(...pl(md, 'good', 1)); risk.push(...pl(md, 'risk', 1)); dos.push(...pl(md, 'do', 1)); donts.push(...pl(md, 'dont', 1)); money.push(...pl(md, 'money', 1)); }
  for (const h of houses) {
    const H = HD[h];
    good.push(B(`House ${h} (${H.name.en}): ${H.good.en}`, `भाव ${h} (${H.name.hi}): ${H.good.hi}`));
    if ([6, 8, 12].includes(h) || neg) risk.push(B(`House ${h} (${H.name.en}): ${H.risk.en}`, `भाव ${h} (${H.name.hi}): ${H.risk.hi}`));
    money.push(B(`House ${h}: ${H.money.en}`, `भाव ${h}: ${H.money.hi}`));
    dos.push(B(H.do.en[0].toUpperCase() + H.do.en.slice(1), H.do.hi));
    donts.push(B(H.dont.en[0].toUpperCase() + H.dont.en.slice(1), H.dont.hi));
  }
  const nmE = (p) => PLANETS[p].en, nmH = (p) => PLANETS[p].hi;
  [main, ...(ad && ad !== md ? [md] : [])].forEach((p) => {
    if (P[p].dignity.key === 'debilitated') risk.push(B(`${nmE(p)} is debilitated — results come late or with effort; remedies help`, `${nmH(p)} नीच राशि में है — फल देर से या प्रयास से मिलते हैं; उपाय सहायक`));
    if (P[p].combust) risk.push(B(`${nmE(p)} is combust — its significations feel weaker; avoid ego-driven moves`, `${nmH(p)} अस्त है — इसके कारकत्व कमज़ोर; अहंकार भरे कदमों से बचें`));
    if (['exalted', 'own', 'moolatrikona'].includes(P[p].dignity.key)) good.push(B(`${nmE(p)} is strong (${P[p].dignity.label}) — it can deliver its best results`, `${nmH(p)} बलवान है (${P[p].dignity.hi}) — यह अपने श्रेष्ठ फल दे सकता है`));
  });
  if (ad && [6, 8].includes(r)) risk.push(B(`${nmE(ad)} and ${nmE(md)} are in a 6/8 relation — friction, health or disputes; avoid big risks`, `${nmH(ad)} और ${nmH(md)} षडाष्टक (6/8) संबंध में — तनाव, स्वास्थ्य या विवाद; बड़े जोखिम न लें`));
  if (ad && r === 12) risk.push(B(`${nmE(ad)} is 12th from ${nmE(md)} — expenses and losses can rise`, `${nmH(ad)}, ${nmH(md)} से 12वें — खर्च और हानि बढ़ सकती है`));
  if (span) {
    for (const c of k.doshas.sadesati.cycles) if (c.s < span.e && c.e > span.s) { risk.push(B('Shani Sade Sati overlaps this period — patience, health care and no risky ventures', 'इस अवधि में शनि की साढ़े साती भी — धैर्य, स्वास्थ्य का ध्यान, जोखिम भरे काम नहीं')); break; }
  }
  const hn = houses.map((h) => HD[h].name);
  const head = ad ? `${nmE(md)} Mahadasha – ${nmE(ad)} Antardasha` : `${nmE(md)} Mahadasha`;
  const headHi = ad ? `${nmH(md)} महादशा – ${nmH(ad)} अंतर्दशा` : `${nmH(md)} महादशा`;
  const overview = B(
    `${head}: overall ${label.toLowerCase()}. It activates your ${houses.map(ordEn).join(', ')} houses — ${hn.map((x) => x.en).join(', ')}. ${pos ? 'Use it to grow and take planned steps forward.' : neg ? 'Move carefully: protect health, money and relationships.' : 'Results are mixed — steady effort and caution both matter.'}`,
    `${headHi}: कुल मिलाकर ${LBL_HI[label]}। यह आपके ${houses.join(', ')} भाव सक्रिय करती है — ${hn.map((x) => x.hi).join(', ')}। ${pos ? 'इस समय योजना बनाकर आगे बढ़ें।' : neg ? 'सावधानी से चलें: स्वास्थ्य, धन और संबंधों की रक्षा करें।' : 'फल मिश्रित हैं — निरंतर प्रयास और सावधानी दोनों ज़रूरी।'}`,
  );
  const dedupe = (a) => { const s = new Set(); return a.filter((x) => (s.has(x.en) ? false : s.add(x.en))); };
  return { md, ad, label, labelHi: LBL_HI[label], score, houses, overview, good: dedupe(good).slice(0, 8), risk: dedupe(neg ? risk : risk).slice(0, 8), do: dedupe(dos).slice(0, 8), dont: dedupe(donts).slice(0, 8), money: dedupe(money).slice(0, 6) };
}
