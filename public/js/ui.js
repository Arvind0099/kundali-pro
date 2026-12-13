// Shared UI pieces: stroke icon set, grouped section navigation (sidebar), Telegram mark.
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const ICONS = {
  explore: svg('<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>'),
  overview: svg('<rect x="3" y="3" width="7" height="9" rx="1.6"/><rect x="14" y="3" width="7" height="5" rx="1.6"/><rect x="14" y="12" width="7" height="9" rx="1.6"/><rect x="3" y="16" width="7" height="5" rx="1.6"/>'),
  year: svg('<rect x="3" y="5" width="18" height="16" rx="2.2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m12 12.6.9 1.9 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>'),
  life: svg('<path d="M2.5 4.5h6a3.5 3.5 0 0 1 3.5 3.5v12a2.6 2.6 0 0 0-2.6-2.6H2.5z"/><path d="M21.5 4.5h-6A3.5 3.5 0 0 0 12 8v12a2.6 2.6 0 0 1 2.6-2.6h6.9z"/>'),
  charts: svg('<rect x="3" y="3" width="18" height="18" rx="1.6"/><path d="m3 3 18 18M21 3 3 21M12 3l9 9-9 9-9-9z"/>'),
  planets: svg('<circle cx="12" cy="12" r="4.2"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-22 12 12)"/>'),
  panchang: svg('<circle cx="8.5" cy="8.5" r="3.4"/><path d="M8.5 1.8v1.4M8.5 13.8v1.4M1.8 8.5h1.4M13.8 8.5h1.4M3.8 3.8l1 1M12.2 12.2l1 1M3.8 13.2l1-1M12.2 4.8l1-1"/><path d="M21 16.2a5 5 0 1 1-5.8-5.6 3.9 3.9 0 0 0 5.8 5.6z"/>'),
  dasha: svg('<path d="M6 2.5h12M6 21.5h12M7 2.5c0 5 10 5.6 10 9.5s-10 4.5-10 9.5M17 2.5c0 5-10 5.6-10 9.5s10 4.5 10 9.5"/>'),
  doshas: svg('<path d="M12 2.5 4.5 5.4v6c0 4.8 3.2 8.8 7.5 10.1 4.3-1.3 7.5-5.3 7.5-10.1v-6z"/><path d="M12 8v4.4M12 16h.01"/>'),
  yogas: svg('<path d="M12 3l1.8 4.6 4.7 1.9-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.9z"/><path d="m19 14.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7zM5 15.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/>'),
  av: svg('<path d="M3.5 3.5v17h17"/><rect x="7" y="12" width="3" height="6" rx=".6"/><rect x="12" y="8" width="3" height="10" rx=".6"/><rect x="17" y="5" width="3" height="13" rx=".6"/>'),
  strength: svg('<path d="M3.5 17.5a8.5 8.5 0 1 1 17 0"/><path d="m12 14 4.2-5"/><circle cx="12" cy="14.2" r="1.7"/>'),
  jaimini: svg('<path d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19.2 19H4.8z"/><path d="M5 22h14"/>'),
  kp: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>'),
  adv: svg('<path d="m12 2.5 9.5 4.8-9.5 4.8-9.5-4.8z"/><path d="m2.5 12 9.5 4.8 9.5-4.8M2.5 16.7l9.5 4.8 9.5-4.8"/>'),
  transit: svg('<path d="M20.5 12a8.5 8.5 0 0 1-14.6 5.9L3.5 15.5M3.5 12A8.5 8.5 0 0 1 18.1 6.1l2.4 2.4"/><path d="M20.5 3.5v5h-5M3.5 20.5v-5h5"/>'),
  remedies: svg('<path d="M6.5 3.5h11l4 5.5L12 20.5 2.5 9z"/><path d="M2.5 9h19M9.8 3.5 8 9l4 11.5L16 9l-1.8-5.5"/>'),
  lk: svg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-12A1.5 1.5 0 0 1 5 19.5z"/><path d="M5 18a2 2 0 0 1 2-2h12.5"/><path d="M10 3v7l2-1.4 2 1.4V3"/>'),
  predictions: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  pitra: svg('<path d="M3.5 14h17a8.5 7 0 0 1-17 0z"/><path d="M12 3.2c1.9 2.1 2.5 3.5 2.5 4.8a2.5 2.5 0 0 1-5 0c0-1.3.6-2.7 2.5-4.8z"/><path d="M8 21h8"/>'),
  rashifal: svg('<circle cx="12" cy="12" r="9"/><path d="m12 6.8 1.55 3.3 3.6.42-2.66 2.45.72 3.56L12 14.8l-3.2 1.73.72-3.56L6.85 10.5l3.6-.42z"/>'),
  vrat: svg('<rect x="3" y="5" width="18" height="16" rx="2.2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m8.8 15.2 2.1 2.1 4.3-4.3"/>'),
  chevL: svg('<path d="m14.5 6-6 6 6 6"/>'),
  chevR: svg('<path d="m9.5 6 6 6-6 6"/>'),
  chevD: svg('<path d="m6 9.5 6 6 6-6"/>'),
  // actions / chrome
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>'),
  edit: svg('<path d="M4 20h4.2L19.3 8.9a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/><path d="m13.6 6.2 4.2 4.2"/>'),
  share: svg('<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.3 10.8 7.4-4.1M8.3 13.2l7.4 4.1"/>'),
  download: svg('<path d="M12 3.5v11.5M7 10.5l5 5 5-5M4 20.5h16"/>'),
  report: svg('<path d="M14 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V9z"/><path d="M14 3v6h6M8.5 13.5h7M8.5 17h4.5"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  sidebar: svg('<rect x="3" y="4" width="18" height="16" rx="2.4"/><path d="M9 4v16M14.5 10l-2 2 2 2"/>'),
  sidebarOpen: svg('<rect x="3" y="4" width="18" height="16" rx="2.4"/><path d="M9 4v16M12.5 10l2 2-2 2"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  copy: svg('<rect x="8" y="8" width="12.5" height="12.5" rx="2.2"/><path d="M15.8 8V5.7a2.2 2.2 0 0 0-2.2-2.2H5.7a2.2 2.2 0 0 0-2.2 2.2v7.9a2.2 2.2 0 0 0 2.2 2.2H8"/>'),
  check: svg('<path d="m4.5 12.5 5 5 10-11"/>'),
  sun: svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>'),
  moon: svg('<path d="M20.5 14.6A8.5 8.5 0 1 1 9.4 3.5a6.6 6.6 0 0 0 11.1 11.1z"/>'),
  external: svg('<path d="M14 4h6v6M20 4l-9 9M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>'),
};

// Official-style Telegram mark (blue disc + white paper plane).
export const TG_ICON = `<svg class="tg-ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><defs><linearGradient id="tgGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37BBFE"/><stop offset="1" stop-color="#007DBB"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="url(#tgGrad)"/><path fill="#fff" d="M5.43 11.87c3.5-1.52 5.83-2.53 7-3.02 3.33-1.39 4.03-1.63 4.48-1.64.1 0 .32.02.46.14.12.1.15.23.17.32.02.1.04.31.02.48-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.91-1.06-.7-1.66-1.13-2.69-1.81-1.19-.78-.42-1.21.26-1.92.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.11.02-1.79 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.86-.44-.75-.24-1.35-.37-1.3-.79.03-.22.33-.44.9-.66z"/></svg>`;

export const CREDIT_HANDLE = 'N4pst3rX';
export const CREDIT_URL = 'https://t.me/N4pst3rX';
export const creditHTML = (label = 'Crafted by') => `<span class="credit-label">${label}</span><a class="tg-credit" href="${CREDIT_URL}" target="_blank" rel="noopener noreferrer" aria-label="@${CREDIT_HANDLE} on Telegram">${TG_ICON}<span>@${CREDIT_HANDLE}</span></a>`;

export const NAV_GROUPS = [
  ['start', 'Start here', 'शुरुआत', ['explore', 'overview']],
  ['chart', 'Your chart', 'आपकी कुंडली', ['charts', 'planets', 'panchang', 'av', 'strength']],
  ['timing', 'Timing', 'समय', ['dasha', 'year', 'transit']],
  ['daily', 'Daily & calendar', 'दैनिक व पंचांग', ['rashifal', 'vrat']],
  ['readings', 'Readings', 'फलादेश', ['life', 'predictions', 'yogas', 'doshas', 'pitra']],
  ['systems', 'Other systems', 'अन्य पद्धतियाँ', ['jaimini', 'kp', 'lk', 'adv']],
  ['guidance', 'Guidance', 'मार्गदर्शन', ['remedies']],
];

export const PANEL_INFO = {
  explore: ['A guided tour of your chart — the best place to start.', 'आपकी कुंडली की निर्देशित यात्रा — यहीं से शुरू करें।'],
  overview: ['Your key placements, running dasha, doshas and life areas at a glance.', 'मुख्य ग्रह स्थिति, चल रही दशा, दोष और जीवन क्षेत्र एक नज़र में।'],
  charts: ['All 16 divisional charts (D1–D60) — click any chart for its meaning and a large view.', 'सभी 16 वर्ग कुंडलियाँ (D1–D60) — अर्थ और बड़े दृश्य के लिए किसी पर क्लिक करें।'],
  planets: ['Exact planetary positions, house-by-house analysis, aspects and planetary friendships.', 'ग्रहों की सटीक स्थिति, भाव विश्लेषण, दृष्टि और ग्रह मैत्री।'],
  panchang: ['Tithi, nakshatra, yoga, karana and the Avakhada chakra of your birth moment.', 'जन्म क्षण की तिथि, नक्षत्र, योग, करण और अवकहडा चक्र।'],
  av: ['Ashtakavarga points — which houses and transits support you.', 'अष्टकवर्ग बिंदु — कौन से भाव और गोचर आपके पक्ष में हैं।'],
  strength: ['Shadbala, Vimshopaka, avasthas and house strength.', 'षड्बल, विंशोपक, अवस्थाएँ और भाव बल।'],
  dasha: ['Vimshottari, Yogini, Ashtottari and Chara dasha timelines with practical guidance.', 'विंशोत्तरी, योगिनी, अष्टोत्तरी और चर दशा — व्यावहारिक मार्गदर्शन सहित।'],
  year: ['Varshphal — this year of your life, month by month.', 'वर्षफल — आपके जीवन का यह वर्ष, महीने-दर-महीने।'],
  transit: ["Today's planetary transits from your Moon, Tara Bala and auspicious days.", 'आपकी चंद्र राशि से आज का गोचर, तारा बल और शुभ दिन।'],
  rashifal: ["Today's horoscope for all 12 Moon signs, with Jupiter and Saturn trends.", 'सभी 12 राशियों का आज का राशिफल, गुरु व शनि के रुझान सहित।'],
  vrat: ['Diwali, Holi, Navratri and all major festivals for 12 months, plus named Ekadashis and monthly vrats.', 'दिवाली, होली, नवरात्रि सहित 12 महीनों के प्रमुख त्योहार, नामयुक्त एकादशी और मासिक व्रत।'],
  life: ['Career, marriage, wealth, health and life phases in detail.', 'करियर, विवाह, धन, स्वास्थ्य और जीवन के चरण विस्तार से।'],
  predictions: ['Lagna, Rashi, Nakshatra, planet-in-house and house-lord results.', 'लग्न, राशि, नक्षत्र, भावगत ग्रह और भावेश फल।'],
  yogas: ['Raja, Dhana, Nabhasa and other yogas found in your chart.', 'आपकी कुंडली में राज, धन, नाभस और अन्य योग।'],
  doshas: ['Mangal, Kaal Sarp, Sade Sati and other doshas with cancellations and remedies.', 'मंगल, काल सर्प, साढ़ेसाती और अन्य दोष — भंग व उपाय सहित।'],
  pitra: ['Ancestral (Pitra) dosha: factors, protection, timing, remedies and Pitru Paksha dates.', 'पितृ दोष: कारण, रक्षा, समय, उपाय और पितृ पक्ष की तिथियाँ।'],
  jaimini: ['Chara karakas, Arudha padas, Argala and sign aspects.', 'चर कारक, आरूढ़ पद, अर्गला और राशि दृष्टि।'],
  kp: ['Krishnamurti Paddhati: cusps, sub-lords, significators and ruling planets.', 'कृष्णमूर्ति पद्धति: भाव संधि, उप-स्वामी, कारक और शासक ग्रह।'],
  lk: ['Lal Kitab chart, karmic debts (rin) and simple remedies.', 'लाल किताब कुंडली, ऋण और सरल उपाय।'],
  adv: ['Special lagnas, upagrahas, sensitive points and functional nature.', 'विशेष लग्न, उपग्रह, संवेदनशील बिंदु और कार्यात्मक स्वभाव।'],
  remedies: ['Gemstones, mantras, rudraksha, charity and lucky factors.', 'रत्न, मंत्र, रुद्राक्ष, दान और शुभ तत्व।'],
};
export function panelHeadHTML(id, en, hiL, isHi) {
  const info = PANEL_INFO[id];
  return `<header class="panel-head notr"><span class="ph-ic">${ICONS[id] || ICONS.info}</span><div><h2>${escH(isHi ? hiL : en)}${isHi ? '' : ` <small>${escH(hiL)}</small>`}</h2>${info ? `<p>${escH(isHi ? info[1] : info[0])}</p>` : ''}</div></header>`;
}

export const NAV_ORDER = NAV_GROUPS.flatMap((g) => g[3]);

const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// tabs: [[id, en, hi, fn], ...]; label(id) returns { main, sub } in the current language.
export function sideNavHTML(tabs, active, isHi) {
  const byId = Object.fromEntries(tabs.map((t) => [t[0], t]));
  const used = new Set();
  const btn = (id) => {
    const t = byId[id]; if (!t) return '';
    used.add(id);
    const [, en, hiL] = t;
    const main = isHi ? hiL : en, sub = isHi ? en : hiL;
    return `<button role="tab" id="tab-${id}" aria-controls="p-${id}" aria-selected="${active === id}" tabindex="${active === id ? 0 : -1}" data-tab="${id}" class="${active === id ? 'on' : ''}" title="${escH(main)}" data-search="${escH(`${id} ${en} ${hiL}`.toLowerCase())}"><span class="ic">${ICONS[id] || ICONS.info}</span><span class="lbl"><b>${escH(main)}</b><small>${escH(sub)}</small></span></button>`;
  };
  let html = NAV_GROUPS.map(([gid, en, hiL, ids]) => `<div class="sn-group" data-group="${gid}"><p class="sn-gtitle">${escH(isHi ? hiL : en)}</p>${ids.map(btn).join('')}</div>`).join('');
  const rest = tabs.filter((t) => !used.has(t[0]));
  if (rest.length) html += `<div class="sn-group" data-group="more"><p class="sn-gtitle">${isHi ? 'और' : 'More'}</p>${rest.map((t) => btn(t[0])).join('')}</div>`;
  return `<aside class="sidenav notr" id="sideNav" aria-label="${isHi ? 'कुंडली अनुभाग' : 'Kundali sections'}">
    <div class="sn-head"><span class="sn-title">${isHi ? 'अनुभाग' : 'Sections'}</span>
      <button type="button" class="sn-toggle" id="navToggle" aria-controls="sideNav" aria-expanded="true" title="${isHi ? 'साइडबार छुपाएँ' : 'Collapse sidebar'}"><span class="when-open">${ICONS.sidebar}</span><span class="when-closed">${ICONS.sidebarOpen}</span></button>
      <button type="button" class="sn-close" id="navClose" aria-label="${isHi ? 'बंद करें' : 'Close sections'}">${ICONS.close}</button></div>
    <div class="sn-search">${ICONS.search}<input id="sectionSearch" type="search" autocomplete="off" placeholder="${isHi ? 'अनुभाग खोजें…' : 'Find a section…'}" aria-label="${isHi ? 'अनुभाग खोजें' : 'Find a section'}"><kbd>/</kbd></div>
    <nav class="tabs" role="tablist" aria-orientation="vertical" aria-label="${isHi ? 'कुंडली अनुभाग' : 'Kundali sections'}">${html}<p class="sn-empty" hidden>${isHi ? 'कोई अनुभाग नहीं मिला' : 'No matching section'}</p></nav>
  </aside>`;
}

export function mobileBarHTML(tabs, active, isHi) {
  const order = NAV_ORDER.filter((id) => tabs.some((t) => t[0] === id));
  const t = tabs.find((x) => x[0] === active) || tabs[0];
  const pos = order.indexOf(t[0]) + 1;
  return `<div class="sn-mobilebar notr" role="navigation" aria-label="${isHi ? 'अनुभाग' : 'Sections'}">
    <button type="button" class="snm-step" id="navPrev" aria-label="${isHi ? 'पिछला अनुभाग' : 'Previous section'}">${ICONS.chevL}</button>
    <button type="button" class="snm-main" id="navOpen" aria-controls="sideNav" aria-expanded="false" aria-label="${isHi ? 'सभी अनुभाग देखें' : 'Show all sections'}"><span class="ic">${ICONS[t[0]] || ICONS.info}</span><span class="lbl"><small id="navPos">${isHi ? `अनुभाग ${pos} / ${order.length}` : `Section ${pos} / ${order.length}`}</small><b id="navCurrent">${escH(isHi ? t[2] : t[1])}</b></span><span class="snm-caret">${ICONS.chevD}</span></button>
    <button type="button" class="snm-step" id="navNext" aria-label="${isHi ? 'अगला अनुभाग' : 'Next section'}">${ICONS.chevR}</button>
  </div>`;
}

// Live filter of the sidebar list. Returns the first visible tab id (for Enter).
export function filterNav(root, q) {
  const query = q.trim().toLowerCase();
  let first = null, any = false;
  root.querySelectorAll('.sn-group').forEach((g) => {
    let visible = 0;
    g.querySelectorAll('button[data-tab]').forEach((b) => {
      const ok = !query || b.dataset.search.includes(query);
      b.hidden = !ok;
      if (ok) { visible++; if (!first) first = b.dataset.tab; }
    });
    g.hidden = !visible; if (visible) any = true;
  });
  const empty = root.querySelector('.sn-empty'); if (empty) empty.hidden = any;
  return first;
}
