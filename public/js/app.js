import { explorer, houseDetail, sensitivity } from './explorer.js';
import { logo } from './report-theme.js';
import { computeKundali, computeMatch, varshphal, vimSub, dashaGuide, vargaInsight, VARGA_INFO, constants as K } from './engine.js';
import { HI as DICT } from './i18n.js';
import { LAGNA_HI, RASHI_HI, NAK_HI, HOUSE_HI, KS_HI, PH_HI } from './texts_hi.js';
import { setHelpers, guideHTML, dashaExtras, sookshmaHTML, yogaExtras, avExtras, transitExtras, predictionExtras, strengthExtras, panelKP, panelAdvanced, panelLK, gocharDeep, jaiminiExtras, bhavaBalaHTML, chhidraHTML, patyayiniHTML, poruthamHTML } from './panels_extra.js';
import { northChart, southChart, zodiacWheel, timeline, gauge, radar, moonPhase, nodeAxis, hbars, vbars, donut, esc } from './charts.js';
import { CITIES } from './cities.js';
import { attachExplainers, avakhadaHi, AVK_FIELDS } from './explain.js';
import { ICONS, sideNavHTML, mobileBarHTML, filterNav, creditHTML, panelHeadHTML, NAV_ORDER } from './ui.js';
import { panelsMore } from './panels_more.js';
import { initZoom, markZoomables } from './zoom.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};
const PL = K.PLANETS, SG = K.SIGNS, NK = K.NAKSHATRAS, IDS = K.PLANET_IDS, SEVEN = K.SEVEN;
const state = { navCollapsed: store.get('kp.nav', false), xpOpen: store.get('kp.xp', false), lang: store.get('kp.lang', 'en'), style: store.get('kp.style', 'north'), k: null, varga: 'D1', tab: 'explore', match: null };

// ---------------- formatting ----------------
const hi = () => state.lang === 'hi';
const pName = (p) => (hi() ? PL[p].hi : PL[p].en);
const pShort = (p) => (hi() ? PL[p].shortHi : PL[p].short);
const sName = (s) => (hi() ? SG[s].hi : SG[s].en);
const sFull = (s) => (hi() ? SG[s].hi : `${SG[s].en} · ${SG[s].sa}`);
const nName = (i) => (hi() ? NK[i].hi : NK[i].en);
const pad = (n) => String(n).padStart(2, '0');
const dms = (deg) => { const d = Math.floor(deg); const mf = (deg - d) * 60; const m = Math.floor(mf); const s = Math.floor((mf - m) * 60); return `${d}°${pad(m)}′${pad(s)}″`; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tzOf = () => state.k?.input.tz ?? 5.5;
const L = (ms, tz = tzOf()) => new Date(ms + tz * 3600000);
const fDate = (ms, tz) => { if (ms == null) return '—'; const d = L(ms, tz); return `${pad(d.getUTCDate())} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const fTime = (ms, tz) => { if (ms == null) return '—'; const d = L(ms, tz); let h = d.getUTCHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${pad(d.getUTCMinutes())} ${ap}`; };
const fDT = (ms, tz) => (ms == null ? '—' : `${fDate(ms, tz)}, ${fTime(ms, tz)}`);
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const tzLabel = (tz) => { const s = tz < 0 ? '-' : '+'; const a = Math.abs(tz); return `UTC${s}${Math.floor(a)}:${pad(Math.round((a % 1) * 60))}`; };
const pchip = (p) => `<span class="pchip" style="--pc:${PL[p].color}">${PL[p].glyph} ${esc(pName(p))}</span>`;
const badge = (t, tone = '') => `<span class="badge ${tone}">${esc(t)}</span>`;
const bi = (en, h) => `<span class="bi" data-k="${esc(en)}">${hi() ? `${esc(h)} <span class="hi en">${esc(en)}</span>` : `${esc(en)} <span class="hi">${esc(h)}</span>`}</span>`;
const HI_ORD = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const HI_ORDN = ['पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ', 'छठा', 'सातवाँ', 'आठवाँ', 'नौवाँ', 'दसवाँ', 'ग्यारहवाँ', 'बारहवाँ'];
const ARUDHA_MEAN = [['Your public image, reputation and status', 'आपकी सार्वजनिक छवि, प्रतिष्ठा और पद'], ['How your wealth appears to others', 'दूसरों को आपका धन कैसा दिखता है'], ['Image of your courage, efforts and siblings', 'पराक्रम, प्रयास और भाई-बहनों की छवि'], ['Home, vehicles and property as seen', 'घर, वाहन और संपत्ति की छवि'], ['Children, followers and fame of your intellect', 'संतान, अनुयायी और बुद्धि की ख्याति'], ['Enemies, disputes and illness as they manifest', 'शत्रु, विवाद और रोग कैसे प्रकट होते हैं'], ['Business partners and public dealings', 'व्यापारिक साझेदार और सार्वजनिक व्यवहार'], ['Hidden matters and chronic troubles', 'गुप्त बातें और दीर्घकालीन कष्ट'], ['Fortune, father and dharma as seen', 'भाग्य, पिता और धर्म की छवि'], ['How your career and status are seen', 'आपका करियर और पद कैसा दिखता है'], ['Gains, income sources and network', 'लाभ, आय के स्रोत और मित्र-मंडली'], ['Upapada — marriage and the spouse\'s family', 'उपपद — विवाह और ससुराल']];
const sAbbr = (s) => (hi() ? SG[s].hi : SG[s].en.slice(0, 3));
const t = (s) => (hi() && DICT[s]) || s;
const SEGM = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('hi', { granularity: 'grapheme' }) : null;
const YONI_HI = { Horse: 'अश्व', Elephant: 'गज', Sheep: 'मेष', Serpent: 'सर्प', Dog: 'श्वान', Cat: 'मार्जार', Rat: 'मूषक', Cow: 'गौ', Buffalo: 'महिष', Tiger: 'व्याघ्र', Deer: 'मृग', Monkey: 'वानर', Mongoose: 'नकुल', Lion: 'सिंह' };
const yoniHi = (y) => y.replace(/^(\w+)/, (m) => YONI_HI[m] || m).replace('(Male)', '(पुरुष)').replace('(Female)', '(स्त्री)');
const gslice = (s, n) => (SEGM ? [...SEGM.segment(s)].slice(0, n).map((x) => x.segment).join('') : s.slice(0, n));
const yrs = (ms) => (ms / (365.2425 * 86400000));

// ---------------- timezone ----------------
function offsetAt(timeZone, utcMs) {
  const dtf = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - utcMs) / 3600000;
}
function tzOffset(timeZone, date, time) {
  try {
    const [y, m, d] = date.split('-').map(Number); const [hh, mm] = (time || '12:00').split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm);
    const o1 = offsetAt(timeZone, guess);
    return Math.round(offsetAt(timeZone, guess - o1 * 3600000) * 10000) / 10000;
  } catch { return null; }
}

// ---------------- person form ----------------
function personForm(id, { title = '', compact = false, gender = true } = {}) {
  return `<form class="pform ${compact ? 'compact' : ''}" id="${id}" autocomplete="off" novalidate>
    ${title ? `<h3 class="pf-title">${title}</h3>` : ''}
    <div class="row2">
      <label class="fld"><span>Full name <i class="hi">नाम</i></span><input name="name" placeholder="e.g. Aarav Sharma" maxlength="60"></label>
      ${gender ? `<label class="fld"><span>Gender <i class="hi">लिंग</i></span><select name="gender"><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></label>` : ''}
    </div>
    <div class="row2">
      <label class="fld"><span>Date of birth <i class="hi">जन्म तिथि</i></span><input name="date" type="date" required min="1800-01-01" max="2100-12-31"></label>
      <label class="fld"><span>Time of birth <i class="hi">जन्म समय</i></span><input name="time" type="time" step="1" required></label>
    </div>
    <label class="fld place"><span>Place of birth <i class="hi">जन्म स्थान</i></span>
      <input name="place" placeholder="Start typing a city… (e.g. Varanasi)" required role="combobox" aria-autocomplete="list" aria-expanded="false">
      <ul class="suggest" role="listbox" hidden></ul>
      <small class="placeinfo"></small>
    </label>
    <details class="adv"><summary>Advanced: coordinates, timezone, ayanamsa</summary>
      <div class="row3">
        <label class="fld"><span>Latitude</span><input name="lat" type="number" step="any" min="-66.5" max="66.5" placeholder="28.6139"></label>
        <label class="fld"><span>Longitude</span><input name="lon" type="number" step="any" min="-180" max="180" placeholder="77.2090"></label>
        <label class="fld"><span>UTC offset (h)</span><input name="tz" type="number" step="any" min="-14" max="14" placeholder="5.5"></label>
      </div>
      <div class="row3">
        <label class="fld"><span>Timezone</span><input name="tzName" placeholder="Asia/Kolkata"></label>
        <label class="fld"><span>Ayanamsa</span><select name="ayanamsa"><option value="lahiri">Lahiri (Chitrapaksha)</option><option value="kp">Krishnamurti (KP)</option><option value="raman">B.V. Raman</option></select></label>
        <label class="fld"><span>Rahu/Ketu</span><select name="node"><option value="mean">Mean Node</option><option value="true">True Node</option></select></label>
      </div>
    </details>
    <p class="ferr" role="alert"></p>
  </form>`;
}

function readForm(f) {
  const v = Object.fromEntries(new FormData(f).entries());
  const err = (m) => { $('.ferr', f).textContent = m; return null; };
  $('.ferr', f).textContent = '';
  if (!v.date) return err('Please enter the date of birth.');
  if (!f.checkValidity()) {
    // Name the failing fields; open "Advanced" when one of them is inside it, so the highlight is visible.
    const bad = [...f.elements].filter((el) => el.willValidate && !el.validity.valid);
    const adv = $('details.adv', f);
    if (adv && bad.some((el) => adv.contains(el))) adv.open = true;
    f.reportValidity();
    const label = (el) => el.closest('label')?.querySelector('span')?.firstChild?.textContent.trim() || el.name;
    if (bad.some((el) => (el.name === 'lat' || el.name === 'lon') && (el.validity.rangeUnderflow || el.validity.rangeOverflow))) return err('This place is beyond ±66.5° latitude — house calculation is not possible so close to the poles.');
    return err(`Please check: ${[...new Set(bad.map(label))].join(', ')}.`);
  }
  if (!v.time) return err('Please enter the time of birth (as accurate as possible).');
  if (v.lat === '' || v.lon === '') return err('Please choose the birth place from the suggestions (or enter latitude/longitude under Advanced).');
  if (v.tzName && v.tz === '') { const o = tzOffset(v.tzName, v.date, v.time); if (o != null) v.tz = o; }
  if (v.tz === '' || v.tz == null) return err('Timezone offset is missing — set it under Advanced.');
  return { name: v.name.trim(), gender: v.gender || 'male', date: v.date, time: v.time.length === 5 ? v.time + ':00' : v.time, place: v.place, lat: +v.lat, lon: +v.lon, tz: +v.tz, tzName: v.tzName, ayanamsa: v.ayanamsa || 'lahiri', node: v.node || 'mean' };
}
function fillForm(f, d) {
  for (const [k, v] of Object.entries(d)) { const el = f.elements[k]; if (el && v != null) el.value = k === 'time' ? String(v).slice(0, 8) : v; }
  updatePlaceInfo(f);
}
function updatePlaceInfo(f) {
  const { lat, lon, tz, tzName } = f.elements;
  $('.placeinfo', f).textContent = lat.value && lon.value ? `${(+lat.value).toFixed(4)}°, ${(+lon.value).toFixed(4)}° · ${tzName.value || 'manual'} ${tz.value !== '' ? '(' + tzLabel(+tz.value) + ')' : ''}` : '';
}
function wirePlace(f) {
  const inp = f.elements.place, ul = $('.suggest', f);
  let timer, items = [], active = -1, seq = 0;
  const recalcTz = () => { const { tzName, date, time, tz } = f.elements; if (tzName.value && date.value) { const o = tzOffset(tzName.value, date.value, time.value); if (o != null) tz.value = o; } updatePlaceInfo(f); };
  f.elements.date.addEventListener('change', recalcTz);
  f.elements.time.addEventListener('change', recalcTz);
  f.elements.tzName.addEventListener('change', recalcTz);
  ['lat', 'lon', 'tz'].forEach((n) => f.elements[n].addEventListener('input', () => updatePlaceInfo(f)));
  const close = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); active = -1; };
  const pick = (c) => {
    seq++; clearTimeout(timer);
    inp.value = [c.name, c.admin1, c.country].filter(Boolean).join(', ');
    f.elements.lat.value = c.lat; f.elements.lon.value = c.lon; f.elements.tzName.value = c.timezone || ''; f.elements.tz.value = '';
    recalcTz(); close();
  };
  const render = () => {
    ul.innerHTML = items.map((c, i) => `<li role="option" data-i="${i}" class="${i === active ? 'on' : ''}"><b>${esc(c.name)}</b> <span>${esc([c.admin1, c.country].filter(Boolean).join(', '))}</span><em>${c.lat.toFixed(2)}, ${c.lon.toFixed(2)}</em></li>`).join('');
    ul.hidden = !items.length; inp.setAttribute('aria-expanded', String(!!items.length));
  };
  ul.addEventListener('pointerdown', (e) => { const li = e.target.closest('li'); if (li) { e.preventDefault(); pick(items[+li.dataset.i]); } });
  inp.addEventListener('keydown', (e) => {
    if (ul.hidden) return;
    if (e.key === 'ArrowDown') { active = Math.min(items.length - 1, active + 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); render(); e.preventDefault(); }
    else if (e.key === 'Enter' && active >= 0) { pick(items[active]); e.preventDefault(); }
    else if (e.key === 'Escape') close();
  });
  inp.addEventListener('blur', () => setTimeout(close, 150));
  inp.addEventListener('input', () => {
    f.elements.lat.value = ''; f.elements.lon.value = ''; updatePlaceInfo(f);
    clearTimeout(timer);
    seq++;
    const q = inp.value.trim();
    if (q.length < 2) { items = []; render(); return; }
    const ql = q.toLowerCase();
    const local = CITIES.filter((c) => c.name.toLowerCase().startsWith(ql)).slice(0, 4);
    items = local; active = local.length ? 0 : -1; render();
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const r = await fetch('/api/geo?q=' + encodeURIComponent(q));
        if (!r.ok) throw new Error('geo');
        const j = await r.json();
        if (my !== seq || document.activeElement !== inp) return;
        const seen = new Set(local.map((c) => c.name + c.admin1));
        items = local.concat((j.results || []).filter((c) => !seen.has(c.name + c.admin1))).slice(0, 8);
        active = items.length ? 0 : -1; render();
      } catch { /* offline: keep local */ }
    }, 260);
  });
}

