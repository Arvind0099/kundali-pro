// Panels: Pitra Dosh (deep analysis + remedies + dates), Rashifal (all 12 Moon signs), Vrat & Parv calendar.
import { constants as K } from './engine.js';
import { esc, gauge } from './charts.js';

const PL = K.PLANETS, SG = K.SIGNS;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

export function panelsMore({ hi, bi, badge }) {
  const T = (en, h) => (hi() ? h : en);
  const day = (ms, tz) => { const d = new Date(ms + tz * 3600000 + 12 * 3600000); return `${d.getUTCDate()} ${(hi() ? MON_HI : MON)[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const pn = (p) => (hi() ? PL[p].hi : PL[p].en);
  const sn = (s) => (hi() ? SG[s].hi : SG[s].en);
  const toneOfLevel = { Strong: 'bad', Moderate: 'warn', Mild: 'warn', None: 'good' };
  const li = (items) => `<ul class="plist">${items.map((x) => `<li class="${x.tone || 'neutral'}">${x.html ?? esc(x.text)}</li>`).join('')}</ul>`;

  function panelPitra(k) {
    const p = k.pitra;
    if (!p) return `<div class="card">${T('Pitra analysis is unavailable for this chart.', 'इस कुंडली के लिए पितृ विश्लेषण उपलब्ध नहीं।')}</div>`;
    const tz = k.input.tz, c = p.calendar, pp = c.pitruPaksha;
    const tone = toneOfLevel[p.level];
    const verdict = {
      Strong: T('Several classical afflictions combine. Regular ancestral rites and the remedies below are traditionally recommended.', 'कई शास्त्रीय पीड़ाएँ एक साथ हैं। नियमित पितृ कर्म और नीचे दिए उपाय परंपरा से सुझाए जाते हैं।'),
      Moderate: T('A clear but manageable indication. Simple regular remedies are usually considered sufficient.', 'स्पष्ट पर संभालने योग्य संकेत। सामान्यतः सरल नियमित उपाय पर्याप्त माने जाते हैं।'),
      Mild: T('Only minor indicators. No major ritual is needed — respect for elders and Amavasya tarpan are enough.', 'केवल हल्के संकेत। बड़े अनुष्ठान की आवश्यकता नहीं — बड़ों का सम्मान और अमावस्या तर्पण पर्याप्त है।'),
      None: T('The Sun, the 9th house and its lord are free from the classical Pitra afflictions.', 'सूर्य, नवम भाव और नवमेश शास्त्रीय पितृ पीड़ा से मुक्त हैं।'),
    }[p.level];
    const hero = `<div class="card pitra-hero t-${tone}">
      <div class="ph-gauge">${gauge(p.severity, 100, { label: hi() ? p.levelHi : p.level, sub: T('severity', 'तीव्रता'), tone: `var(--${tone})` })}</div>
      <div><h3>${bi('Pitra Dosh Analysis', 'पितृ दोष विश्लेषण')}</h3>
        <p class="ph-verdict">${badge(hi() ? `${p.levelHi} · ${T('score', 'अंक')} ${p.score}` : `${p.level} · score ${p.score}`, tone)} ${esc(verdict)}</p>
        <p class="muted small">${T(`Judged from the Sun (father), the 9th house (ancestors, dharma) and its lord ${PL[p.ninthLord].en}, with Rahu, Ketu and Saturn as afflictors. Protective factors such as Jupiter's aspect reduce the score.`, `सूर्य (पिता), नवम भाव (पितर, धर्म) और नवमेश ${PL[p.ninthLord].hi} से आँका गया; राहु, केतु और शनि पीड़ा देते हैं। गुरु की दृष्टि जैसे रक्षक कारक अंक घटाते हैं।`)}</p></div></div>`;
    const why = `<div class="card"><h3>${bi('Why it shows (factors)', 'क्यों बनता है (कारण)')}</h3>${p.factors.length ? li(p.factors.map((f) => ({ text: `${hi() ? f.hi : f.en} · +${f.weight}`, tone: f.weight >= 2.5 ? 'bad' : 'warn' }))) : `<p class="muted">${T('No affliction found.', 'कोई पीड़ा नहीं मिली।')}</p>`}
      ${p.related.length ? `<h4>${T('Related ancestral indicators', 'संबंधित पितृ संकेत')}</h4>${li(p.related.map((r) => ({ text: hi() ? r.hi : r.en })))}` : ''}</div>`;
    const relief = `<div class="card"><h3>${bi('What reduces it (protection)', 'क्या कम करता है (रक्षा)')}</h3>${p.mitigations.length ? li(p.mitigations.map((m) => ({ text: `${hi() ? m.hi : m.en} · −${m.weight}`, tone: 'good' }))) : `<p class="muted">${T('No special protective factor — remedies matter more.', 'कोई विशेष रक्षक कारक नहीं — उपाय अधिक महत्वपूर्ण।')}</p>`}
      <h4>${T('When it may be felt', 'कब अधिक अनुभव हो सकता है')}</h4>${p.windows.length ? `<ul class="plist">${p.windows.map((w) => `<li class="warn"><b>${esc(pn(w.md))}–${esc(pn(w.ad))}</b> · ${day(w.s, k.input.tz)} → ${day(w.e, k.input.tz)}</li>`).join('')}</ul>` : `<p class="muted small">${T('No sensitive dasha window in the next 15 years.', 'अगले 15 वर्षों में कोई संवेदनशील दशा नहीं।')}</p>`}</div>`;
    const signs = `<div class="card"><h3>${bi('Traditionally associated signs', 'पारंपरिक लक्षण')}</h3>${li([
      [T('Delays or difficulties related to children', 'संतान सुख में देरी या कठिनाई')], [T('Repeated obstacles in career or money despite effort', 'प्रयास के बावजूद करियर/धन में बार-बार रुकावट')],
      [T('Discord in the family, especially with the father', 'परिवार में, विशेषकर पिता से मनमुटाव')], [T('Delays in marriage', 'विवाह में देरी')],
      [T('Health worries of the father or elders', 'पिता या बड़ों के स्वास्थ्य की चिंता')], [T('Ancestors appearing in dreams', 'स्वप्न में पूर्वजों का दिखना')],
    ].map(([t]) => ({ text: t })))}<p class="muted small">${T('These are traditional beliefs to reflect on, not diagnoses. Many people with these combinations live happy, successful lives.', 'ये चिंतन के लिए पारंपरिक मान्यताएँ हैं, निदान नहीं। ऐसे योग वाले कई लोग सुखी और सफल जीवन जीते हैं।')}</p></div>`;
    const R = (titleEn, titleHi, items, icon) => `<div class="rem-tier"><h4><span>${icon}</span>${T(titleEn, titleHi)}</h4>${li(items.map(([en, h]) => ({ text: T(en, h) })))}</div>`;
    const remedies = `<div class="card"><h3>${bi('Remedies (Pitra Dosh Nivaran)', 'पितृ दोष निवारण उपाय')}</h3><div class="rem-grid">
      ${R('Daily', 'प्रतिदिन', [['Offer water (arghya) to the rising Sun', 'उगते सूर्य को जल (अर्घ्य) दें'], ['Touch the feet of parents and elders; serve your father', 'माता-पिता और बड़ों के चरण स्पर्श करें; पिता की सेवा करें'], ['Keep aside a portion of food for crows, cows and dogs', 'भोजन का एक अंश कौवे, गाय और कुत्ते के लिए निकालें']], '☀')}
      ${R('Every Saturday', 'हर शनिवार', [['Offer water and a sesame-oil lamp under a Peepal tree', 'पीपल के वृक्ष पर जल और तिल के तेल का दीपक अर्पित करें'], ['Donate black sesame or food to the needy', 'काले तिल या भोजन का दान करें']], '🌳')}
      ${R('Every Amavasya', 'हर अमावस्या', [['Pitru tarpan with water, black sesame and kusha grass', 'जल, काले तिल और कुशा से पितृ तर्पण'], ['Feed Brahmins or the needy; light a lamp facing south in the evening', 'ब्राह्मण या ज़रूरतमंद को भोजन; संध्या में दक्षिण दिशा में दीपक जलाएँ']], '🌑')}
      ${R('Pitru Paksha (yearly)', 'पितृ पक्ष (वार्षिक)', [[`Shraddha on each ancestor's tithi between ${day(pp.start, tz)} and ${day(pp.end, tz)}`, `${day(pp.start, tz)} से ${day(pp.end, tz)} के बीच पूर्वजों की तिथि पर श्राद्ध`], [`Sarva Pitru Amavasya ${day(pp.end, tz)} — for all ancestors and unknown tithis`, `सर्व पितृ अमावस्या ${day(pp.end, tz)} — सभी पितरों व अज्ञात तिथि के लिए`]], '🪔')}
      ${R('Major rituals (with a qualified priest)', 'विशेष अनुष्ठान (योग्य पुरोहित द्वारा)', [['Narayan Bali and Tripindi Shraddha (e.g. Trimbakeshwar)', 'नारायण बलि और त्रिपिंडी श्राद्ध (जैसे त्र्यंबकेश्वर)'], ['Pind daan at Gaya', 'गया में पिंडदान']], '🕉')}
      ${R('Mantra', 'मंत्र', [['ॐ पितृ देवताभ्यो नमः (Om Pitru Devatabhyo Namah) — 108 times on Amavasya', 'ॐ पितृ देवताभ्यो नमः — अमावस्या को 108 बार'], ['Pitru Gayatri: ॐ पितृगणाय विद्महे जगत धारिणी धीमहि तन्नो पित्रो प्रचोदयात्', 'पितृ गायत्री: ॐ पितृगणाय विद्महे जगत धारिणी धीमहि तन्नो पित्रो प्रचोदयात्']], '📿')}
    </div><p class="muted small">${T('Remedies are devotional and charitable practices — do them with faith and gratitude, never out of fear. No expensive ritual is required for a mild indication.', 'उपाय भक्ति और दान के कर्म हैं — इन्हें आस्था और कृतज्ञता से करें, डर से नहीं। हल्के संकेत के लिए महँगे अनुष्ठान की आवश्यकता नहीं।')}</p></div>`;
    const cal = `<div class="card"><h3>${bi('Pitru Paksha & Amavasya dates', 'पितृ पक्ष व अमावस्या तिथियाँ')}</h3>
      <div class="pp-banner"><div><small>${T('Next Pitru Paksha', 'अगला पितृ पक्ष')}</small><b>${day(pp.start, tz)} → ${day(pp.end, tz)}</b></div><div><small>${T('Sarva Pitru Amavasya', 'सर्व पितृ अमावस्या')}</small><b>${day(pp.end, tz)}</b></div><div><small>${T('Duration', 'अवधि')}</small><b>${pp.days} ${T('days', 'दिन')}</b></div></div>
      <div class="ama-grid">${c.amavasya.map((a) => `<div class="${a.special ? 'sp' : ''}"><b>${day(a.day, tz)}</b><small>${esc(hi() ? a.weekdayHi : a.weekday)}${a.special ? ` · ${T(a.special + ' Amavasya', a.special === 'Somvati' ? 'सोमवती अमावस्या' : 'शनि अमावस्या')}` : ''}</small></div>`).join('')}</div>
      <p class="muted small">${T('Dates use the tithi prevailing in the afternoon (aparahna) in your birth timezone. Regional panchangs can differ by a day.', 'तिथियाँ आपके जन्म समय-क्षेत्र में अपराह्न में प्रचलित तिथि से ली गई हैं। क्षेत्रीय पंचांग में एक दिन का अंतर संभव।')}</p></div>`;
    return `${hero}<div class="grid two">${why}${relief}</div>${remedies}<div class="grid two">${cal}${signs}</div>`;
  }

  function stars(n) { return `<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`; }
  function panelRashifal(k) {
    const R = k.rashifal;
    if (!R) return '';
    const mine = R[k.planets.Mo.sign];
    const flags = (r) => [r.sadeSati && badge(T('Sade Sati', 'साढ़ेसाती'), 'bad'), r.dhaiya && badge(T('Shani Dhaiya', 'शनि ढैया'), 'warn'), r.chandrashtama && badge(T('Chandrashtama today', 'आज चंद्राष्टम'), 'warn')].filter(Boolean).join(' ');
    const today = new Date(k.meta.computedAt + k.input.tz * 3600000);
    const dateStr = `${today.getUTCDate()} ${(hi() ? MON_HI : MON)[today.getUTCMonth()]} ${today.getUTCFullYear()}`;
    const hero = `<div class="card rf-hero"><div class="rf-glyph">${mine.glyph}︎</div><div class="rf-body">
      <p class="eyebrow">${T('Your Moon sign', 'आपकी चंद्र राशि')} · ${dateStr}</p><h3>${bi(`Rashifal — ${mine.en}`, `राशिफल — ${mine.hi}`)}</h3>
      <div class="rf-scores"><div><small>${T('Today', 'आज')}</small>${stars(mine.day)}</div><div><small>${T('This period', 'यह अवधि')}</small>${stars(mine.period)}</div><div><small>${T('Lucky colour', 'शुभ रंग')}</small><b>${esc(hi() ? mine.lucky.colorHi : mine.lucky.color)}</b></div><div><small>${T('Lucky number', 'शुभ अंक')}</small><b>${mine.lucky.number}</b></div></div>
      <p class="rf-today">${esc(hi() ? mine.today.hi : mine.today.en)}</p>
      ${li([{ text: hi() ? mine.jupiter.hi : mine.jupiter.en, tone: [2, 5, 7, 9, 11].includes(mine.jupiterHouse) ? 'good' : [4, 8, 12].includes(mine.jupiterHouse) ? 'warn' : 'neutral' }, { text: hi() ? mine.saturn.hi : mine.saturn.en, tone: [3, 6, 11].includes(mine.saturnHouse) ? 'good' : [12, 1, 2, 4, 8].includes(mine.saturnHouse) ? 'bad' : 'neutral' }])}
      <p>${flags(mine)}</p></div></div>`;
    const grid = `<div class="card"><h3>${bi('Rashifal — all 12 Moon signs', 'सभी 12 राशियों का राशिफल')}</h3><div class="rf-grid">${R.map((r) => `<article class="rf-card ${r.sign === mine.sign ? 'me' : ''}">
        <header><span class="rf-g">${r.glyph}︎</span><div><b>${esc(hi() ? r.hi : r.en)}</b><small>${esc(hi() ? r.en : SG[r.sign].sa)}</small></div>${stars(r.day)}</header>
        <p>${esc(hi() ? r.today.hi : r.today.en)}</p>
        <details><summary>${T('Jupiter & Saturn this period', 'इस अवधि गुरु व शनि')}</summary><p class="small">${esc(hi() ? r.jupiter.hi : r.jupiter.en)}</p><p class="small">${esc(hi() ? r.saturn.hi : r.saturn.en)}</p></details>
        <footer>${flags(r)}<span class="small muted">${T('Lucky', 'शुभ')}: ${esc(hi() ? r.lucky.colorHi : r.lucky.color)} · ${r.lucky.number}</span></footer></article>`).join('')}</div>
      <p class="muted small">${T("Computed from today's Moon, Jupiter and Saturn transits counted from each Moon sign (gochar). It applies to everyone of that Moon sign; your personal dasha and ashtakavarga refine it in the Gochar section.", 'आज के चंद्र, गुरु और शनि के गोचर को हर चंद्र राशि से गिनकर निकाला गया। यह उस राशि के सभी लोगों पर लागू होता है; आपकी दशा और अष्टकवर्ग इसे गोचर अनुभाग में और सटीक करते हैं।')}</p></div>`;
    return hero + grid;
  }

  const VICON = { ekadashi: '🪷', purnima: '🌕', amavasya: '🌑', pradosh: '🔱', sankashti: '🐘', vinayaka: '🐘', shivratri: '🕉', ashtami: '🌺', sankranti: '☀', diwali: '🪔', dhanteras: '🪙', narak: '🪔', govardhan: '⛰', bhaidooj: '🤝', holi: '🎨', holika: '🔥', navratri_c: '🔱', navratri_s: '🔱', mahaashtami: '🌺', navami: '🌺', dussehra: '🏹', rakhi: '🧵', janmashtami: '🦚', ganesh: '🐘', anant: '🐘', mahashivratri: '🕉', makar: '🪁', lohri: '🔥', chhath: '🌅', ramnavami: '🏹', hanuman: '🙏', akshaya: '✨', buddha: '☸', guru: '🙏', nagpanchami: '🐍', vasant: '🌼', sharadpurnima: '🌕', karwa: '🌙', kartikpurnima: '🪔' };
  function panelVrat(k) {
    const V = k.vrat || [], tz = k.input.tz;
    if (!V.length) return '';
    const byMonth = {};
    for (const v of V) { const d = new Date(v.day + tz * 3600000 + 12 * 3600000); const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`; (byMonth[key] = byMonth[key] || { label: `${(hi() ? MON_HI : MON)[d.getUTCMonth()]} ${d.getUTCFullYear()}`, items: [] }).items.push({ ...v, d }); }
    const pp = k.pitra?.calendar?.pitruPaksha;
    return `<div class="card"><h3>${bi('Vrat & Festival Calendar', 'व्रत एवं त्योहार कैलेंडर')}</h3>
      <p class="muted">${T('Fasts and observances for the next 60 days, computed from the tithi at its traditional observance time (sunrise for Ekadashi, dusk for Pradosh, moonrise for Sankashti, midnight for Shivratri).', 'अगले 60 दिनों के व्रत और पर्व — पारंपरिक समय की तिथि से गणना (एकादशी सूर्योदय, प्रदोष संध्या, संकष्टी चंद्रोदय, शिवरात्रि मध्यरात्रि)।')}</p>
      ${Object.values(byMonth).map((m) => `<h4 class="vr-month">${esc(m.label)}</h4><div class="vr-list">${m.items.map((v) => `<div class="vr-item vr-${v.key}${v.festival ? ' vr-fest' : ''}"><div class="vr-date"><b>${v.d.getUTCDate()}</b><small>${esc((hi() ? v.weekdayHi : v.weekday).slice(0, hi() ? 6 : 3))}</small></div><span class="vr-ic" aria-hidden="true">${VICON[v.key] || '•'}</span><div class="vr-body"><b>${esc(hi() ? v.hi : v.en)}</b><small>${esc(hi() ? v.noteHi : v.note)}${v.tithi ? ` · ${esc(hi() ? v.tithiHi : v.tithi)}` : v.masa ? ` · ${esc(hi() ? v.masaHi : v.masa)}` : ''}</small></div></div>`).join('')}</div>`).join('')}
      ${(k.festivals || []).length ? `<h4 class="vr-month">${T('Major festivals — next 12 months', 'प्रमुख त्योहार — अगले 12 महीने')}</h4><div class="fest-grid">${k.festivals.map((f) => { const d = new Date(f.day + tz * 3600000 + 12 * 3600000); return `<div class="fest-card"><span class="fest-ic" aria-hidden="true">${VICON[f.key] || '✨'}</span><div><b>${esc(hi() ? f.hi : f.en)}</b><small>${d.getUTCDate()} ${(hi() ? MON_HI : MON)[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${esc(hi() ? f.weekdayHi : f.weekday)}</small></div></div>`; }).join('')}</div><p class="muted small">${T('Computed every time from the Sun and Moon (lunar month + tithi + traditional observance time) — no year is hardcoded, so future years work automatically.', 'हर बार सूर्य-चंद्र की स्थिति (चंद्र मास + तिथि + पारंपरिक समय) से गणना — कोई वर्ष पहले से लिखा नहीं है, इसलिए आगे के वर्ष अपने आप सही आते हैं।')}</p>` : ''}
      ${pp ? `<div class="pp-banner small-banner"><div><small>${T('Next Pitru Paksha', 'अगला पितृ पक्ष')}</small><b>${day(pp.start, tz)} → ${day(pp.end, tz)}</b></div></div>` : ''}
      <p class="muted small">${T('Regional calendars (Amanta / Purnimanta, Smarta / Vaishnava) can shift an observance by a day — confirm with your local panchang or temple.', 'क्षेत्रीय पंचांग (अमांत/पूर्णिमांत, स्मार्त/वैष्णव) में व्रत एक दिन आगे-पीछे हो सकता है — स्थानीय पंचांग या मंदिर से पुष्टि करें।')}</p></div>`;
  }

  return { panelPitra, panelRashifal, panelVrat };
}