// ---------------- chart helpers ----------------
function planetItem(k, p, { deg = true, vk = 'D1' } = {}) {
  const P = k.planets[p];
  let sup = '';
  if (P.retro && p !== 'Ra' && p !== 'Ke') sup += 'R';
  if (P.combust) sup += 'c';
  const sign = k.vargas[vk]?.planets[p] ?? P.sign;
  if (K.EXALT[p] === sign && p !== 'Ra' && p !== 'Ke') sup += '↑';
  if (K.DEBIL[p] === sign && p !== 'Ra' && p !== 'Ke') sup += '↓';
  return { t: pShort(p) + (deg ? ' ' + Math.floor(P.deg) + '°' : ''), sup, c: PL[p].color, title: `${PL[p].en} ${dms(P.deg)} ${SG[P.sign].en} · ${P.nakName} ${P.pada}${P.retro ? ' · Retrograde' : ''}${P.combust ? ' · Combust' : ''}` };
}
function chartData(k, key) {
  const lag = k.lagna.sign;
  const bySign = Array.from({ length: 12 }, () => []);
  let asc = lag, title = '', center = '';
  if (k.vargas[key]) {
    const v = k.vargas[key];
    asc = v.asc;
    IDS.forEach((p) => bySign[v.planets[p]].push(planetItem(k, p, { deg: key === 'D1', vk: key })));
    title = key === 'D1' ? (hi() ? 'लग्न कुंडली' : 'Lagna Chart (D1)') : `${v.name} (${key})`;
    center = key === 'D1' ? `${SG[asc].en} Lagna ${dms(k.lagna.deg)}` : v.area;
  } else if (key === 'Chalit') {
    IDS.forEach((p) => bySign[(lag + k.planets[p].bhava - 1) % 12].push(planetItem(k, p)));
    title = hi() ? 'चलित कुंडली' : 'Bhava Chalit'; center = 'Sripati bhava madhya';
  } else if (key === 'Moon' || key === 'Sun') {
    asc = k.planets[key === 'Moon' ? 'Mo' : 'Su'].sign;
    IDS.forEach((p) => bySign[k.planets[p].sign].push(planetItem(k, p)));
    title = key === 'Moon' ? (hi() ? 'चन्द्र कुंडली' : 'Chandra Lagna') : (hi() ? 'सूर्य कुंडली' : 'Surya Lagna');
    center = `${SG[asc].en} as 1st house`;
  } else if (key === 'Transit') {
    asc = k.planets.Mo.sign;
    k.transit.planets.forEach((t) => bySign[t.sign].push({ t: pShort(t.id) + ' ' + Math.floor(t.lon % 30) + '°', sup: t.retro && !['Ra', 'Ke'].includes(t.id) ? 'R' : '', c: PL[t.id].color, title: `${PL[t.id].en} now in ${t.signName}` }));
    title = hi() ? 'गोचर (चन्द्र से)' : 'Gochar from Moon'; center = 'Transit · ' + fDate(k.transit.at);
  } else if (key === 'SAV') {
    k.ashtakavarga.sav.forEach((v, s) => bySign[s].push({ t: String(v), c: v >= 28 ? 'var(--good)' : v < 22 ? 'var(--bad)' : 'var(--ink)' }));
    title = hi() ? 'सर्वाष्टकवर्ग' : 'Sarvashtakavarga'; center = 'Total ' + k.ashtakavarga.savTotal;
  } else if (key === 'Arudha') {
    k.jaimini.arudhas.forEach((a) => bySign[a.sign].push({ t: a.code, c: a.code === 'AL' || a.code === 'UL' ? 'var(--accent)' : 'var(--muted)' }));
    title = 'Arudha Padas'; center = 'Jaimini';
  }
  return { asc, bySign, title, center };
}
function renderChart(k, key, opts = {}) {
  const d = chartData(k, key);
  const style = opts.style || state.style;
  const signLabel = (s) => (style === 'north' ? s + 1 : hi() ? SG[s].hi : sAbbr(s));
  if (style === 'south') return southChart({ asc: d.asc, items: d.bySign, title: d.title, center: opts.center === false ? '' : d.center, signLabel });
  const items = Array.from({ length: 12 }, (_, h) => d.bySign[(d.asc + h) % 12]);
  return northChart({ asc: d.asc, items, title: d.title, signLabel });
}
const chartCard = (k, key, extra = '') => { const d = chartData(k, key); return `<figure class="card chartcard"><figcaption>${esc(d.title)}<small>${esc(d.center)}</small></figcaption>${renderChart(k, key)}${extra}</figure>`; };

// ---------------- panels ----------------
function panelOverview(k) {
  const P = k.planets, pan = k.panchang;
  const cur = k.dasha.current.vimshottari;
  const ds = k.doshas;
  const doshaChips = [
    ['Mangal', ds.mangal.present ? (ds.mangal.cancellations.length ? 'Cancelled' : ds.mangal.level) : 'No', ds.mangal.present && !ds.mangal.cancellations.length ? 'bad' : ds.mangal.present ? 'warn' : 'good'],
    ['Kaal Sarp', ds.kaalsarp.level, ds.kaalsarp.full ? 'bad' : ds.kaalsarp.partial ? 'warn' : 'good'],
    ['Sade Sati', ds.sadesati.current ? ds.sadesati.current.phase.split(' (')[0] : 'Not running', ds.sadesati.present ? 'bad' : ds.sadesati.current ? 'warn' : 'good'],
    ...ds.others.map((o) => [o.name.replace(/ (Dosha|Yoga|Nakshatra)$/, ''), o.present ? o.level : 'No', o.present ? (o.level === 'High' ? 'bad' : 'warn') : 'good']),
  ];
  const wheel = zodiacWheel({
    asc: k.lagna.lon, planets: IDS.map((p) => ({ id: p, lon: P[p].lon, retro: P[p].retro && !['Ra', 'Ke'].includes(p), title: `${PL[p].en}: ${SG[P[p].sign].en} ${dms(P[p].deg)}` })),
    signs: SG.map((s) => ({ glyph: s.glyph, short: hi() ? s.hi : s.en.slice(0, 3).toUpperCase() })), naks: NK.map((n) => (hi() ? gslice(n.hi.split(' ')[0], 3) : n.en.split(' ').map((w) => w.slice(0, 3)).join(' '))),
    planetMeta: PL, label: [`${SG[k.lagna.sign].en} Lagna`, `${dms(k.lagna.deg)}`],
  });
  const el = k.balance.element, q = k.balance.quality;
  const topY = k.yogas.slice().sort((a, b) => (b.strength === 'Strong') - (a.strength === 'Strong')).slice(0, 6);
  return `<div class="grid ov">
    ${chartCard(k, 'D1')}
    ${chartCard(k, 'D9')}
    <div class="card snap"><h3>${bi('Birth Snapshot', 'जन्म विवरण')}</h3><dl class="kv">
      <dt>Lagna</dt><dd>${esc(sFull(k.lagna.sign))} ${dms(k.lagna.deg)}</dd>
      <dt>Rashi (Moon)</dt><dd>${esc(sFull(P.Mo.sign))}</dd>
      <dt>Nakshatra</dt><dd>${esc(hi() ? NK[P.Mo.nakshatra - 1].hi : P.Mo.nakName)} · ${hi() ? 'चरण' : 'pada'} ${P.Mo.pada} <small>(${esc(pName(P.Mo.nakLord))})</small></dd>
      <dt>Sun sign</dt><dd>${esc(sFull(P.Su.sign))}</dd>
      <dt>Tithi</dt><dd>${hi() ? `${pan.tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} ${esc(pan.tithi.hi)}` : `${esc(pan.tithi.paksha)} ${esc(pan.tithi.name)}`}</dd>
      <dt>Yoga · Karana</dt><dd>${esc(hi() ? pan.yoga.hi : pan.yoga.name)} · ${esc(hi() ? pan.karana.hi : pan.karana.name)}</dd>
      <dt>Vara</dt><dd>${hi() ? esc(pan.vara.hi) : `${esc(pan.vara.en)} (${esc(pan.vara.sa)})`}</dd>
      <dt>Name letters</dt><dd><b>${esc(k.avakhada.namakshar)}</b> <small>(${k.avakhada.allSyllables.map(esc).join(', ')})</small></dd>
      <dt>Gana · Nadi · Yoni</dt><dd>${esc(t(k.avakhada.gana))} · ${esc(t(k.avakhada.nadi))} · ${esc(hi() ? yoniHi(k.avakhada.yoni) : k.avakhada.yoni)}</dd>
      <dt>Ayanamsa</dt><dd>${esc(k.meta.ayanamsaName)} ${dms(k.meta.ayanamsa)}</dd>
    </dl></div>
    <div class="card wheelcard"><h3>${bi('Graha Chakra', 'ग्रह चक्र')}</h3>${wheel}</div>
    <div class="card"><h3>${bi('Dosha Summary', 'दोष सारांश')}</h3><div class="dchips">${doshaChips.map(([n, v, t]) => `<div class="dchip t-${t}"><span>${esc(n)}</span><b>${esc(v)}</b></div>`).join('')}</div>
      <button class="link" data-goto="doshas">Full dosha analysis →</button></div>
    <div class="card"><h3>${bi('Running Dasha', 'वर्तमान दशा')}</h3>${dashaNow(k, cur)}<button class="link" data-goto="dasha">What to do in this dasha →</button></div>
    <div class="card"><h3>${bi('Life Areas', 'जीवन क्षेत्र')} <small class="muted">indicative</small></h3>${radar(k.lifeAreas)}</div>
    <div class="card"><h3>${bi('Key Yogas', 'प्रमुख योग')} <small class="muted">${k.yogas.length} found</small></h3>
      <ul class="ylist">${topY.map((y) => `<li><b>${esc(y.name)}</b> ${badge(y.strength, y.strength === 'Strong' ? 'good' : y.strength === 'Weak' ? 'warn' : '')}<br><small>${esc(y.desc.split('. ')[0].replace(/\.$/, ''))}.</small></li>`).join('') || '<li class="muted">No major classical yogas detected.</li>'}</ul>
      <button class="link" data-goto="yogas">All yogas →</button></div>
    <div class="card"><h3>${bi('Element Balance', 'तत्त्व संतुलन')}</h3>
      <div class="donutrow">${donut([{ label: 'Fire', value: el.Fire, color: '#e8590c' }, { label: 'Earth', value: el.Earth, color: '#5c940d' }, { label: 'Air', value: el.Air, color: '#1c7ed6' }, { label: 'Water', value: el.Water, color: '#7048e8' }], { center: 'Tattva' })}
      <ul class="legend"><li><i style="background:#e8590c"></i>Fire (Agni) ${el.Fire}</li><li><i style="background:#5c940d"></i>Earth (Prithvi) ${el.Earth}</li><li><i style="background:#1c7ed6"></i>Air (Vayu) ${el.Air}</li><li><i style="background:#7048e8"></i>Water (Jal) ${el.Water}</li></ul></div>
      ${hbars([{ label: 'Movable (Chara)', value: q.Movable }, { label: 'Fixed (Sthira)', value: q.Fixed, color: 'var(--gold)' }, { label: 'Dual (Dwiswabhava)', value: q.Dual, color: 'var(--maroon)' }], { max: 8 })}
      <small class="muted">Counted for 7 grahas + Lagna.</small></div>
    ${k.varshphal ? `<div class="card"><h3>${bi('This Year', 'इस वर्ष')} <small class="muted">${fDate(k.varshphal.start)} → ${fDate(k.varshphal.end)}</small></h3><p>${badge(k.varshphal.label, toneOf(k.varshphal.label))} <b>${k.varshphal.score}/100</b></p>${hbars(k.varshphal.areas.map((a) => ({ label: esc(a.label), value: a.score, color: `var(--${toneOf(a.rating)})`, text: a.score })), { max: 100 })}<button class="link" data-goto="year">Full Varshphal & monthly forecast →</button></div>` : ''}
    ${k.report ? (() => { const m = k.report.sections.find((x) => x.key === 'marriage'); const c = k.report.sections.find((x) => x.key === 'career'); const nx = m.windows.find((w) => !w.past) || m.windows[m.windows.length - 1]; return `<div class="card"><h3>${bi('Jeevansathi', 'जीवनसाथी')}</h3><p class="small">${esc(m.summary)}</p>${nx ? `<p class="small"><b>${nx.current ? 'Current' : nx.past ? 'Last strong' : 'Next strong'} marriage window:</b> ${fDate(nx.s)} → ${fDate(nx.e)} (${esc(PL[nx.md].en)}–${esc(PL[nx.ad].en)})</p>` : ''}<button class="link" data-goto="life">Marriage & spouse details →</button></div>
    <div class="card"><h3>${bi('Career Snapshot', 'करियर')}</h3><p class="small">${esc(c.summary)}</p><p class="small"><b>Suited fields:</b> ${esc(c.fields.slice(0, 5).join(', '))}</p><button class="link" data-goto="life">Full life report →</button></div>`; })() : ''}
  </div>`;
}
function dashaNow(k, cur) {
  if (!cur.length) return '<p class="muted">Outside computed range.</p>';
  const now = k.meta.computedAt;
  const lbl = hi() ? ['महादशा', 'अंतर्दशा', 'प्रत्यंतर'] : ['Mahadasha', 'Antardasha', 'Pratyantar'];
  return `<div class="dnow">${cur.map((c, i) => { const f = (now - c.s) / (c.e - c.s); return `<div class="dn"><div class="dn-h"><span>${lbl[i]}</span>${pchip(c.lord)}</div><div class="prog"><i style="width:${(f * 100).toFixed(1)}%;background:${PL[c.lord].color}"></i></div><small>${fDate(c.s)} → ${fDate(c.e)} · ${(f * 100).toFixed(0)}% ${hi() ? 'पूर्ण' : 'done'}</small></div>`; }).join('')}</div>`;
}

function panelCharts(k) {
  const keys = [['D1', 'Rashi'], ['Chalit', 'Chalit'], ['Moon', 'Chandra'], ['Sun', 'Surya'], ...K.VARGAS.filter((v) => v.d > 1).map((v) => [v.key, v.name])];
  return `<div class="chartbar"><div class="seg" role="tablist">${keys.map(([k2, n]) => `<button class="${state.varga === k2 ? 'on' : ''}" data-varga="${k2}">${k2.startsWith('D') ? `<b>${k2}</b> ` : ''}${esc(n)}</button>`).join('')}</div></div>
  <div class="grid two"><div id="bigchart">${bigChart(k)}</div>
  <div class="card"><h3>${bi('Shodashavarga Table', 'षोडशवर्ग सारणी')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Varga</th><th>Lagna</th>${IDS.map((p) => `<th style="color:${PL[p].color}">${esc(pShort(p))}</th>`).join('')}</tr></thead><tbody>
  ${K.VARGAS.map((v) => `<tr><td title="${esc(v.area)}"><b>${v.key}</b> ${esc(v.name)}</td><td>${esc(sAbbr(k.vargas[v.key].asc))}</td>${IDS.map((p) => { const s = k.vargas[v.key].planets[p]; const cls = K.EXALT[p] === s && !['Ra', 'Ke'].includes(p) ? 'ex' : K.DEBIL[p] === s && !['Ra', 'Ke'].includes(p) ? 'db' : K.OWN[p].includes(s) ? 'ow' : ''; return `<td class="${cls}">${esc(sAbbr(s))}</td>`; }).join('')}</tr>`).join('')}
  </tbody></table></div><p class="legendline"><span class="ex">Exalted</span> <span class="ow">Own</span> <span class="db">Debilitated</span> · Vargottama: ${IDS.filter((p) => k.planets[p].vargottama).map(pName).join(', ') || 'none'}</p></div></div>
  <h3 class="sec">${bi('All Divisional Charts', 'सभी वर्ग कुंडलियाँ')}</h3><p class="muted small">${hi() ? 'किसी भी कुंडली पर क्लिक करें — उसका अर्थ और आपकी कुंडली का विश्लेषण खुलेगा।' : 'Click any chart to open its meaning and the analysis for your chart.'}</p>
  <div class="grid minis">${K.VARGAS.map((v) => `<figure class="card mini" data-varga="${v.key}" title="${hi() ? 'विवरण के लिए क्लिक करें' : 'Click for explanation'}"><figcaption><span><b>${v.key}</b> ${esc(hi() ? VARGA_INFO[v.key].name.hi : v.name)}</span><small>${esc(hi() ? VARGA_INFO[v.key].what.hi.split('—')[0].split('।')[0] : v.area)}</small></figcaption>${renderChart(k, v.key, { center: false })}</figure>`).join('')}</div>`;
}
function bigChart(k) {
  const v = k.vargas[state.varga];
  const info = v ? `<p class="muted center">${esc(v.area)} ${v.d > 1 ? ` · each sign divided into ${v.d} parts` : ''}</p>` : state.varga === 'Chalit' ? '<p class="muted center">Planets placed by Sripati bhava (house cusps); shifts from the Rashi chart show where results actually manifest.</p>' : '';
  return `<figure class="card chartcard big">${renderChart(k, state.varga)}${info}${vargaInsightHTML(k, state.varga)}</figure>`;
}
function vargaInsightHTML(k, key) {
  const v = vargaInsight(k, key);
  if (!v) return '';
  const tr = (x) => (hi() ? x.hi : x.en);
  return `<div class="vins notr"><p><b>${esc(tr(v.name))}</b> — ${esc(tr(v.what))}</p><p class="muted small"><b>${hi() ? 'कैसे बनती है' : 'How it is made'}:</b> ${esc(tr(v.how))}</p><h4>${hi() ? 'आपकी कुंडली में' : 'In your chart'}</h4>${plist(v.points.map((p) => ({ text: tr(p), tone: p.tone })))}<p class="vverdict">${badge(hi() ? { good: 'शुभ', warn: 'मिश्रित', bad: 'कमज़ोर' }[v.tone] : { good: 'Supportive', warn: 'Mixed', bad: 'Weak' }[v.tone], v.tone)} ${esc(tr(v.verdict))}</p></div>`;
}
function openVarga(k, key) {
  const v = vargaInsight(k, key);
  const title = v ? (hi() ? v.name.hi : v.name.en) : key;
  openDlg(`<h3>${key.startsWith('D') ? `<b>${key}</b> ` : ''}${esc(title)}</h3><div class="vdlg"><div>${renderChart(k, key)}</div><div>${vargaInsightHTML(k, key)}</div></div>`);
}

function panelPlanets(k) {
  const P = k.planets;
  const row = (p) => {
    const x = P[p];
    const st = [x.retro ? badge('R', 'warn') : '', x.combust ? badge('Combust', 'bad') : '', x.vargottama ? badge('Vargottama', 'good') : ''].join(' ');
    const dg = x.dignity.key;
    const tone = ['exalted', 'own', 'moolatrikona'].includes(dg) ? 'good' : dg === 'debilitated' ? 'bad' : ['enemy', 'greatenemy'].includes(dg) ? 'warn' : '';
    return `<tr><td>${pchip(p)}</td><td>${esc(sName(x.sign))}</td><td class="mono">${dms(x.deg)}</td><td>${esc(hi() ? NK[x.nakshatra - 1].hi : x.nakName)} <small>${x.pada}</small></td><td>${esc(pShort(x.nakLord))}</td><td>${esc(pShort(x.subLord))}</td><td>${x.house}</td><td>${x.bhava}</td><td>${esc(sAbbr(x.navamsa))}</td><td>${badge(x.dignity.label, tone)}</td><td class="mono">${x.speed.toFixed(3)}°</td><td>${st}</td><td><small>${esc(x.baladi.name.split(' ')[0])} · ${esc(x.jagradadi.split(' ')[0])}</small></td></tr>`;
  };
  const L = k.lagna;
  const rel = k.relations;
  const relCls = { 2: 'r2', 1: 'r1', 0: 'r0', '-1': 'rm1', '-2': 'rm2' };
  const relTxt = hi() ? { 2: 'अधिमित्र', 1: 'मित्र', 0: 'सम', '-1': 'शत्रु', '-2': 'अधिशत्रु' } : { 2: 'Adhi Mitra', 1: 'Mitra', 0: 'Sama', '-1': 'Shatru', '-2': 'Adhi Shatru' };
  return `<div class="card"><h3>${bi('Planetary Positions', 'ग्रह स्पष्ट')} <small class="muted">sidereal · ${esc(k.meta.ayanamsaName)}</small></h3><div class="table-wrap"><table class="tbl">
    <thead><tr><th>Graha</th><th>Rashi</th><th>Degree</th><th>Nakshatra · Pada</th><th title="Nakshatra lord (KP star lord)">Star L.</th><th title="KP sub lord">Sub L.</th><th>House</th><th title="Bhava Chalit (Sripati)">Bhava</th><th>D9</th><th>Dignity</th><th>Speed/day</th><th>Status</th><th>Avastha</th></tr></thead>
    <tbody><tr class="lagrow"><td><span class="pchip" style="--pc:var(--accent)">⟰ Lagna</span></td><td>${esc(sName(L.sign))}</td><td class="mono">${dms(L.deg)}</td><td>${esc(L.nakName)} <small>${L.pada}</small></td><td>${esc(pShort(L.nakLord))}</td><td>${esc(pShort(L.subLord))}</td><td>1</td><td>1</td><td>${esc(sAbbr(L.navamsa))}</td><td>—</td><td>—</td><td></td><td></td></tr>${IDS.map(row).join('')}</tbody></table></div>
    <p class="muted small">R = retrograde (vakri) · Combust = within the Sun's asta orb · Avastha = Baladi (age) · Jagradadi (alertness). MC (10th cusp): ${esc(SG[Math.floor(k.lagna.mc / 30)].en)} ${dms(k.lagna.mc % 30)} · Gulika: ${k.gulika ? `${esc(k.gulika.signName)} ${dms(k.gulika.deg)} (H${k.gulika.house})` : '—'}</p></div>
  <div class="card"><h3>${bi('Bhava Analysis', 'भाव विचार')}</h3><div class="table-wrap"><table class="tbl">
    <thead><tr>${hi() ? '<th>भाव</th><th>राशि</th><th>स्वामी → किस भाव में</th><th>स्थित ग्रह</th><th>दृष्टि डालने वाले</th><th>भाव मध्य</th><th>सर्वाष्टक</th><th>बल</th>' : '<th>House</th><th>Sign</th><th>Lord → placed in</th><th>Occupants</th><th>Aspected by</th><th>Cusp (madhya)</th><th>SAV</th><th>Strength</th>'}</tr></thead><tbody>
    ${k.houses.map((h) => `<tr><td><b>${h.n}</b> ${hi() ? `<span class="notr">${esc(h.hi)}</span>` : `${esc(h.name)} <span class="hi">${esc(h.hi)}</span>`}<br><small class="muted">${esc(hi() ? HOUSE_HI[h.n - 1] : h.theme)}</small></td><td>${esc(sName(h.sign))}</td><td>${pchip(h.lord)} → ${h.lordHouse} <small class="notr">(${esc(hi() ? P[h.lord].dignity.hi : h.lordDignity)})</small></td><td>${h.occupants.map(pchip).join(' ') || '<span class="muted">—</span>'}</td><td>${h.aspectedBy.map((p) => `<span style="color:${PL[p].color}">${esc(pShort(p))}</span>`).join(' ') || '—'}</td><td class="mono">${esc(sAbbr(Math.floor(h.madhya / 30)))} ${dms(h.madhya % 30)}</td><td class="${h.sav >= 28 ? 'good' : h.sav < 22 ? 'bad' : ''}">${h.sav}</td><td><div class="meter"><i style="width:${h.score}%"></i></div><small>${h.score}</small></td></tr>`).join('')}
    </tbody></table></div></div>
  <div class="grid two">
  <div class="card"><h3>${bi('Graha Drishti', 'ग्रह दृष्टि')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Graha</th><th>From house</th><th>Aspects houses</th><th>Aspects grahas</th></tr></thead><tbody>
    ${IDS.map((p) => { const asp = P[p].aspectsHouses; const pls = IDS.filter((q) => q !== p && asp.includes(P[q].house)); return `<tr><td>${pchip(p)}</td><td>${P[p].house}</td><td>${asp.map((h) => `<b>${h}</b>`).join(', ')}</td><td>${pls.map((q) => esc(pShort(q))).join(', ') || '—'}</td></tr>`; }).join('')}
  </tbody></table></div><p class="muted small">All grahas aspect the 7th; Mars also 4th & 8th, Jupiter 5th & 9th, Saturn 3rd & 10th, Rahu/Ketu 5th & 9th.</p></div>
  <div class="card"><h3>${bi('Panchadha Maitri', 'पंचधा मैत्री')}</h3><div class="table-wrap"><table class="tbl small rel"><thead><tr><th></th>${SEVEN.map((p) => `<th style="color:${PL[p].color}">${esc(pShort(p))}</th>`).join('')}</tr></thead><tbody>
    ${SEVEN.map((a) => `<tr><th style="color:${PL[a].color}">${esc(pShort(a))}</th>${SEVEN.map((b) => (a === b ? '<td class="self">—</td>' : `<td class="${relCls[rel[a][b].compound]}" title="Natural ${rel[a][b].natural} + Temporal ${rel[a][b].temporal}">${relTxt[rel[a][b].compound]}</td>`)).join('')}</tr>`).join('')}
  </tbody></table></div><p class="muted small">Compound relationship = natural (naisargika) + temporal (tatkalika) friendship. Row planet's view of column planet.</p></div>
  </div>`;
}

function panelPanchang(k) {
  const p = k.panchang, a = k.avakhada;
  const card = (title, hiT, main, sub, extra = '') => `<div class="card pcard"><h4>${bi(title, hiT)}</h4><div class="pmain">${main}</div><div class="psub">${sub}</div>${extra}</div>`;
  const prog = (f, c = 'var(--accent)') => `<div class="prog"><i style="width:${(f * 100).toFixed(1)}%;background:${c}"></i></div>`;
  const kaal = p.kaal;
  return `<div class="grid pgrid">
    ${card('Tithi', 'तिथि', `${moonPhase(p.tithi.elongation, 54)}<div><b>${esc(p.tithi.paksha)} ${esc(hi() ? p.tithi.hi : p.tithi.name)}</b><small>Tithi ${p.tithi.index} of 30 · lord ${esc(p.tithi.lord)}</small></div>`, `Ends ${fDT(p.tithi.end)}`, prog(p.tithi.progress))}
    ${card('Nakshatra', 'नक्षत्र', `<div><b>${esc(hi() ? p.nakshatra.hi : p.nakshatra.name)} · ${p.nakshatra.pada}</b><small>Lord ${esc(PL[p.nakshatra.lord].en)} · deity ${esc(p.nakshatra.deity)}</small></div>`, `${fDT(p.nakshatra.start)} → ${fDT(p.nakshatra.end)}`, prog(p.nakshatra.progress, 'var(--gold)'))}
    ${card('Yoga', 'योग', `<div><b>${esc(hi() ? p.yoga.hi : p.yoga.name)}</b><small>${p.yoga.auspicious ? 'Auspicious' : 'Inauspicious'} yoga · #${p.yoga.index}</small></div>`, `Ends ${fDT(p.yoga.end)}`, prog(p.yoga.progress, p.yoga.auspicious ? 'var(--good)' : 'var(--bad)'))}
    ${card('Karana', 'करण', `<div><b>${esc(hi() ? p.karana.hi : p.karana.name)}</b><small>${p.karana.vishti ? 'Bhadra (Vishti) — inauspicious' : 'Half-tithi #' + p.karana.index}</small></div>`, `Ends ${fDT(p.karana.end)}`)}
    ${card('Vara', 'वार', `<div><b>${esc(hi() ? p.vara.hi : p.vara.en)}</b><small>${esc(p.vara.sa)} · lord ${esc(PL[p.vara.lord].en)}</small></div>`, p.vara.civil !== p.vara.en ? `Born before sunrise — Vedic day is ${esc(p.vara.en)} (civil ${esc(p.vara.civil)})` : 'Vedic day runs sunrise to sunrise')}
    ${card('Hora at birth', 'होरा', `<div><b>${p.hora ? esc(PL[p.hora.lord].en) : '—'}</b><small>${p.hora ? `Hora #${p.hora.index} of 24 · ${p.isDayBirth ? 'Day birth' : 'Night birth'}` : ''}</small></div>`, 'Planetary hour from sunrise (Chaldean order)')}
  </div>
  <div class="grid three">
    <div class="card"><h3>${bi('Sun & Moon', 'सूर्य-चन्द्र')}</h3><dl class="kv"><dt>Sunrise</dt><dd>${fTime(p.sunrise)}</dd><dt>Sunset</dt><dd>${fTime(p.sunset)}</dd><dt>Moonrise</dt><dd>${fTime(p.moonrise)}</dd><dt>Moonset</dt><dd>${fTime(p.moonset)}</dd><dt>Moon illumination</dt><dd>${(p.moonPhase.illumination * 100).toFixed(1)}%</dd><dt>Sun sign · Moon sign</dt><dd>${esc(p.sunSign)} · ${esc(p.moonSign)}</dd></dl></div>
    <div class="card"><h3>${bi('Muhurta Windows', 'मुहूर्त')}</h3><dl class="kv">${kaal ? `<dt>Rahu Kaal</dt><dd class="bad">${fTime(kaal.rahu.start)} – ${fTime(kaal.rahu.end)}</dd><dt>Yamaganda</dt><dd class="bad">${fTime(kaal.yamaganda.start)} – ${fTime(kaal.yamaganda.end)}</dd><dt>Gulika Kaal</dt><dd class="warn">${fTime(kaal.gulika.start)} – ${fTime(kaal.gulika.end)}</dd><dt>Abhijit</dt><dd class="good">${fTime(p.abhijit.start)} – ${fTime(p.abhijit.end)}</dd>` : '<dt>—</dt><dd>Unavailable at this latitude</dd>'}</dl><p class="muted small">For the Vedic day of birth at the birth place.</p></div>
    <div class="card"><h3>${bi('Hindu Calendar', 'हिन्दू पंचांग')}</h3><dl class="kv"><dt>Masa (Amanta)</dt><dd>${p.masa ? esc(p.masa.amanta) + (p.masa.adhik ? ' (Adhik)' : '') : '—'}</dd><dt>Masa (Purnimanta)</dt><dd>${p.masa ? esc(p.masa.purnimanta) : '—'}</dd><dt>Paksha</dt><dd>${esc(p.tithi.paksha)}</dd><dt>Vikram Samvat</dt><dd>${p.vikramSamvat}</dd><dt>Shaka Samvat</dt><dd>${p.shakaSamvat}</dd><dt>Kali Yuga</dt><dd>${p.kaliYuga}</dd><dt>Ritu</dt><dd>${esc(p.ritu || '—')}</dd><dt>Ayana</dt><dd>${esc(p.ayana)}</dd></dl></div>
  </div>
  <div class="card"><h3>${bi('Avakhada Chakra', 'अवकहडा चक्र')}</h3><div class="avk">
    ${(() => { const v = hi() ? avakhadaHi(k) : a; return AVK_FIELDS.map(([key, en, h, tipEn, tipHi]) => { const val = key === 'name' ? `${v.namakshar} (${v.allSyllables.join(', ')})` : v[key]; return `<div class="notr" title="${esc(hi() ? tipHi : tipEn)}"><span>${esc(hi() ? h : en)}</span><b>${esc(val)}</b><small>${esc(hi() ? tipHi : tipEn)}</small></div>`; }).join(''); })()}
  </div></div>`;
}

function panelDasha(k) {
  const v = k.dasha.vimshottari, y = k.dasha.yogini, now = k.meta.computedAt, birth = k.meta.utc;
  const cur = k.dasha.current.vimshottari;
  const end = birth + 100 * 365.2425 * 86400000;
  const tl = timeline({ segments: v.periods, start: birth, end, now, birth, tz: tzOf(), colorOf: (g) => PL[g.lord].color, labelOf: (g, full) => (full ? `${PL[g.lord].en} Mahadasha: ${fDate(g.s)} – ${fDate(g.e)}` : pShort(g.lord)) });
  const curMD = v.periods.find((p) => now >= p.s && now < p.e);
  const adTl = curMD ? timeline({ segments: curMD.sub, start: curMD.s, end: curMD.e, now, axis: false, small: true, colorOf: (g) => PL[g.lord].color, labelOf: (g, full) => (full ? `${PL[curMD.lord].en}–${PL[g.lord].en}: ${fDate(g.s)} – ${fDate(g.e)}` : pShort(g.lord)) }) : '';
  const md = (p, mi) => {
    const isCur = now >= p.s && now < p.e;
    return `<details class="md ${isCur ? 'cur' : ''}" ${isCur ? 'open' : ''}><summary><span class="dot" style="background:${PL[p.lord].color}"></span><b>${esc(pName(p.lord))} Mahadasha</b><span class="muted">${p.years} yrs · ${fDate(p.s)} → ${fDate(p.e)}</span>${p.s < birth ? badge('balance at birth', 'warn') : ''}${isCur ? badge('running', 'good') : ''}</summary>
      <div class="table-wrap"><table class="tbl small"><thead><tr><th>Antardasha</th><th>Start</th><th>End</th><th>Phal</th><th>Pratyantar dashas</th></tr></thead><tbody>
      ${p.sub.map((a, ai) => { const ac = now >= a.s && now < a.e; return `<tr class="${ac ? 'curow' : ''} ${a.e < birth ? 'past' : ''}"><td>${pchip(p.lord)} – ${pchip(a.lord)}</td><td>${fDate(a.s)}</td><td>${fDate(a.e)}</td><td class="phal">${a.phal ? `${badge(a.phal.rating, toneOf(a.phal.rating))} <small>${esc(a.phal.text)}</small> ` : ''}<button class="link" data-guide="${mi}:${ai}">${t('Guide')} ›</button></td><td><details class="pd"><summary>${a.sub.length} periods</summary><div class="pdg">${a.sub.map((x, pi) => `<span class="pdc ${now >= x.s && now < x.e ? 'curow' : ''}" data-pd="${mi}:${ai}:${pi}" title="Sookshma / Prana"><b style="color:${PL[x.lord].color}">${esc(pShort(x.lord))}</b> ${fDate(x.s)} – ${fDate(x.e)}</span>`).join('')}</div></details></td></tr>`; }).join('')}
      </tbody></table></div></details>`;
  };
  const curY = k.dasha.current.yogini;
  const X = dashaExtras(k);
  return `${X.guide}<div class="grid two">
    <div class="card"><h3>${bi('Current Period', 'वर्तमान दशा')}</h3>${dashaNow(k, cur)}</div>
    <div class="card"><h3>${bi('Dasha Balance at Birth', 'जन्म के समय शेष दशा')}</h3><p class="big">${pchip(v.balance.lord)} <b>${Math.floor(v.balance.years)}y ${Math.floor((v.balance.years % 1) * 12)}m ${Math.floor((((v.balance.years % 1) * 12) % 1) * 30.44)}d</b></p><p class="muted small">Moon in ${esc(k.planets.Mo.nakName)} (lord ${esc(PL[v.balance.lord].en)}), ${(v.balance.elapsedFraction * 100).toFixed(1)}% of the nakshatra already traversed at birth. Year = 365.2425 days.</p>${k.predictions.dasha ? `<p class="small"><b>${esc(PL[k.predictions.dasha.md].en)} MD:</b> ${esc(k.predictions.dasha.mdText)}</p>` : ''}</div>
  </div>
  <div class="card"><h3>${bi('Vimshottari Timeline (120 years)', 'विंशोत्तरी दशा')}</h3>${tl}${curMD ? `<h4 class="mt">Antardashas of ${esc(PL[curMD.lord].en)} Mahadasha</h4>${adTl}` : ''}</div>
  <div class="card"><h3>${bi('Mahadasha → Antardasha → Pratyantar', 'महादशा / अंतर्दशा / प्रत्यंतर')}</h3>${v.periods.map(md).join('')}<p class="muted small">${hi() ? 'प्रत्यंतर पर क्लिक करके सूक्ष्म व प्राण दशा देखें।' : 'Click any Pratyantar to open its Sookshma and Prana dashas.'}</p></div>
  <div class="card"><h3>${bi('Yogini Dasha (36-year cycle)', 'योगिनी दशा')}</h3>
    <p>Running: ${curY.map((c, i) => `<b>${esc(c.lord)}</b> <small>(${esc(PL[c.planet].en)}${i === 0 ? ' MD' : ' AD'})</small>`).join(' → ') || '—'}</p>
    ${timeline({ segments: y.periods, start: birth, end, now, birth, tz: tzOf(), colorOf: (g) => PL[g.planet].color, labelOf: (g, full) => (full ? `${g.lord} (${PL[g.planet].en}) ${g.years}y: ${fDate(g.s)} – ${fDate(g.e)}` : g.lord) })}
    <div class="table-wrap"><table class="tbl small"><thead><tr><th>Yogini</th><th>Planet</th><th>Years</th><th>From</th><th>To</th></tr></thead><tbody>${y.periods.filter((p) => p.e > birth).slice(0, 16).map((p) => `<tr class="${now >= p.s && now < p.e ? 'curow' : ''}"><td><b>${esc(p.lord)}</b></td><td>${pchip(p.planet)}</td><td>${p.years}</td><td>${fDate(p.s)}</td><td>${fDate(p.e)}</td></tr>`).join('')}</tbody></table></div></div>${chhidraHTML(k)}${X.ashto}${X.chara}`;
}

function doshaCard(d, extra = '') {
  const tone = !d.present ? 'good' : d.cancellations?.length && d.key === 'mangal' ? 'warn' : d.severity >= 60 ? 'bad' : 'warn';
  const status = !d.present ? 'Not present' : d.key === 'mangal' && d.cancellations.length ? 'Present · Cancelled/Reduced' : `Present · ${d.level}`;
  return `<div class="card dosha t-${tone}"><div class="dh"><div><h3>${esc(d.name)}</h3><div class="hi">${esc(d.hi)}</div>${badge(status, tone)}</div>${gauge(d.present ? (d.cancellations?.length && d.key === 'mangal' ? 20 : d.severity) : 0, 100, { label: d.present ? (d.severity >= 60 ? 'High' : d.severity >= 35 ? 'Medium' : 'Low') : 'None', sub: 'intensity' })}</div>
    <p>${esc(d.summary)}</p>${extra}
    ${d.details?.length ? `<ul class="dl">${d.details.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${d.cancellations?.length ? `<div class="cancel"><b>Cancellation / mitigation (Parihara):</b><ul>${d.cancellations.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${d.present && d.remedies?.length ? `<details class="rem"><summary>Traditional remedies (Upay)</summary><ul>${d.remedies.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}</div>`;
}
function panelDoshas(k) {
  const ds = k.doshas, ss = ds.sadesati, now = k.meta.computedAt, birth = k.meta.utc;
  const ks = ds.kaalsarp;
  const axis = nodeAxis({ asc: k.lagna.lon, rahu: k.planets.Ra.lon, planets: SEVEN.map((p) => ({ id: p, lon: k.planets[p].lon })), planetMeta: PL, signs: SG });
  const ksExtra = `<div class="axiswrap">${axis}<div class="small">${ks.type ? `<p><b>${esc(ks.type.name)} (${esc(ks.type.hi)})</b> — Rahu in ${ord(ks.type.house)} house.</p><p>${esc(hi() ? KS_HI[ks.type.house - 1] : ks.type.effect)}</p>${ks.direction ? `<p class="muted">${esc(ks.direction)}</p>` : ''}` : '<p class="muted">Shaded half = Rahu → Ketu side (zodiacal order). Kaal Sarp forms when all 7 grahas fall in one half.</p>'}</div></div>`;
  const segs = [...ss.cycles.flatMap((c) => c.parts), ...ss.dhaiya].map((x) => ({ ...x }));
  const col = (ph) => (ph.startsWith('Peak') ? '#c92a2a' : ph.startsWith('Rising') ? '#f08c00' : ph.startsWith('Setting') ? '#e67700' : '#868e96');
  const ssTl = timeline({ segments: segs, start: birth, end: birth + 100 * 365.2425 * 86400000, now, birth, tz: tzOf(), small: true, colorOf: (g) => col(g.phase), labelOf: (g, full) => (full ? `${g.phase}: Saturn in ${g.sign}, ${fDate(g.s)} – ${fDate(g.e)}` : g.phase.startsWith('Peak') ? 'Peak' : g.phase.startsWith('Rising') ? 'Rise' : g.phase.startsWith('Setting') ? 'Set' : 'D') });
  const ssCard = `<div class="card dosha t-${ss.present ? 'bad' : ss.current ? 'warn' : 'good'} wide"><div class="dh"><div><h3>${esc(ss.name)}</h3><div class="hi">${esc(ss.hi)}</div>${badge(ss.current ? ss.current.phase : 'Not running now', ss.present ? 'bad' : ss.current ? 'warn' : 'good')}</div>${gauge(ss.severity, 100, { label: ss.current ? (ss.present ? 'Active' : 'Dhaiya') : 'None', sub: 'right now' })}</div>
    <p>Natal Moon sign: <b>${esc(ss.moonSign)}</b>. Saturn now in <b>${esc(ss.nowSaturnSign || '—')}</b> (${ss.nowHouseFromMoon ? ord(ss.nowHouseFromMoon) + ' from Moon' : ''}). Sade Sati = Saturn transiting the 12th, 1st and 2nd from the Moon (~7.5 years). Dhaiya (Small Panoti) = Saturn in 4th or 8th from the Moon (~2.5 years).</p>
    ${ssTl}<div class="legendline"><span style="color:#f08c00">■ Rising</span> <span style="color:#c92a2a">■ Peak</span> <span style="color:#e67700">■ Setting</span> <span style="color:#868e96">■ Dhaiya</span></div>
    <div class="table-wrap"><table class="tbl small"><thead><tr><th>#</th><th>Sade Sati cycle</th><th>Rising (12th)</th><th>Peak (1st)</th><th>Setting (2nd)</th></tr></thead><tbody>${ss.cycles.map((c, i) => { const part = (n) => c.parts.filter((p) => p.phase.startsWith(n)).map((p) => `${fDate(p.s)} – ${fDate(p.e)}`).join('<br>') || '—'; return `<tr class="${now >= c.s && now < c.e ? 'curow' : ''}"><td>${i + 1}</td><td><b>${fDate(c.s)} → ${fDate(c.e)}</b><br><small>age ${Math.max(0, yrs(c.s - birth)).toFixed(1)} – ${yrs(c.e - birth).toFixed(1)}</small></td><td>${part('Rising')}</td><td>${part('Peak')}</td><td>${part('Setting')}</td></tr>`; }).join('')}</tbody></table></div>
    <details class="rem"><summary>Dhaiya (Kantaka / Ashtama Shani) periods</summary><ul>${ss.dhaiya.map((d) => `<li>${esc(d.phase)} — Saturn in ${esc(d.sign)}: ${fDate(d.s)} → ${fDate(d.e)}</li>`).join('')}</ul></details>
    <details class="rem"><summary>Traditional remedies (Upay)</summary><ul>${ss.remedies.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details></div>`;
  const neg = k.negativeYogas;
  return `<div class="grid two">${doshaCard(ds.mangal)}${doshaCard(ks, ksExtra)}</div>${ssCard}
  <div class="grid three">${ds.others.map((d) => doshaCard(d)).join('')}</div>
  ${neg.length ? `<h3 class="sec">${bi('Other Challenging Yogas', 'अन्य अशुभ योग')}</h3><div class="grid three">${neg.map((n) => `<div class="card dosha t-${n.cancelled ? 'warn' : 'bad'}"><h3>${esc(n.name)}</h3><div class="hi">${esc(n.hi)}</div>${badge(n.cancelled ? 'Present · Cancelled' : 'Present', n.cancelled ? 'warn' : 'bad')}<p>${esc(n.desc)}</p>${n.cancellations.length ? `<div class="cancel"><b>Cancellation:</b><ul>${n.cancellations.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>`).join('')}</div>` : ''}
  <p class="muted small">Dosha rules follow commonly practised Parashari / North-Indian conventions; different traditions vary on cancellations. Always consider the whole chart.</p>`;
}

function panelYogas(k) {
  const cats = {};
  k.yogas.forEach((y) => (cats[y.category] = (cats[y.category] || 0) + 1));
  return `<div class="card"><h3>${bi('Yogas in Your Chart', 'कुंडली के योग')} <small class="muted">${k.yogas.length} auspicious combinations</small></h3>
    <div class="catrow">${Object.entries(cats).map(([c, n]) => `<span class="cat">${esc(c)} <b>${n}</b></span>`).join('')}</div></div>
    <div class="grid three">${k.yogas.map((y) => `<div class="card yoga"><div class="yh"><h4>${esc(hi() ? y.hi : y.name)}</h4>${badge(y.strength, y.strength === 'Strong' ? 'good' : y.strength === 'Weak' ? 'warn' : '')}</div><div class="hi">${esc(hi() ? y.name : y.hi)} · <span class="muted">${esc(y.category)}</span></div><p>${esc(y.desc)}</p><div>${(y.planets || []).map(pchip).join(' ')}</div></div>`).join('') || '<div class="card muted">No classical yogas detected with the implemented rules.</div>'}</div>${yogaExtras(k)}`;
}

function panelAV(k) {
  const av = k.ashtakavarga, lag = k.lagna.sign;
  const byHouse = (arr) => Array.from({ length: 12 }, (_, h) => arr[(lag + h) % 12]);
  const heat = (v) => `hsl(${Math.min(120, v * 15)} 60% ${state.dark ? 28 : 88}%)`;
  return `<div class="grid two">${chartCard(k, 'SAV')}
    <div class="card"><h3>${bi('SAV by House', 'भाव अनुसार सर्वाष्टक')}</h3>${vbars(byHouse(av.sav), Array.from({ length: 12 }, (_, i) => 'H' + (i + 1)), { colorOf: (v) => (v >= 28 ? 'var(--good)' : v < 22 ? 'var(--bad)' : 'var(--gold)') })}
    <p class="small">Houses with <b>28+</b> bindus give good results in transits and dashas; below 22 need support. Total is always 337. Strongest: <b>H${byHouse(av.sav).indexOf(Math.max(...av.sav)) + 1}</b> (${Math.max(...av.sav)}), weakest: <b>H${byHouse(av.sav).indexOf(Math.min(...av.sav)) + 1}</b> (${Math.min(...av.sav)}).</p></div></div>
    <div class="card"><h3>${bi('Bhinnashtakavarga', 'भिन्नाष्टकवर्ग')} <small class="muted">bindus per planet per house</small></h3><div class="table-wrap"><table class="tbl av"><thead><tr><th>Planet</th>${Array.from({ length: 12 }, (_, h) => `<th>H${h + 1}<br><small>${esc(sAbbr((lag + h) % 12))}</small></th>`).join('')}<th>Total</th></tr></thead><tbody>
    ${SEVEN.map((p) => `<tr><td>${pchip(p)}</td>${byHouse(av.bav[p]).map((v) => `<td style="background:${heat(v * 1.6)}">${v}</td>`).join('')}<td><b>${av.totals[p]}</b></td></tr>`).join('')}
    <tr class="savrow"><td><b>SAV</b></td>${byHouse(av.sav).map((v) => `<td class="${v >= 28 ? 'good' : v < 22 ? 'bad' : ''}"><b>${v}</b></td>`).join('')}<td><b>${av.savTotal}</b></td></tr></tbody></table></div>
    <p class="muted small">In each planet's BAV, 4+ bindus in a house mean that planet's transit through it is favourable.</p></div>${avExtras(k)}`;
}

function panelStrength(k) {
  const sb = k.shadbala;
  const rows = SEVEN.map((p) => ({ label: `<span style="color:${PL[p].color}">${PL[p].glyph}</span> ${esc(pName(p))}`, value: +sb[p].rupas.toFixed(2), marker: sb[p].required, color: sb[p].ratio >= 1 ? 'var(--good)' : 'var(--bad)', text: `${sb[p].rupas.toFixed(2)} / ${sb[p].required}` }));
  const vrows = SEVEN.map((p) => ({ label: `<span style="color:${PL[p].color}">${PL[p].glyph}</span> ${esc(pName(p))}`, value: +k.vimshopaka[p].toFixed(2), color: k.vimshopaka[p] >= 15 ? 'var(--good)' : k.vimshopaka[p] >= 10 ? 'var(--gold)' : 'var(--bad)', text: k.vimshopaka[p].toFixed(1) + ' / 20' }));
  const f = (x) => x.toFixed(1);
  return `<div class="grid two"><div class="card"><h3>${bi('Shadbala (six-fold strength)', 'षड्बल')}</h3>${hbars(rows)}<p class="muted small">Bar = strength in Rupas; tick = classical minimum required (BPHS). Green = sufficient.</p></div>
    <div class="card"><h3>${bi('Vimshopaka Bala', 'विंशोपक बल')}</h3>${hbars(vrows, { max: 20 })}<p class="muted small">Dignity across all 16 vargas (Shodashavarga scheme), out of 20.</p></div></div>
    <div class="card"><h3>${bi('Shadbala Components (Virupas)', 'षड्बल विवरण')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Graha</th><th>Sthana</th><th>Dig</th><th>Kala</th><th>Cheshta</th><th>Naisargika</th><th>Drik</th><th>Total</th><th>Rupas</th><th>Required</th><th>Ratio</th><th>Rank</th></tr></thead><tbody>
    ${SEVEN.map((p) => { const s = sb[p]; return `<tr><td>${pchip(p)}</td><td title="Uchcha ${f(s.sthana.uchcha)} · Saptavargaja ${f(s.sthana.saptavarga)} · Ojhayugma ${s.sthana.ojha} · Kendradi ${s.sthana.kendra} · Drekkana ${s.sthana.drekkana}">${f(s.sthana.total)}</td><td>${f(s.dig)}</td><td title="Nathonnatha ${f(s.kala.nathonnatha)} · Paksha ${f(s.kala.paksha)} · Tribhaga ${s.kala.tribhaga} · Abda ${s.kala.abda} · Masa ${s.kala.masa} · Vara ${s.kala.vara} · Hora ${s.kala.hora} · Ayana ${f(s.kala.ayana)}">${f(s.kala.total)}</td><td>${f(s.cheshta)}</td><td>${f(s.naisargika)}</td><td>${f(s.drik)}</td><td>${f(s.total)}</td><td><b>${s.rupas.toFixed(2)}</b></td><td>${s.required}</td><td class="${s.ratio >= 1 ? 'good' : 'bad'}">${s.ratio.toFixed(2)}</td><td>${s.rank}</td></tr>`; }).join('')}
    </tbody></table></div><p class="muted small">Hover a value for its sub-components. Yuddha (planetary war) bala is not applied. Kala bala uses the solar year/month lord (Mesha & monthly sankranti weekday).</p></div>
    <div class="card"><h3>${bi('Avasthas (planetary states)', 'अवस्था')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Graha</th><th>Baladi (age)</th><th>Result capacity</th><th>Jagradadi</th><th>D60 Shashtiamsha</th></tr></thead><tbody>
    ${IDS.map((p) => { const x = k.planets[p]; return `<tr><td>${pchip(p)}</td><td>${esc(x.baladi.name)}</td><td><div class="meter"><i style="width:${x.baladi.strength}%"></i></div></td><td>${esc(x.jagradadi)}</td><td>${esc(x.d60.name)} ${badge(x.d60.benefic ? 'benefic' : 'malefic', x.d60.benefic ? 'good' : 'warn')}</td></tr>`; }).join('')}
    </tbody></table></div></div>${strengthExtras(k)}${bhavaBalaHTML(k)}`;
}

function panelJaimini(k) {
  const j = k.jaimini;
  return `<div class="grid two"><div class="card"><h3>${bi('Chara Karakas', 'चर कारक')}</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>Karaka</th><th>Graha</th><th>Degree in sign</th><th>Signifies</th></tr></thead><tbody>
    ${j.karakas.map((c) => `<tr><td><b>${c.code}</b> ${esc(c.name)}</td><td>${pchip(c.planet)}</td><td class="mono">${dms(c.deg)}</td><td>${esc(c.signifies)}</td></tr>`).join('')}</tbody></table></div>
    <p><b>Karakamsha:</b> ${esc(SG[j.karakamsha].en)} (Atmakaraka ${esc(PL[j.karakas[0].planet].en)}'s Navamsha) · <b>Ishta Devata:</b> ${esc(k.remedies.ishtaDevata.deity)} <small class="muted">(via ${esc(PL[k.remedies.ishtaDevata.planet].en)}, 12th from Karakamsha)</small></p></div>
    ${chartCard(k, 'Arudha')}</div>
    <div class="card"><h3>${bi('Arudha Padas', 'आरूढ़ पद')}</h3><div class="avk">${j.arudhas.map((a) => { const m = ARUDHA_MEAN[a.house - 1]; return `<div class="notr"><span>${a.code} · ${hi() ? `${HI_ORD[a.house - 1]} भाव का आरूढ़` : `image of ${ord(a.house)} house`}</span><b>${esc(sName(a.sign))} <small>(${hi() ? `${HI_ORDN[a.houseFromLagna - 1]} भाव` : `${ord(a.houseFromLagna)} house`})</small></b><small>${esc(hi() ? m[1] : m[0])}</small></div>`; }).join('')}</div><p class="muted small">AL (Arudha Lagna) shows image/status in the world; UL (Upapada) shows marriage and spouse.</p></div>${jaiminiExtras(k)}`;
}

function panelTransit(k) {
  const t = k.transit;
  return `<div class="grid two">${chartCard(k, 'Transit')}
    <div class="card"><h3>${bi('Gochar Today', 'आज का गोचर')} <small class="muted">${fDT(t.at)}</small></h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Graha</th><th>Sign</th><th>Nakshatra</th><th>From Moon</th><th>From Lagna</th><th>SAV</th><th>Effect</th></tr></thead><tbody>
    ${t.planets.map((p) => `<tr><td>${pchip(p.id)}${p.retro && !['Ra', 'Ke'].includes(p.id) ? ' <small>R</small>' : ''}</td><td>${esc(sName(p.sign))} <small class="mono">${dms(p.lon % 30)}</small></td><td>${esc(p.nakName)}</td><td><b>${p.houseFromMoon}</b></td><td>${p.houseFromLagna}</td><td class="${p.natalSav >= 28 ? 'good' : p.natalSav < 22 ? 'bad' : ''}">${p.natalSav}</td><td>${badge(p.favourable ? 'Favourable' : 'Challenging', p.favourable ? 'good' : 'warn')}</td></tr>`).join('')}
    </tbody></table></div><p class="muted small">Classical Gochar rules from the natal Moon (e.g. Jupiter good in 2, 5, 7, 9, 11; Saturn good in 3, 6, 11). Vedha exceptions are not applied.</p></div></div>
    <div class="card"><h3>${bi('Upcoming Major Transits', 'आगामी गोचर')}</h3><ul class="ing">${t.ingress.map((x) => `<li>${pchip(x.id)} enters <b>${esc(x.to)}</b> on <b>${fDate(x.at)}</b> <span class="muted">(from ${esc(x.from)} · ${ord(x.houseFromMoon)} from your Moon)</span></li>`).join('')}</ul></div>${transitExtras(k)}${gocharDeep(k)}`;
}

function panelRemedies(k) {
  const r = k.remedies;
  const gem = (g) => `<div class="card gem"><div class="gemicon" style="--pc:${PL[g.planet].color}">${PL[g.planet].glyph}</div><h4>${esc(g.role)}</h4><p class="gemname">${esc(g.gem)} <span class="hi">${esc(g.hi)}</span></p><dl class="kv small"><dt>Planet</dt><dd>${esc(PL[g.planet].en)}</dd><dt>Substitute</dt><dd>${esc(g.sub)}</dd><dt>Metal · Finger</dt><dd>${esc(g.metal)} · ${esc(g.finger)}</dd><dt>Day · Weight</dt><dd>${esc(g.day)} · ${esc(g.weight)}</dd></dl></div>`;
  const present = [k.doshas.mangal, k.doshas.kaalsarp, k.doshas.sadesati, ...k.doshas.others].filter((d) => d.present && !(d.key === 'mangal' && d.cancellations.length));
  return `<div class="grid three">${gem(r.lifeStone)}${gem(r.luckyStone)}${gem(r.fortuneStone)}</div>
    <div class="grid three"><div class="card"><h3>${bi('Lucky Factors', 'शुभ तत्व')}</h3><dl class="kv"><dt>Rudraksha</dt><dd>${esc(r.rudraksha)}</dd><dt>Ishta Devata</dt><dd>${esc(r.ishtaDevata.deity)}</dd><dt>Lucky days</dt><dd>${esc([...new Set(r.luckyDays)].join(', '))}</dd><dt>Lucky colours</dt><dd>${esc([...new Set(r.luckyColors)].join(', '))}</dd><dt>Lucky numbers</dt><dd>${esc([...new Set(r.luckyNumbers)].join(', '))}</dd><dt>Name letters</dt><dd>${esc(k.avakhada.allSyllables.join(', '))}</dd></dl></div>
    <div class="card span2"><h3>${bi('Planets Needing Support', 'कमजोर ग्रहों के उपाय')}</h3>${r.weakPlanets.length ? r.weakPlanets.map((w) => `<div class="weak"><div class="wh">${pchip(w.id)} <small class="muted">${esc(w.reasons.join(' · '))}</small></div><div class="mantra">${esc(w.mantra)}<br><small>${esc(w.mantraEn)} — ${w.japa.toLocaleString('en-IN')} japa</small></div><div class="small"><b>Daan:</b> ${esc(w.donate)} on ${esc(w.day)} · <b>Worship:</b> ${esc(w.deity)} · <b>Fast:</b> ${esc(w.fast)} · <b>Rudraksha:</b> ${esc(w.rudraksha)}${w.functionalBenefic === false ? ' · <b class="bad">Avoid its gemstone</b> (functional malefic for this lagna)' : ''}</div></div>`).join('') : '<p>All seven grahas meet their Shadbala minimum — no major strengthening needed.</p>'}</div></div>
    ${present.length ? `<div class="card"><h3>${bi('Dosha Remedies', 'दोष निवारण')}</h3><div class="grid two">${present.map((d) => `<div><h4>${esc(d.name)}</h4><ul>${(d.remedies || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div>` : ''}
    <div class="card note"><b>Please note:</b> Gemstones are powerful in tradition — wear one only after a personal consultation and a trial period. Mantra japa, daan (charity), seva and a disciplined life are always safe remedies.</div>`;
}

function panelPredictions(k) {
  const pr = k.predictions;
  return `<div class="grid three"><div class="card"><h3>${bi('Lagna Phal', 'लग्न फल')}</h3><p>${esc(hi() ? LAGNA_HI[k.lagna.sign] : pr.lagna)}</p></div><div class="card"><h3>${bi('Rashi Phal', 'राशि फल')}</h3><p>${esc(hi() ? RASHI_HI[k.planets.Mo.sign] : pr.rashi)}</p></div><div class="card"><h3>${bi('Nakshatra Phal', 'नक्षत्र फल')}</h3><p>${esc(hi() ? NAK_HI[k.planets.Mo.nakshatra - 1] : pr.nakshatra)}</p></div></div>
    ${pr.dasha ? `<div class="card"><h3>${bi('Dasha Phal (current)', 'दशा फल')}</h3>${hi() && k.dasha.guide ? `<p>${esc(k.dasha.guide.md.overview.hi)}</p><p>${esc(k.dasha.guide.ad.overview.hi)}</p>` : `<p><b>${esc(PL[pr.dasha.md].en)} Mahadasha:</b> ${esc(pr.dasha.mdText)}</p>${pr.dasha.ad ? `<p><b>${esc(PL[pr.dasha.ad].en)} Antardasha:</b> ${esc(pr.dasha.adText)}</p>` : ''}`}<button class="link" data-goto="dasha">${hi() ? 'विस्तृत दशा मार्गदर्शन (क्या करें / क्या न करें) →' : 'Detailed dasha guide (do / avoid) →'}</button></div>` : ''}
    <div class="card"><h3>${bi('Graha Phal — planets in houses', 'ग्रह भाव फल')}</h3><div class="gplist">${pr.planets.map((x) => `<div class="gp"><div>${pchip(x.id)} <span class="muted">${hi() ? `${x.house}वें भाव में · ${esc(SG[k.planets[x.id].sign].hi)}` : `in ${ord(x.house)} house · ${esc(SG[k.planets[x.id].sign].en)}`}</span></div><p>${esc(hi() ? PH_HI[x.id][x.house - 1] : x.text)}</p></div>`).join('')}</div></div>
    ${predictionExtras(k)}
    <div class="card"><h3>${bi('Life Area Scores', 'जीवन क्षेत्र')}</h3>${hbars(k.lifeAreas.map((a) => ({ label: esc(a.label), value: a.score, color: a.score >= 65 ? 'var(--good)' : a.score >= 45 ? 'var(--gold)' : 'var(--bad)', text: a.score })), { max: 100 })}<p class="muted small">Indicative score blending Sarvashtakavarga of the relevant houses, the dignity/placement of their lords and the Shadbala of natural karakas. Not a substitute for full judgement.</p></div>`;
}

// ---------------- Varshphal (this year) ----------------
const toneOf = (label) => (/Excellent|Good|High/.test(label) ? 'good' : /Mixed|Average|Moderate/.test(label) ? 'warn' : 'bad');
const fDM = (ms) => { const d = L(ms); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
const plist = (items, kind) => `<ul class="plist">${items.map((x) => { const t = typeof x === 'string' ? { text: x, tone: kind } : x; return `<li class="${t.tone || 'neutral'}">${esc(t.text)}</li>`; }).join('')}</ul>`;
function varshaChart(V) {
  const bySign = Array.from({ length: 12 }, () => []);
  IDS.forEach((p) => { const c = V.pravesh.chart[p]; bySign[c.sign].push({ t: pShort(p) + ' ' + Math.floor(c.deg) + '°', sup: c.retro && !['Ra', 'Ke'].includes(p) ? 'R' : '', c: PL[p].color, title: `${PL[p].en} ${SG[c.sign].en} ${dms(c.deg)} (${c.dignity.label})` }); });
  bySign[V.muntha.sign].push({ t: hi() ? 'मुं' : 'Mu', c: 'var(--accent)', title: 'Muntha' });
  const asc = V.pravesh.lagna, title = hi() ? 'वर्ष कुंडली' : 'Varsha Kundali';
  const signLabel = (s) => (state.style === 'north' ? s + 1 : hi() ? SG[s].hi : sAbbr(s));
  if (state.style === 'south') return southChart({ asc, items: bySign, title, center: `Age ${V.age} → ${V.age + 1}`, signLabel });
  return northChart({ asc, items: Array.from({ length: 12 }, (_, h) => bySign[(asc + h) % 12]), title, signLabel });
}
function panelYear(k) {
  const V = state.vp || k.varshphal;
  if (!V) return '<div class="card">Varshphal unavailable.</div>';
  const y = (ms) => L(ms).getUTCFullYear();
  const now = k.meta.computedAt;
  const isNow = now >= V.start && now < V.end;
  const yl = V.yearLord;
  const mt = V.months.map((m) => fDM(m.s));
  return `<div class="card ynav">
      <button class="btn ghost" data-vage="${V.age - 1}" ${V.age <= 0 ? 'disabled' : ''}>‹ ${y(V.start) - 1}–${String(y(V.start)).slice(2)}</button>
      <div class="ycur"><b>${bi(`Varshphal ${y(V.start)}–${y(V.end)}`, 'वर्षफल')}</b><small>Year ${V.yearOfLife} of life · ${fDate(V.start)} → ${fDate(V.end)} ${isNow ? badge('running now', 'good') : ''}</small></div>
      <button class="btn ghost" data-vage="${V.age + 1}">${y(V.end)}–${String(y(V.end) + 1).slice(2)} ›</button>
    </div>
    <div class="grid three">
      <div class="card center"><h3>${bi('Year at a Glance', 'वर्ष सारांश')}</h3>${gauge(V.score, 100, { label: V.label, sub: `score ${V.score}/100`, tone: `var(--${toneOf(V.label)})` })}<p class="small left">${esc(V.summary)}</p></div>
      <div class="card"><h3>${bi('Tajik Varshphal', 'ताजिक वर्षफल')}</h3><dl class="kv">
        <dt>Varsha Pravesh</dt><dd>${fDT(V.pravesh.at)} <small class="muted">(Sun returns to ${dms(k.planets.Su.deg)} ${esc(SG[k.planets.Su.sign].en)})</small></dd>
        <dt>Varsha Lagna</dt><dd>${esc(sFull(V.pravesh.lagna))} ${dms(V.pravesh.lagnaDeg)}</dd>
        <dt>Muntha</dt><dd>${esc(V.muntha.signName)} · ${ord(V.muntha.house)} house ${badge(V.muntha.good ? 'Favourable' : 'Weak', V.muntha.good ? 'good' : 'bad')}</dd>
        <dt>Varsheshwar</dt><dd>${pchip(yl.planet)} ${badge(yl.strong ? 'Strong' : yl.weak ? 'Weak' : 'Moderate', yl.strong ? 'good' : yl.weak ? 'bad' : 'warn')}<br><small class="muted">${esc(yl.roles)}</small></dd>
      </dl><p class="small"><b>Muntha:</b> ${esc(V.muntha.text)}.</p><p class="small"><b>Year lord ${esc(PL[yl.planet].en)}:</b> ${esc(yl.text)}.</p>
      <p class="muted small">Other office-bearers: ${V.officers.slice(1).map((o) => `${esc(PL[o.planet].en)} (${esc(o.roles)})`).join('; ') || '—'}</p></div>
      <figure class="card chartcard"><figcaption>${hi() ? 'वर्ष कुंडली' : 'Varsha Kundali'}<small>Solar-return chart · ${esc(SG[V.pravesh.lagna].en)} lagna · Mu = Muntha</small></figcaption>${varshaChart(V)}</figure>
    </div>
    <h3 class="sec">${bi('Life Areas This Year', 'इस वर्ष जीवन के क्षेत्र')}</h3>
    <div class="grid three">${V.areas.map((a) => `<div class="card area t-${toneOf(a.rating)}"><div class="rs-h"><div><h4>${esc(a.label)} <span class="hi">${esc(a.hi)}</span></h4>${badge(a.rating, toneOf(a.rating))}</div><div class="ring" style="--v:${a.score};--c:var(--${toneOf(a.rating)})"><span>${a.score}</span></div></div><p class="small"><b>${esc(a.verdict)}</b></p>${plist(a.points)}</div>`).join('')}</div>
    <div class="grid two">
      <div class="card box-good"><h3>${bi('Shubh Avsar — Opportunities', 'शुभ अवसर')}</h3>${plist(V.opportunities, 'good')}</div>
      <div class="card box-bad"><h3>${bi('Dhyan Rakhein — Be Careful', 'ध्यान रखें')}</h3>${plist(V.cautions, 'bad')}
        ${V.remedies.length ? `<details class="rem" open><summary>Remedies for this year (Upay)</summary>${V.remedies.map((r) => `<div class="weak"><div>${pchip(r.planet)} <small class="muted">${esc(r.deity)} · ${esc(r.day)}</small></div><div class="mantra">${esc(r.mantra)}<br><small>${esc(r.mantraEn)} — ${r.japa.toLocaleString('en-IN')} japa</small></div><small><b>Daan:</b> ${esc(r.donate)}</small></div>`).join('')}</details>` : ''}</div>
    </div>
    <div class="card"><h3>${bi('Month by Month', 'मासिक फल')}</h3>${vbars(V.months.map((m) => m.score), mt, { line: 50, max: 100, colorOf: (v) => (v >= 68 ? 'var(--good)' : v >= 55 ? '#74b816' : v >= 42 ? 'var(--gold)' : 'var(--bad)') })}
      <div class="grid months">${V.months.map((m) => { const cur = now >= m.s && now < m.e; return `<div class="mcard t-${toneOf(m.label)} ${cur ? 'cur' : ''}"><div class="mh"><b>${fDM(m.s)} – ${fDM(m.e)}</b>${badge(m.label, toneOf(m.label))}</div><div class="small muted">Dasha ${m.dasha.map((d) => esc(pShort(d))).join(' / ')}${cur ? ' · <b>this month</b>' : ''}</div>${plist([...m.highlights.map((t) => ({ text: t, tone: 'good' })), ...m.cautions.map((t) => ({ text: t, tone: 'bad' })), ...m.events.map((t) => ({ text: t, tone: 'neutral' }))])}</div>`; }).join('')}</div></div>
    <div class="grid two">
      <div class="card"><h3>${bi('Dasha Periods This Year', 'इस वर्ष की दशा')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Period</th><th>From</th><th>To</th><th>Nature</th></tr></thead><tbody>${V.dashas.map((d) => `<tr class="${now >= d.s && now < d.e ? 'curow' : ''}"><td>${pchip(d.md)} – ${pchip(d.ad)}</td><td>${fDate(d.s)}</td><td>${fDate(d.e)}</td><td>${badge(d.label, toneOf(d.label))}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><h3>${bi('Slow Transits & Eclipses', 'गोचर व ग्रहण')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Graha</th><th>Sign</th><th>Period</th><th>From Moon</th><th></th></tr></thead><tbody>${V.transits.filter((t) => t.p !== 'Ke').map((t) => `<tr><td>${pchip(t.p)}</td><td>${esc(sName(t.sign))}</td><td>${fDate(Math.max(t.s, V.start))} – ${fDate(Math.min(t.e, V.end))}</td><td>${ord(t.houseFromMoon)}</td><td>${badge(t.good ? 'Good' : 'Tough', t.good ? 'good' : 'warn')}</td></tr>`).join('')}</tbody></table></div>
      ${V.eclipses.length ? `<ul class="ing small">${V.eclipses.map((e) => `<li>${e.type === 'Solar' ? '🌑' : '🌕'} <b>${esc(e.kind)} ${esc(e.type.toLowerCase())} eclipse</b> — ${fDate(e.at)} in ${esc(e.signName)} <span class="muted">(${ord(e.houseFromMoon)} from Moon${e.kind === 'penumbral' ? ', penumbral — usually not observed ritually' : ''})</span></li>`).join('')}</ul><p class="muted small">Global eclipse dates; local visibility not checked.</p>` : ''}</div>
    </div>
    ${patyayiniHTML(V)}
    <p class="muted small">Method: Tajika Varsha Pravesh (sidereal solar return at the birthplace), Muntha and a simplified Varsheshwar selection; monthly scores combine natal Vimshottari Antardasha/Pratyantar quality, Gochar from the natal Moon and the planets' own Ashtakavarga bindus.</p>`;
}

// ---------------- Life report ----------------
const WT = { marriage: 'Likely marriage periods (dasha + Jupiter–Saturn double transit)', career: 'Career growth periods', wealth: 'Wealth-building periods', health: 'Periods needing extra health care', foreign: 'Likely travel / relocation periods', property: 'Property / vehicle periods' };
function windowsTable(sec, now) {
  if (!sec.windows?.length) return '';
  return `<h4 class="mt">${esc(sec.windowsTitle || WT[sec.key] || 'Key periods')}</h4><div class="table-wrap"><table class="tbl small"><thead><tr><th>Dasha</th><th>From</th><th>To</th><th>Strength</th></tr></thead><tbody>${sec.windows.map((w) => `<tr class="${w.current ? 'curow' : ''} ${w.past ? 'past' : ''}"><td>${pchip(w.md)} – ${pchip(w.ad)}</td><td>${fDate(w.s)}</td><td>${fDate(w.e)}</td><td>${badge(w.strength, w.strength === 'Strong' ? 'good' : w.strength === 'Moderate' ? 'warn' : '')}${w.current ? ' ' + badge('now', 'good') : w.past ? ' <small class="muted">past</small>' : ''}</td></tr>`).join('')}</tbody></table></div>`;
}
function reportCard(sec, now) {
  const tone = toneOf(sec.rating);
  return `<div class="card rsec ${sec.key === 'marriage' ? 'wide' : ''}"><div class="rs-h"><div><h3>${esc(sec.title)} <span class="hi">${esc(sec.hi)}</span></h3>${badge(sec.rating, tone)}</div><div class="ring" style="--v:${sec.score};--c:var(--${tone})"><span>${sec.score}</span></div></div>
    <p>${esc(hi() && sec.key === 'personality' ? LAGNA_HI[state.k.lagna.sign] : sec.summary)}</p>
    ${sec.key === 'marriage' ? `<div class="mgrid"><div><dl class="kv facts">${sec.facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><h4 class="mt">Spouse indications <span class="hi">जीवनसाथी के संकेत</span></h4>${plist(sec.traits.map((t) => ({ text: t, tone: 'neutral' })))}<div class="small">Love-marriage tendency <div class="meter"><i style="width:${sec.loveScore}%"></i></div> ${sec.loveScore}%</div></div><div>${plist(sec.points)}${windowsTable(sec, now)}</div></div>` : `${plist(sec.points)}${windowsTable(sec, now)}`}</div>`;
}
function panelLife(k) {
  const R = k.report;
  if (!R) return '<div class="card">Life report unavailable.</div>';
  const now = k.meta.computedAt, birth = k.meta.utc;
  const qc = (l) => ({ Excellent: '#2b8a3e', Good: '#74b816', Mixed: '#f59f00', Challenging: '#e03131' }[l]);
  const n = R.numerology;
  const numCard = (t, x) => (x ? `<div class="numc"><div class="numn" style="--pc:${PL[x.planet].color}">${x.number}</div><div><b>${t}</b> · ${esc(x.planetName)}<br><small>${esc(x.traits)}</small><br><small class="muted">Lucky day ${esc(x.day)} · colours ${esc(x.color)} · friendly numbers ${x.friends.join(', ')}</small></div></div>` : '');
  return `<div class="card lsum"><h3>${bi('Jeevan Saar — Your Life at a Glance', 'जीवन सार')}</h3>${R.summary.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    <div class="card"><h3>${bi('Life Phases (Mahadasha)', 'जीवन के चरण')}</h3>
      ${timeline({ segments: R.phases, start: birth, end: birth + 100 * 365.2425 * 86400000, now, birth, tz: tzOf(), colorOf: (g) => qc(g.label), labelOf: (g, full) => (full ? `${PL[g.lord].en} Mahadasha (${g.label}): ${fDate(g.s)} – ${fDate(g.e)}` : pShort(g.lord)) })}
      <div class="legendline"><span style="color:#2b8a3e">■ Excellent</span> <span style="color:#74b816">■ Good</span> <span style="color:#f59f00">■ Mixed</span> <span style="color:#e03131">■ Challenging</span></div>
      <div class="table-wrap"><table class="tbl small"><thead><tr><th>Mahadasha</th><th>Years</th><th>Age</th><th>Nature</th><th>What it brings</th></tr></thead><tbody>${R.phases.map((p) => `<tr class="${p.current ? 'curow' : ''} ${p.e < now ? 'past' : ''}"><td>${pchip(p.lord)}</td><td class="mono">${L(Math.max(p.s, birth)).getUTCFullYear()}–${L(p.e).getUTCFullYear()}</td><td class="mono">${p.ageFrom.toFixed(0)}–${p.ageTo.toFixed(0)}</td><td>${badge(p.label, toneOf(p.label))}</td><td><small>${esc(p.text)}</small></td></tr>`).join('')}</tbody></table></div></div>
    ${reportCard(R.personality, now)}
    <div class="grid two">${R.sections.map((s) => reportCard(s, now)).join('')}${(k.vargaAnalysis || []).map((s) => reportCard(s, now)).join('')}</div>
    <div class="card"><h3>${bi('Numerology', 'अंक ज्योतिष')}</h3><div class="grid three nums">${numCard('Moolank (root)', n.moolank)}${numCard('Bhagyank (destiny)', n.bhagyank)}${numCard('Naamank (name)', n.naamank)}</div>${n.harmony != null ? `<p class="small">${n.harmony ? '✓ Your name number is in harmony with your birth numbers.' : 'Your name number is not among the friendly numbers of your Moolank — some numerologists suggest a spelling adjustment.'}</p>` : ''}</div>
    <p class="muted small">These are rule-based readings from classical Parashari/Jaimini principles (7th house & lord, karakas, Navamsha, Upapada, dasha and Jupiter–Saturn double transit for timing). Treat them as tendencies, not certainties.</p>`;
}

let MORE = null;
const more = () => (MORE ||= panelsMore({ hi, bi, badge }));
const TABS = [
  ['explore', 'Chart Explorer', 'कुंडली समझें', (k) => explorer(k, state.lang)],
  ['overview', 'Overview', 'सारांश', panelOverview], ['year', 'Is Saal · Varshphal', 'वर्षफल', panelYear], ['life', 'Life Report', 'जीवन फल', panelLife],
  ['charts', 'Divisional Charts', 'वर्ग कुंडलियाँ', panelCharts], ['planets', 'Planets & Houses', 'ग्रह', panelPlanets],
  ['panchang', 'Panchang', 'पंचांग', panelPanchang], ['dasha', 'Dasha', 'दशा', panelDasha], ['doshas', 'Doshas', 'दोष', panelDoshas],
  ['yogas', 'Yogas', 'योग', panelYogas], ['av', 'Ashtakavarga', 'अष्टकवर्ग', panelAV], ['strength', 'Strength', 'बल', panelStrength],
  ['jaimini', 'Jaimini', 'जैमिनी', panelJaimini], ['kp', 'KP System', 'केपी', panelKP], ['adv', 'Advanced', 'विशेष', panelAdvanced],
  ['transit', 'Gochar', 'गोचर', panelTransit], ['remedies', 'Remedies', 'उपाय', panelRemedies], ['lk', 'Lal Kitab', 'लाल किताब', panelLK],
  ['predictions', 'Predictions', 'फलादेश', panelPredictions],
  ['pitra', 'Pitra Dosh', 'पितृ दोष', (k) => more().panelPitra(k)], ['rashifal', 'Rashifal', 'राशिफल', (k) => more().panelRashifal(k)], ['vrat', 'Vrat & Festivals', 'व्रत-त्योहार', (k) => more().panelVrat(k)],
];

const xpLabel = () => (state.xpOpen ? (hi() ? 'व्याख्या छुपाएँ' : 'Hide explanations') : (hi() ? 'सब समझाएँ' : 'Explain all'));
const xpShort = () => (state.xpOpen ? (hi() ? 'छुपाएँ' : 'Hide') : (hi() ? 'समझाएँ' : 'Explain'));
function syncNavToggle() {
  const b = $('#navToggle'); if (!b) return;
  b.setAttribute('aria-expanded', String(!state.navCollapsed));
  b.title = state.navCollapsed ? (hi() ? 'साइडबार दिखाएँ' : 'Expand sidebar') : (hi() ? 'साइडबार छुपाएँ' : 'Collapse sidebar');
  b.setAttribute('aria-label', b.title);
}
function openNav() { const d = $('#dash'); if (!d) return; d.classList.add('nav-open'); $('#navOpen')?.setAttribute('aria-expanded', 'true'); setTimeout(() => ($('.sidenav .tabs button.on') || $('#sectionSearch'))?.focus({ preventScroll: true }), 60); }
function closeNav(focusBar) { const d = $('#dash'); if (!d || !d.classList.contains('nav-open')) return; d.classList.remove('nav-open'); $('#navOpen')?.setAttribute('aria-expanded', 'false'); if (focusBar) $('#navOpen')?.focus(); }
function updateMobileBar(id) {
  const t = TABS.find(([key]) => key === id); const bar = $('#navOpen'); if (!t || !bar) return;
  bar.querySelector('.ic').innerHTML = ICONS[id] || ICONS.info;
  $('#navCurrent').textContent = hi() ? t[2] : t[1];
  const order = NAV_ORDER.filter((x) => TABS.some(([k]) => k === x)), pos = order.indexOf(id) + 1;
  const np = $('#navPos'); if (np) np.textContent = hi() ? `अनुभाग ${pos} / ${order.length}` : `Section ${pos} / ${order.length}`;
}
function renderResult() {
  const k = state.k;
  if (!k) return;
  const i = k.input, P = k.planets;
  const cur = k.dasha.current.vimshottari;
  $('#result').innerHTML = `<div class="rhead card">
      <div class="rtitle"><div class="om">ॐ</div><div><h2>${esc(i.name || 'Janam Kundali')}</h2>
      <p>${fDate(k.meta.utc)} · ${esc(i.time.slice(0, 5))} (${tzLabel(i.tz)}) · ${esc(i.place || `${i.lat.toFixed(3)}, ${i.lon.toFixed(3)}`)}</p></div></div>
      <div class="kchips"><div><span>Lagna</span><b>${esc(sName(k.lagna.sign))}</b></div><div><span>Rashi</span><b>${esc(sName(P.Mo.sign))}</b></div><div><span>Nakshatra</span><b>${esc(hi() ? NK[P.Mo.nakshatra - 1].hi : P.Mo.nakName)} ${P.Mo.pada}</b></div><div><span>Dasha</span><b>${cur.slice(0, 2).map((c) => esc(pShort(c.lord))).join(' / ') || '—'}</b></div></div>
      <div class="ractions notr"><button class="btn ghost" id="btnXp" data-short="${xpShort()}" aria-pressed="${state.xpOpen}" title="${hi() ? 'हर अनुभाग की आसान व्याख्या खोलें' : 'Open the plain-language guide under every section'}">${ICONS.info}<span>${xpLabel()}</span></button><button class="btn ghost" id="btnEdit" data-short="${hi() ? 'बदलें' : 'Edit'}">${ICONS.edit}<span>${hi() ? 'बदलें' : 'Edit'}</span></button><button class="btn ghost" id="btnShare" data-short="${hi() ? 'साझा' : 'Share'}">${ICONS.share}<span>${hi() ? 'साझा करें' : 'Share'}</span></button><button class="btn ghost" id="btnJson" data-short="JSON" title="${hi() ? 'पूरा डेटा JSON में' : 'Download the full chart data as JSON'}">${ICONS.download}<span>JSON</span></button><button class="btn primary" id="btnPrint" data-short="${hi() ? 'रिपोर्ट' : 'Export'}">${ICONS.report}<span>${hi() ? 'रिपोर्ट / पीडीएफ' : 'Export report'}</span></button></div>
    </div>
    <div class="dash${state.navCollapsed ? ' nav-collapsed' : ''}" id="dash">
    ${sideNavHTML(TABS, state.tab, hi())}
    <div class="sn-backdrop" id="navBackdrop" aria-hidden="true"></div>
    <div class="dash-main">
    ${mobileBarHTML(TABS, state.tab, hi())}
    <div id="trStatus" class="trstatus" hidden></div>
    ${store.get('kp.hintOff', false) ? '' : `<p class="xphint notr"><span class="xpi">i</span><span>${hi() ? 'ज्योतिष नहीं जानते? कोई बात नहीं — हर तालिका और चार्ट के नीचे “इसका क्या अर्थ है?” पर क्लिक करें: वह क्या है, कैसे पढ़ें और आपकी कुंडली में क्या कहता है, सब आसान भाषा में।' : 'New to astrology? Under every table and chart, click “What does this mean?” — it explains what it is, how to read it and what it says about your chart, in plain language.'}</span><button type="button" class="xphint-x" aria-label="${hi() ? 'सुझाव बंद करें' : 'Dismiss tip'}">✕</button></p>`}
    ${TABS.map(([id, en, h, fn]) => `<section class="panel ${state.tab === id ? 'on' : ''}" id="p-${id}" role="tabpanel" aria-labelledby="tab-${id}" data-title="${esc(en)} · ${esc(h)}">${panelHeadHTML(id, en, h, hi())}${safe(fn, k)}</section>`).join('')}
    </div>
    </div>`;
  $('#result').hidden = false;
  syncNavToggle();
  document.body.classList.add('has-result');
  document.body.classList.remove('editing');
  localize($('#result'));
  if (hi()) translateLater($('.panel.on'));
}
function safe(fn, k) { try { return fn(k); } catch (e) { console.error(e); return `<div class="card bad">Could not render this section: ${esc(e.message)}</div>`; } }

function switchTab(id) {
  if (!TABS.some(([key]) => key === id)) return;
  state.tab = id;
  if ($('#sectionSelect')) $('#sectionSelect').value = id;
  $$('.tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.tab === id); b.tabIndex = b.dataset.tab === id ? 0 : -1; });
  $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
  const ab = $('.tabs button.on'); const list = $('.sidenav .tabs');
  if (ab && list && innerWidth > 900) { const r = ab.getBoundingClientRect(), lr = list.getBoundingClientRect(); if (r.top < lr.top || r.bottom > lr.bottom) list.scrollTo({ top: ab.offsetTop - list.clientHeight / 2, behavior: 'smooth' }); }
  updateMobileBar(id); closeNav();
  $$('.panel').forEach((p) => p.classList.toggle('on', p.id === 'p-' + id));
  if (hi()) translateLater($('#p-' + id));
  const dm = $('.dash-main'); if (dm && dm.getBoundingClientRect().top < 0) window.scrollTo({ top: dm.getBoundingClientRect().top + scrollY - (innerWidth > 900 ? 74 : 8), behavior: 'smooth' });
}

// ---------------- generate ----------------
function generate(input, { scroll = true } = {}) {
  const btn = $('#btnGen');
  if (btn.disabled) return;
  btn.classList.add('busy'); btn.disabled = true;
  setTimeout(() => {
    try {
      state.k = computeKundali(input);
      state.vp = null;
      state.k.input.tzName = input.tzName;
      state.varga = 'D1';
      renderResult();
      if ($('#rememberProfile').checked) saveProfile(input);
      $('#home').classList.add('collapsed');
      history.replaceState(null, '', '#/k/' + encodeInput(input));
      if (scroll) $('#result').scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      console.error(e);
      $('.ferr', $('#f-main')).textContent = 'Could not compute: ' + e.message;
    } finally { btn.classList.remove('busy'); btn.disabled = false; }
  }, 30);
}
const encodeInput = (i) => btoa(unescape(encodeURIComponent(JSON.stringify({ n: i.name, g: i.gender, d: i.date, t: i.time, p: i.place, la: i.lat, lo: i.lon, z: i.tz, zn: i.tzName, a: i.ayanamsa, nd: i.node })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decodeInput = (s) => { const o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); return { name: o.n || '', gender: o.g, date: o.d, time: o.t, place: o.p, lat: o.la, lon: o.lo, tz: o.z, tzName: o.zn, ayanamsa: o.a, node: o.nd }; };

function saveProfile(input) {
  const list = store.get('kp.profiles', []).filter((p) => !(p.date === input.date && p.time === input.time && p.lat === input.lat && p.name === input.name));
  list.unshift(input);
  store.set('kp.profiles', list.slice(0, 8));
  renderProfiles();
}
function renderProfiles() {
  const list = store.get('kp.profiles', []);
  const el = $('#profiles');
  if (!el) return;
  el.innerHTML = list.length ? `<span class="muted small">Recent:</span>${list.map((p, i) => `<button class="pill" data-prof="${i}" title="${esc(p.place)}">${esc(p.name || 'Unnamed')} · ${esc(p.date)}</button>`).join('')}<button class="pill ghost" id="clrProf" title="Clear saved profiles">✕</button>` : '';
}

// ---------------- matching ----------------
function renderMatch(m) {
  const tone = m.verdict.tone;
  const mini = (c, label) => {
    const items = Array.from({ length: 12 }, (_, h) => IDS.filter((p) => c.planets[p] === (c.lagnaSign + h) % 12).map((p) => ({ t: pShort(p), c: PL[p].color })));
    return `<figure class="card chartcard"><figcaption>${esc(c.name || label)}<small>${esc(c.lagna)} Lagna · ${esc(c.rashi)} Rashi · ${esc(c.nakshatra)}</small></figcaption>${northChart({ asc: c.lagnaSign, items, title: label })}<p class="small center">Mangal: <b>${esc(c.mangal)}</b> · Kaal Sarp: <b>${esc(c.kaalsarp)}</b></p></figure>`;
  };
  $('#matchResult').innerHTML = `<div class="grid two"><div class="card center"><h3>${bi('Guna Milan Score', 'गुण मिलान')}</h3>${gauge(m.total, 36, { label: `${m.total} / 36`, sub: m.verdict.label, tone: tone === 'good' ? 'var(--good)' : tone === 'warn' ? 'var(--warn)' : 'var(--bad)' })}<p>${badge(m.verdict.label, tone)}</p><p class="small">${esc(m.verdict.text)}</p><p class="small"><b>Manglik:</b> ${esc(m.manglik.text)}</p></div>
    <div class="card"><h3>${bi('Ashtakoota Breakdown', 'अष्टकूट')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Koota</th><th>Boy</th><th>Girl</th><th>Score</th><th>Area</th></tr></thead><tbody>
    ${m.kootas.map((x) => `<tr><td><b>${esc(x.name)}</b> <span class="hi">${esc(x.hi)}</span></td><td>${esc(x.boy)}</td><td>${esc(x.girl)}</td><td><div class="meter ${x.score === 0 ? 'zero' : ''}"><i style="width:${(x.score / x.max) * 100}%"></i></div><b>${x.score}</b>/${x.max}</td><td><small>${esc(x.area)}</small></td></tr>`).join('')}
    <tr class="savrow"><td><b>Total</b></td><td></td><td></td><td><b>${m.total}</b>/36</td><td></td></tr></tbody></table></div>
    ${m.notes.map((n) => `<p class="note ${n.type}">${esc(n.text)}</p>`).join('')}</div></div>
    ${poruthamHTML(m)}
    <div class="grid two">${mini(m.boyChart, 'Boy')}${mini(m.girlChart, 'Girl')}</div>`;
  localize($('#matchResult'));
  if (hi()) translateLater($('#matchResult'));
}

// ---------------- routing / init ----------------
function route() {
  const h = location.hash;
  const wantsMilan = h.startsWith('#/milan');
  const view = h.startsWith('#/api') ? 'api' : 'home';
  if (wantsMilan) setTimeout(() => window.kpOpenBegin?.({ mode: 'milan' }), 60);
  $('#home').hidden = view !== 'home';
  $('#result').hidden = view !== 'home' || !state.k;
  $('#milan').hidden = view !== 'milan';
  $('#api').hidden = view !== 'api';
  $$('.topnav a').forEach((a) => a.classList.toggle('on', a.dataset.view === (wantsMilan ? 'milan' : view)));
  if (h.startsWith('#/k/') && !state.k) {
    try { const inp = decodeInput(h.slice(4)); fillForm($('#f-main'), inp); generate(inp, { scroll: false }); } catch { /* bad link */ }
  }
}

function applyTheme() {
  const t = store.get('kp.theme', null);
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  state.dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

function init() {
  applyTheme();
  $('.brand svg').outerHTML = logo;
  initZoom(hi);
  const themeIcon = () => { const b = $('#themeBtn'); if (b) { const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; b.innerHTML = dark ? ICONS.sun : ICONS.moon; b.title = dark ? 'Switch to light mode' : 'Switch to dark mode'; } };
  themeIcon(); $('#themeBtn').addEventListener('click', () => setTimeout(themeIcon));
  const cr = $('.credit'); if (cr) cr.innerHTML = creditHTML('Crafted with care by');
  $$('[data-origin]').forEach((el) => { el.textContent = location.origin; });
  $$('[data-copy]').forEach((b) => { b.innerHTML = `${ICONS.copy}<span>Copy</span>`; });
  document.addEventListener('click', async (e) => { const b = e.target.closest('[data-copy]'); if (!b) return; const pre = b.closest('.codeblock')?.querySelector('pre'); if (!pre) return; try { await navigator.clipboard.writeText(pre.innerText.trim()); b.classList.add('done'); b.innerHTML = `${ICONS.check}<span>Copied</span>`; setTimeout(() => { b.classList.remove('done'); b.innerHTML = `${ICONS.copy}<span>Copy</span>`; }, 1600); } catch { toast('Select the code and copy it manually.'); } });
  $('#mainForm').innerHTML = personForm('f-main');
  $('#boyForm').innerHTML = personForm('f-boy', { title: 'Boy · वर', gender: false, compact: true });
  $('#girlForm').innerHTML = personForm('f-girl', { title: 'Girl · कन्या', gender: false, compact: true });
  ['f-main', 'f-boy', 'f-girl'].forEach((id) => wirePlace($('#' + id)));
  renderProfiles();
  $('#langBtn').textContent = hi() ? 'EN' : 'हिं';
  $('#styleSel').value = state.style;

  $('#btnGen').addEventListener('click', (e) => { e.preventDefault(); const inp = readForm($('#f-main')); if (inp) generate(inp); });
  $('#f-main').addEventListener('submit', (e) => { e.preventDefault(); $('#btnGen').click(); });
  $('#btnSample').addEventListener('click', () => { fillForm($('#f-main'), { name: 'Sample Native', gender: 'male', date: '1990-08-15', time: '10:30:00', place: 'New Delhi, Delhi, India', lat: 28.6139, lon: 77.209, tz: 5.5, tzName: 'Asia/Kolkata' }); $('#btnGen').click(); });
  $('#btnNow').addEventListener('click', () => {
    const f = $('#f-main');
    const tzName = f.elements.tzName.value;
    const now = new Date();
    let parts;
    try { parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tzName || undefined, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(now).map((x) => [x.type, x.value])); } catch { parts = null; }
    if (parts) { f.elements.date.value = `${parts.year}-${parts.month}-${parts.day}`; f.elements.time.value = `${String(+parts.hour % 24).padStart(2, '0')}:${parts.minute}:${parts.second}`; }
    f.elements.date.dispatchEvent(new Event('change'));
    f.elements.name.value = hi() ? 'प्रश्न कुंडली' : 'Prashna';
    $('#btnGen').click();
  });
  $('#btnMatch').addEventListener('click', () => {
    const b = readForm($('#f-boy')), g = readForm($('#f-girl'));
    if (!b || !g) return;
    try { state.match = computeMatch(b, g); renderMatch(state.match); $('#matchResult').scrollIntoView({ behavior: 'smooth' }); } catch (e) { $('#matchResult').innerHTML = `<div class="card bad">Error: ${esc(e.message)}</div>`; }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'sectionSelect') switchTab(e.target.value);
    if (e.target.id === 'sensitivityMinutes' && state.k) $('#sensitivityResult').innerHTML = sensitivity(state.k, +e.target.value, state.lang);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'sectionSearch') filterNav($('#sideNav'), e.target.value);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#dash')?.classList.contains('nav-open')) { closeNav(true); return; }
    if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]') && $('#sectionSearch') && !$('#result').hidden) { e.preventDefault(); if (innerWidth <= 900) openNav(); $('#sectionSearch').focus(); return; }
    if (e.target.id === 'sectionSearch') {
      if (e.key === 'Enter') { const first = filterNav($('#sideNav'), e.target.value); if (first) { switchTab(first); e.target.value = ''; filterNav($('#sideNav'), ''); } e.preventDefault(); }
      else if (e.key === 'Escape') { e.target.value = ''; filterNav($('#sideNav'), ''); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); $$('.sidenav .tabs button').find((b) => !b.hidden)?.focus(); }
      return;
    }
    if (!e.target.matches('[role="tab"]') || !['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
    e.preventDefault(); const tabs=$$('.tabs button').filter((b) => !b.hidden); const i=tabs.indexOf(e.target);
    const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+tabs.length)%tabs.length;
    switchTab(tabs[next].dataset.tab); tabs[next].focus();
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.xphint-x')) { store.set('kp.hintOff', true); e.target.closest('.xphint')?.remove(); return; }
    const stepBtn = e.target.closest('#navPrev, #navNext');
    if (stepBtn) { const order = NAV_ORDER.filter((x) => TABS.some(([k]) => k === x)); const i = order.indexOf(state.tab); switchTab(order[(i + (stepBtn.id === 'navNext' ? 1 : -1) + order.length) % order.length]); return; }
    const house=e.target.closest('[data-house]');
    if (house && state.k) { $$('.house-picker button').forEach(b=> { b.classList.toggle('on',b===house); b.setAttribute('aria-pressed',b===house); }); $('#houseDetail').innerHTML=houseDetail(state.k,+house.dataset.house,state.lang); return; }

    const t = e.target.closest('[data-tab],[data-goto],[data-vage],[data-varga],[data-prof],[data-guide],[data-pd],[data-prana],[data-gsel],#btnXp,#navToggle,#navOpen,#navClose,#navBackdrop,#dlgClose,#clrProf,#btnEdit,#btnShare,#btnJson,#btnPrint');
    if (!t) return;
    if (t.dataset.guide) { const [mi, ai] = t.dataset.guide.split(':').map(Number); const md = state.k.dasha.vimshottari.periods[mi], ad = md.sub[ai]; openDlg(`<h3>${bi('Dasha Guide', 'दशा मार्गदर्शन')}</h3>${guideHTML(dashaGuide(state.k, md.lord, ad.lord, ad), ad)}`); return; }
    if (t.dataset.pd) { const [mi, ai, pi] = t.dataset.pd.split(':').map(Number); const md = state.k.dasha.vimshottari.periods[mi], ad = md.sub[ai], pd = ad.sub[pi]; state.sk = vimSub(pd.lord, pd.s, pd.e); openDlg(sookshmaHTML(md.lord, ad.lord, pd.lord, state.sk, hi() ? 'सूक्ष्म दशा (प्राण के लिए क्लिक करें)' : 'Sookshma dasha (click for Prana)')); return; }
    if (t.dataset.prana != null) { const i = +t.dataset.prana, sk = state.sk[i], row = $('#prana-' + i); if (!row.hidden) row.hidden = true; else { row.firstElementChild.innerHTML = `<div class="pdg">${vimSub(sk.lord, sk.s, sk.e).map((x) => `<span class="${Date.now() >= x.s && Date.now() < x.e ? 'curow' : ''}"><b style="color:${PL[x.lord].color}">${esc(pShort(x.lord))}</b> ${fDT(x.s)} – ${fDT(x.e)}</span>`).join('')}</div>`; row.hidden = false; } return; }
    if (t.dataset.gsel) { $$('.gtabs button').forEach((b) => b.classList.toggle('on', b === t)); $('#gsel-ad').hidden = t.dataset.gsel !== 'ad'; $('#gsel-md').hidden = t.dataset.gsel !== 'md'; return; }
    if (t.id === 'dlgClose') { $('#dlg').close(); return; }
    if (t.id === 'navToggle') { state.navCollapsed = !state.navCollapsed; store.set('kp.nav', state.navCollapsed); $('#dash').classList.toggle('nav-collapsed', state.navCollapsed); syncNavToggle(); return; }
    if (t.id === 'navOpen') { openNav(); return; }
    if (t.id === 'navClose' || t.id === 'navBackdrop') { closeNav(true); return; }
    if (t.id === 'btnXp') { state.xpOpen = !state.xpOpen; store.set('kp.xp', state.xpOpen); $$('details.xp').forEach((d) => { d.open = state.xpOpen; }); t.setAttribute('aria-pressed', state.xpOpen); t.querySelector('span').textContent = xpLabel(); t.dataset.short = xpShort(); return; }
    if (t.dataset.tab) switchTab(t.dataset.tab);
    else if (t.dataset.goto) switchTab(t.dataset.goto);
    else if (t.dataset.vage != null) { try { state.vp = varshphal(state.k, Math.max(0, +t.dataset.vage)); $('#p-year').innerHTML = panelYear(state.k); localize($('#p-year')); if (hi()) translateLater($('#p-year')); } catch (err) { console.error(err); toast('Could not compute that year'); } }
    else if (t.dataset.varga) { state.varga = t.dataset.varga; $('#bigchart').innerHTML = bigChart(state.k); $$('.chartbar button').forEach((b) => b.classList.toggle('on', b.dataset.varga === state.varga)); if (t.closest('.mini')) openVarga(state.k, t.dataset.varga); }
    else if (t.dataset.prof != null) { const p = store.get('kp.profiles', [])[+t.dataset.prof]; if (p) { fillForm($('#f-main'), p); generate(p); } }
    else if (t.id === 'clrProf') { store.set('kp.profiles', []); renderProfiles(); }
    else if (t.id === 'btnEdit') { $('#home').classList.remove('collapsed'); $('#home').scrollIntoView({ behavior: 'smooth' }); }
    else if (t.id === 'btnShare') { import('./export.js').then(({openExport}) => openExport(state.k, {lang:state.lang,style:state.style,sharing:true})).catch(() => toast('Could not load report tools. Please reload.')); }
    else if (t.id === 'btnJson') { const blob = new Blob([JSON.stringify(state.k, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `kundali-${(state.k.input.name || 'chart').replace(/\W+/g, '_')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
    else if (t.id === 'btnPrint') { import('./export.js').then(({openExport}) => openExport(state.k, {lang:state.lang,style:state.style})).catch(() => toast('Could not load report tools. Please reload.')); }
  });
  $('#langBtn').addEventListener('click', () => { state.lang = hi() ? 'en' : 'hi'; store.set('kp.lang', state.lang); $('#langBtn').textContent = hi() ? 'EN' : 'हिं'; document.documentElement.lang = hi() ? 'hi' : 'en'; localize(document.body); renderResult(); if (state.match) renderMatch(state.match); });
  $('#styleSel').addEventListener('change', (e) => { state.style = e.target.value; store.set('kp.style', state.style); renderResult(); if (state.match) renderMatch(state.match); });
  $('#themeBtn').addEventListener('click', () => { const cur = document.documentElement.dataset.theme || (state.dark ? 'dark' : 'light'); store.set('kp.theme', cur === 'dark' ? 'light' : 'dark'); applyTheme(); renderResult(); });
  window.addEventListener('hashchange', route);
  setHelpers({ esc, bi, badge, pchip, pName, pShort, sName, dms, fDate, fDT, fTime, ord, hi, toneOf, plist, northChart, southChart, timeline, hbars, state, PL, SG, NK, IDS, SEVEN, tzOf, t, K });
  document.documentElement.lang = hi() ? 'hi' : 'en';
  localize(document.body);
  route();
}
// ---------------- language: dictionary pass + on-device translation for long sentences ----------------
const ORIG = new WeakMap();
function localize(root) {
  if (!root) return;
  try { attachExplainers(root, state.k, state.lang, state.xpOpen); } catch (e) { console.warn(e); }
  try { markZoomables(root, hi()); } catch (e) { console.warn(e); }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && !n.parentElement.closest('script,style,svg,.notr,.en,textarea') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    if (!ORIG.has(n)) ORIG.set(n, n.nodeValue);
    const o = ORIG.get(n), key = o.trim();
    if (!key) continue;
    if (hi() && DICT[key]) n.nodeValue = o.replace(key, DICT[key]);
    else if (!hi() && n.nodeValue !== o) n.nodeValue = o;
  }
}
let TR = null, trMode = null; // 'chrome' | 'server' | 'none'
const trCache = new Map();
try { const saved = JSON.parse(sessionStorage.getItem('kp.tr') || '{}'); Object.entries(saved).forEach(([a, b]) => trCache.set(a, b)); } catch { /* ignore */ }
const saveTrCache = () => { try { sessionStorage.setItem('kp.tr', JSON.stringify(Object.fromEntries([...trCache].slice(-3000)))); } catch { /* ignore */ } };
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function pickTranslator() {
  if (trMode) return trMode;
  try {
    if ('Translator' in self) {
      const av = await withTimeout(self.Translator.availability({ sourceLanguage: 'en', targetLanguage: 'hi' }), 2500);
      if (av === 'available') { TR = await withTimeout(self.Translator.create({ sourceLanguage: 'en', targetLanguage: 'hi' }), 8000); return (trMode = 'chrome'); }
    }
  } catch { /* fall through to server */ }
  return (trMode = 'server');
}
function trStatus(msg, unavailable) {
  const el = $('#trStatus');
  if (!el) return;
  if (unavailable) { el.textContent = 'कुछ लंबे विवरण अभी अंग्रेज़ी में हैं (अनुवाद सेवा उपलब्ध नहीं)। मुख्य फल, लेबल और दशा मार्गदर्शन हिंदी में हैं।'; el.hidden = false; return; }
  el.hidden = !msg;
  el.textContent = msg ? `विवरण का हिंदी अनुवाद हो रहा है… ${msg}` : '';
}
async function translateBatch(list) {
  const mode = await pickTranslator();
  if (mode === 'chrome') { const out = []; for (const x of list) { try { out.push(await TR.translate(x)); } catch { out.push(null); } } return out; }
  const r = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texts: list }) });
  if (!r.ok) throw new Error('translate ' + r.status);
  return (await r.json()).texts;
}
async function translateLater(panel) {
  if (!panel || !hi() || trMode === 'none') return;
  const w = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { const p = n.parentElement; if (!p || p.closest('svg,.notr,.en,.mono,script,style,button')) return NodeFilter.FILTER_REJECT; const v = n.nodeValue.trim(); return v.length > 14 && /[a-z]{3,}/.test(v) && !/[ऀ-ॿ]{2,}/.test(v) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  if (!nodes.length) return;
  const gen = (state.trGen = (state.trGen || 0) + 1);
  const apply = () => { for (const n of nodes) { const key = n.nodeValue.trim(); const out = trCache.get(key); if (out && n.isConnected) n.nodeValue = n.nodeValue.replace(key, out); } };
  apply();
  const todo = [...new Set(nodes.map((n) => n.nodeValue.trim()).filter((k) => !trCache.has(k) && !/[ऀ-ॿ]{2,}/.test(k)))];
  if (!todo.length) return;
  let done = 0;
  trStatus(`0/${todo.length}`);
  try {
    const chunks = [];
    for (let i = 0; i < todo.length; i += 24) chunks.push(todo.slice(i, i + 24));
    let ci = 0;
    await Promise.all(Array.from({ length: trMode === 'chrome' ? 1 : 3 }, async () => {
      while (ci < chunks.length) {
        if (!hi() || gen !== state.trGen) return;
        const chunk = chunks[ci++];
        let out;
        try { out = await translateBatch(chunk); } catch (e) { if (/ (403|404|501)$/.test(e.message)) throw e; continue; }
        chunk.forEach((k, j) => { if (out[j]) trCache.set(k, out[j]); });
        done += chunk.length;
        apply();
        trStatus(`${done}/${todo.length}`);
      }
    }));
    if (!hi() || gen !== state.trGen) return;
    saveTrCache();
    if (gen === state.trGen) trStatus(null);
  } catch (e) {
    console.warn('translation unavailable:', e.message);
    trMode = 'none';
    trStatus(null, true);
  }
}
function openDlg(html) { $('#dlgBody').innerHTML = html; localize($('#dlgBody')); if (hi()) translateLater($('#dlgBody')); $('#dlg').showModal(); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600); }

init();
