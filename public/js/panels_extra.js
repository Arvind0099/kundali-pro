// Extra report panels: KP, Advanced (special points, avasthas, tara bala, Sudarshan), Lal Kitab,
// dasha guide, Ashtottari & Chara dasha, Nabhasa yogas, Prastara AV, Bhavesh phal.
import { sudarshanChakra } from './charts.js';

let H = null;
export const setHelpers = (h) => { H = h; };
const L = (x) => (x && typeof x === 'object' && 'en' in x ? (H.hi() ? x.hi : x.en) : x);

export function guideHTML(g, span) {
  const { esc, bi, badge, toneOf, fDate } = H;
  const sect = (title, hiT, items, tone, icon) => `<div class="gbox g-${tone}"><h4>${icon} ${bi(title, hiT)}</h4><ul class="plist">${items.map((x) => `<li class="${tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : 'neutral'}">${esc(L(x))}</li>`).join('')}</ul></div>`;
  return `<div class="guide notr"><p class="gov">${badge(H.hi() ? g.labelHi : g.label, toneOf(g.label))} ${esc(L(g.overview))}</p>${span ? `<p class="muted small">${fDate(span.s)} → ${fDate(span.e)}</p>` : ''}
    <div class="ggrid">${sect('What it can bring', 'क्या मिल सकता है', g.good, 'good', '✦')}${sect('Watch out — risks', 'किस बात का खतरा', g.risk, 'bad', '⚠')}${sect('Do', 'क्या करें', g.do, 'good', '✓')}${sect("Don't", 'क्या न करें', g.dont, 'bad', '✗')}${sect('Money advice', 'धन का उपयोग', g.money, 'neutral', '₹')}</div></div>`;
}

export function dashaExtras(k) {
  const { esc, bi, badge, pchip, fDate, timeline, PL, SG, state, tzOf, toneOf } = H;
  const now = k.meta.computedAt, birth = k.meta.utc;
  const end = birth + 100 * 365.2425 * 86400000;
  const g = k.dasha.guide;
  const guide = g ? `<div class="card"><h3>${bi('Dasha Guide — what this period brings', 'दशा मार्गदर्शन — इस समय क्या होगा')}</h3>
    <div class="seg gtabs"><button class="on" data-gsel="ad">${esc(PL[g.ad.md][H.hi() ? 'hi' : 'en'])} – ${esc(PL[g.ad.ad][H.hi() ? 'hi' : 'en'])} ${H.t('Antardasha')}</button><button data-gsel="md">${esc(PL[g.md.md][H.hi() ? 'hi' : 'en'])} ${H.t('Mahadasha')}</button></div>
    <div id="gsel-ad">${guideHTML(g.ad, k.dasha.current.vimshottari[1])}</div><div id="gsel-md" hidden>${guideHTML(g.md, k.dasha.current.vimshottari[0])}</div>
    <p class="muted small">${H.hi() ? 'किसी भी अंतर्दशा का मार्गदर्शन देखने के लिए नीचे तालिका में "मार्गदर्शन" दबाएँ।' : 'Tap “Guide” on any Antardasha row below to see its own guidance.'}</p></div>` : '';
  const A = k.dasha.ashtottari;
  const ashto = `<div class="card"><h3>${bi('Ashtottari Dasha (108 years)', 'अष्टोत्तरी दशा')} ${badge(A.applicable ? H.t('Applicable') : H.t('Secondary'), A.applicable ? 'good' : '')}</h3><p class="small muted">${esc(A.rule)}</p>
    ${timeline({ segments: A.periods, start: birth, end, now, birth, tz: tzOf(), colorOf: (x) => PL[x.lord].color, labelOf: (x, full) => (full ? `${PL[x.lord].en} ${x.years}y: ${fDate(x.s)} – ${fDate(x.e)}` : H.pShort(x.lord)) })}
    <div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Mahadasha')}</th><th>${H.t('Years')}</th><th>${H.t('From')}</th><th>${H.t('To')}</th><th>${H.t('Antardasha')}</th></tr></thead><tbody>${A.periods.map((p) => `<tr class="${now >= p.s && now < p.e ? 'curow' : ''} ${p.e < birth ? 'past' : ''}"><td>${pchip(p.lord)}</td><td>${p.years}</td><td>${fDate(p.s)}</td><td>${fDate(p.e)}</td><td><details class="pd"><summary>${p.sub.length}</summary><div class="pdg">${p.sub.map((x) => `<span class="${now >= x.s && now < x.e ? 'curow' : ''}"><b style="color:${PL[x.lord].color}">${esc(H.pShort(x.lord))}</b> ${fDate(x.s)} – ${fDate(x.e)}</span>`).join('')}</div></details></td></tr>`).join('')}</tbody></table></div></div>`;
  const C = k.dasha.chara;
  const chara = `<div class="card"><h3>${bi('Jaimini Chara Dasha', 'जैमिनी चर दशा')}</h3><p class="small muted">${H.hi() ? `के.एन. राव पद्धति · क्रम: ${C.direction === 'Reverse' ? 'विपरीत' : 'सीधा'} (लग्न से नवम ${SG.find((s) => s.en === C.ninthSign).hi})` : `K.N. Rao method · ${C.direction} sequence (9th from lagna is ${C.ninthSign}). Sign dashas — results of the sign, its occupants and aspects.`}</p>
    ${timeline({ segments: C.periods, start: birth, end, now, birth, tz: tzOf(), colorOf: (x) => ['#e8590c', '#5c940d', '#1c7ed6', '#7048e8'][x.sign % 4], labelOf: (x, full) => (full ? `${SG[x.sign].en} ${x.years}y: ${fDate(x.s)} – ${fDate(x.e)}` : (H.hi() ? SG[x.sign].hi : SG[x.sign].en.slice(0, 3))) })}
    <div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Sign')}</th><th>${H.t('House')}</th><th>${H.t('Lord')}</th><th>${H.t('Years')}</th><th>${H.t('From')}</th><th>${H.t('To')}</th></tr></thead><tbody>${C.periods.filter((p) => p.cycle === 1 || p.s < end).slice(0, 24).map((p) => `<tr class="${now >= p.s && now < p.e ? 'curow' : ''}"><td><b>${esc(H.sName(p.sign))}</b></td><td>${p.houseFromLagna}</td><td>${pchip(p.lord)}</td><td>${p.years}</td><td>${fDate(p.s)}</td><td>${fDate(p.e)}</td></tr>`).join('')}</tbody></table></div></div>`;
  return { guide, ashto, chara };
}

export function sookshmaHTML(md, ad, pd, list, depthLabel) {
  const { esc, pchip, fDT } = H;
  return `<h3>${esc(depthLabel)}</h3><p class="small muted">${pchip(md)} › ${pchip(ad)} › ${pchip(pd)}</p><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Period')}</th><th>${H.t('From')}</th><th>${H.t('To')}</th><th></th></tr></thead><tbody>${list.map((x, i) => `<tr class="${Date.now() >= x.s && Date.now() < x.e ? 'curow' : ''}"><td>${pchip(x.lord)}</td><td>${fDT(x.s)}</td><td>${fDT(x.e)}</td><td>${x.prana ? '' : `<button class="link" data-prana="${i}">Prana ›</button>`}</td></tr><tr class="prana-row" id="prana-${i}" hidden><td colspan="4"></td></tr>`).join('')}</tbody></table></div>`;
}

export function yogaExtras(k) {
  const { esc, bi, badge } = H;
  return `<h3 class="sec">${bi('Nabhasa Yogas (sky patterns)', 'नाभस योग')}</h3><p class="muted small">${H.hi() ? 'BPHS के 32 नाभस योग — आश्रय, दल, आकृति व संख्या — ग्रहों के आकाशीय विन्यास पर आधारित।' : "BPHS's 32 Nabhasa yogas — Ashraya, Dala, Akriti and Sankhya — judged from the overall pattern of the seven planets."}</p>
    <div class="grid three">${k.nabhasa.map((y) => `<div class="card yoga"><div class="yh"><h4>${esc(H.hi() ? y.hi : y.name)}</h4>${badge(y.group)}</div><div class="hi">${esc(H.hi() ? y.name : y.hi)}</div><p>${esc(y.desc)}</p></div>`).join('')}</div>`;
}

export function avExtras(k) {
  const { esc, bi, pchip, SG, SEVEN } = H;
  const lag = k.lagna.sign;
  const C = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'La'];
  return `<div class="card"><h3>${bi('Prastara Ashtakavarga', 'प्रस्तार अष्टकवर्ग')} <small class="muted">${H.hi() ? 'किस ग्रह ने किस भाव में बिंदु दिया' : 'which contributor gives a bindu in which house'}</small></h3>
    ${SEVEN.map((p) => `<details class="md"><summary>${pchip(p)} <span class="muted">${k.ashtakavarga.totals[p]} ${H.hi() ? 'बिंदु' : 'bindus'}</span></summary><div class="table-wrap"><table class="tbl av small"><thead><tr><th></th>${Array.from({ length: 12 }, (_, h) => `<th>H${h + 1}<br><small>${esc(H.hi() ? SG[(lag + h) % 12].hi : SG[(lag + h) % 12].en.slice(0, 3))}</small></th>`).join('')}</tr></thead><tbody>
    ${C.map((c) => `<tr><td>${c === 'La' ? `<b>${H.t('Lagna')}</b>` : pchip(c)}</td>${Array.from({ length: 12 }, (_, h) => { const v = k.ashtakavarga.prastara[p][c][(lag + h) % 12]; return `<td class="${v ? 'dotc' : ''}">${v ? '●' : '·'}</td>`; }).join('')}</tr>`).join('')}
    <tr class="savrow"><td><b>${H.t('Total')}</b></td>${Array.from({ length: 12 }, (_, h) => `<td><b>${k.ashtakavarga.bav[p][(lag + h) % 12]}</b></td>`).join('')}</tr></tbody></table></div></details>`).join('')}</div>`;
}

export function transitExtras(k) {
  const { esc, bi, badge, NK } = H;
  const mo = k.transit.planets.find((p) => p.id === 'Mo');
  const ni = NK.findIndex((n) => n.en === mo.nakName);
  const tara = k.advanced.taras[ni];
  const cb = [1, 3, 6, 7, 10, 11].includes(mo.houseFromMoon);
  const T = k.advanced.taras;
  const grid = [1, 2, 3].map((cy) => `<tr><td class="muted">${cy}</td>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((t) => { const x = T.find((y) => y.cycle === cy && y.tara === t); return `<td class="${x.good === true ? 'tg' : x.good === false ? 'tb' : ''} ${x.index === ni ? 'tnow' : ''}">${esc(H.hi() ? x.hi : x.name)}</td>`; }).join('')}</tr>`).join('');
  return `<div class="grid two"><div class="card"><h3>${bi("Today's Tara & Chandra Bala", 'आज का तारा व चंद्र बल')}</h3><dl class="kv">
      <dt>${H.hi() ? 'आज का नक्षत्र' : "Today's Moon nakshatra"}</dt><dd>${esc(H.hi() ? NK[ni].hi : mo.nakName)}</dd>
      <dt>${H.hi() ? 'तारा' : 'Tara'}</dt><dd>${esc(tara.taraName)} ${badge(tara.good === true ? H.t('Favourable') : tara.good === false ? H.t('Challenging') : H.t('Mixed'), tara.good === true ? 'good' : tara.good === false ? 'bad' : 'warn')}<br><small class="muted">${esc(tara.meaning)}</small></dd>
      <dt>${H.hi() ? 'चंद्र बल' : 'Chandra Bala'}</dt><dd>${H.hi() ? `चंद्र आपकी राशि से ${mo.houseFromMoon}वें` : `Moon ${mo.houseFromMoon}th from natal Moon`} ${badge(cb ? H.t('Favourable') : H.t('Challenging'), cb ? 'good' : 'bad')}</dd></dl>
      <p class="muted small">${H.hi() ? 'शुभ कार्य के लिए तारा और चंद्र बल दोनों अनुकूल हों तो उत्तम।' : 'For important work, choose days when both Tara and Chandra Bala are favourable.'}</p></div>
    <div class="card"><h3>${bi('Tara Bala Chakra', 'तारा बल चक्र')}</h3><div class="table-wrap"><table class="tbl small tara"><thead><tr><th>#</th>${k.advanced.taras.slice(0, 0).join('')}${['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'P.Mitra'].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${grid}</tbody></table></div><p class="legendline"><span class="good">■ ${H.t('Favourable')}</span> <span class="bad">■ ${H.t('Challenging')}</span> · ${H.hi() ? 'नीली रेखा = आज' : 'outlined = today'}</p></div></div>`;
}

// ---------------- Gochar depth: vedha/kakshya, transit hits, shubh-din calendar, today's panchang
export function gocharDeep(k) {
  const { esc, bi, badge, pchip, fDate, fTime, PL, SG, NK } = H;
  const G = k.gochar || {};
  const tr = Object.fromEntries(k.transit.planets.map((t) => [t.id, t]));
  const depth = (G.depth || []).map((d) => `<tr><td>${pchip(d.id)}</td><td>${tr[d.id].houseFromMoon}</td><td>${d.vedha ? `${badge(H.hi() ? 'वेध' : 'Vedha', 'bad')} <small>${H.hi() ? 'भाव' : 'house'} ${d.vedha.house} · ${d.vedha.by.map((p) => esc(H.pShort(p))).join(', ')}</small>` : '—'}</td><td>${d.kakshya ? `${d.kakshya.index} · ${d.kakshya.lord === 'La' ? H.t('Lagna') : esc(H.pShort(d.kakshya.lord))} ${badge(d.kakshya.bindu ? (H.hi() ? 'बिंदु' : 'bindu') : (H.hi() ? 'शून्य' : 'no bindu'), d.kakshya.bindu ? 'good' : 'warn')} <small class="muted">BAV ${d.kakshya.bav}</small>` : '—'}</td><td>${badge(d.net, /^Good/.test(d.net) ? 'good' : /eased|weak/.test(d.net) ? 'warn' : 'bad')}</td></tr>`).join('');
  const T = G.today;
  const today = T ? `<div class="card"><h3>${bi("Today's Panchang", 'आज का पंचांग')} <small class="muted">${esc(k.input.place || '')}</small></h3><dl class="kv">
    <dt>${H.t('Tithi')}</dt><dd>${H.hi() ? `${T.tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} ${esc(T.tithi.hi)}` : `${esc(T.tithi.paksha)} ${esc(T.tithi.name)}`} <small class="muted">→ ${fTime(T.tithi.end)}</small></dd>
    <dt>${H.t('Nakshatra')}</dt><dd>${esc(H.hi() ? T.nakshatra.hi : T.nakshatra.name)} ${T.nakshatra.pada} <small class="muted">→ ${fTime(T.nakshatra.end)}</small></dd>
    <dt>${H.t('Yoga')} · ${H.t('Karana')}</dt><dd>${esc(H.hi() ? T.yoga.hi : T.yoga.name)} · ${esc(H.hi() ? T.karana.hi : T.karana.name)}</dd>
    <dt>${H.t('Vara')}</dt><dd>${esc(H.hi() ? T.vara.hi : T.vara.en)}</dd>
    <dt>${H.t('Sunrise')} · ${H.t('Sunset')}</dt><dd>${fTime(T.sunrise)} · ${fTime(T.sunset)}</dd>
    ${T.kaal ? `<dt>${H.t('Rahu Kaal')}</dt><dd class="bad">${fTime(T.kaal.rahu.start)} – ${fTime(T.kaal.rahu.end)}</dd><dt>${H.t('Abhijit')}</dt><dd class="good">${fTime(T.abhijit.start)} – ${fTime(T.abhijit.end)}</dd>` : ''}
    <dt>${H.t('Masa (Amanta)')}</dt><dd>${T.masa ? esc(H.hi() ? T.masa.amantaHi : T.masa.amanta) : '—'} · ${H.t('Vikram Samvat')} ${T.vikramSamvat}</dd></dl></div>` : '';
  const cal = (G.shubh || []).map((d) => { const dt = new Date(d.t + k.input.tz * 3600000); return `<div class="day d-${d.rating.toLowerCase()}" title="${esc(d.nakshatra)} · ${esc(d.tara)} tara · Chandra ${d.chandra}${d.rikta ? ' · Rikta tithi' : ''}"><b>${dt.getUTCDate()}</b><small>${esc((H.hi() ? d.weekdayHi : d.weekday).slice(0, 3))}</small><i>${H.hi() ? { Shubh: 'शुभ', Madhyam: 'मध्यम', Ashubh: 'अशुभ' }[d.rating] : d.rating}</i>${d.janma ? '<em>★</em>' : ''}</div>`; }).join('');
  const hits = (G.hits || []).map((h) => `<tr class="${/BB|Mo|La/.test(h.point) ? 'curow' : ''}"><td class="mono">${fDate(h.at)}</td><td>${pchip(h.planet)}${h.retro ? ' <small>R</small>' : ''}</td><td>${h.point === 'La' ? H.t('Lagna') : h.point === 'BB' ? 'Bhrigu Bindu' : pchip(h.point)}</td><td><small>${esc(h.text)}</small></td></tr>`).join('');
  return `<div class="grid two"><div class="card"><h3>${bi('Vedha & Kakshya check', 'वेध व कक्ष्या')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Graha')}</th><th>${H.t('From Moon')}</th><th>Vedha</th><th>Kakshya</th><th>${H.hi() ? 'शुद्ध फल' : 'Net'}</th></tr></thead><tbody>${depth}</tbody></table></div>
      <p class="muted small">${H.hi() ? 'वेध: किसी शुभ गोचर को दूसरा ग्रह रोकता है। कक्ष्या: राशि के 8 भाग (3°45′); जिस कक्ष्या-स्वामी ने अष्टकवर्ग में बिंदु दिया, वहाँ गोचर शुभ।' : 'Vedha: a good transit is obstructed by another planet in its vedha house (Sun–Saturn and Moon–Mercury exempt). Kakshya: each sign has 8 parts of 3°45′; a transit gives results when that part\'s lord contributed a bindu in the planet\'s Ashtakavarga.'}</p></div>${today}</div>
    <div class="card"><h3>${bi('Shubh Din — next 30 days', 'अगले 30 दिन के शुभ दिन')}</h3><div class="cal">${cal}</div><p class="legendline"><span class="good">■ ${H.hi() ? 'शुभ' : 'Shubh'}</span> <span class="warn">■ ${H.hi() ? 'मध्यम' : 'Madhyam'}</span> <span class="bad">■ ${H.hi() ? 'अशुभ' : 'Ashubh'}</span> · ★ ${H.hi() ? 'जन्म नक्षत्र' : 'Janma nakshatra'} · ${H.hi() ? 'तारा बल + चंद्र बल + रिक्ता तिथि के आधार पर' : 'based on Tara bala + Chandra bala, Rikta tithis avoided'}</p></div>
    <div class="card"><h3>${bi('Transit Hits — next 5 years', 'अगले 5 वर्ष के प्रमुख गोचर स्पर्श')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.hi() ? 'तिथि' : 'Date'}</th><th>${H.hi() ? 'गोचर ग्रह' : 'Transit'}</th><th>${H.hi() ? 'जन्म बिंदु' : 'Natal point'}</th><th>${H.hi() ? 'अर्थ' : 'Meaning'}</th></tr></thead><tbody>${hits || '<tr><td colspan="4" class="muted">—</td></tr>'}</tbody></table></div>
      <p class="muted small">${H.hi() ? 'गुरु, शनि, राहु-केतु जब जन्म के लग्न, ग्रहों या भृगु बिंदु के ठीक ऊपर से गुजरते हैं, तब उस विषय की घटनाएँ सक्रिय होती हैं (वक्री होने पर एक ही बिंदु पर तीन बार)।' : 'Exact passes of Jupiter, Saturn and the nodes over natal Lagna, planets and the Bhrigu Bindu — these dates activate the matters of that point (retrograde motion can repeat a hit up to three times).'}</p></div>`;
}

export function jaiminiExtras(k) {
  const { esc, bi, badge, pchip, SG } = H;
  const A = k.jaimini.argala || [], R = k.jaimini.rashiDrishti || [];
  return `<div class="card"><h3>${bi('Argala & Virodhargala (Jaimini intervention)', 'अर्गला व विरोधार्गला')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('House')}</th><th>${H.hi() ? 'अर्गला' : 'Argala (support)'}</th><th>${H.hi() ? 'विरोध' : 'Obstruction'}</th><th>${H.hi() ? 'परिणाम' : 'Net'}</th></tr></thead><tbody>
    ${A.map((a) => `<tr><td><b>${a.house}</b> ${esc(a.name)}</td><td>${a.rows.map((r) => `${r.from}: ${r.planets.map((p) => esc(H.pShort(p))).join(' ')}${r.effective ? '' : ' ✗'}`).join(' · ') || '—'}</td><td>${a.rows.filter((r) => r.obstructedBy.length).map((r) => `${r.obstruct}: ${r.obstructedBy.map((p) => esc(H.pShort(p))).join(' ')}`).join(' · ') || '—'}${a.vipareeta.length ? ` <small class="muted">(vipareeta: ${a.vipareeta.map((p) => esc(H.pShort(p))).join(' ')})</small>` : ''}</td><td>${badge(a.net, /Shubha/.test(a.net) ? 'good' : /Papa/.test(a.net) ? 'warn' : '')}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">${H.hi() ? 'किसी भाव से 2, 4, 11 (और 5) में ग्रह अर्गला देते हैं; 12, 10, 3 (और 9) के ग्रह उसे रोकते हैं।' : 'Planets in the 2nd, 4th, 11th (and 5th) from a house intervene in its matters; planets in the 12th, 10th, 3rd (and 9th) obstruct them. Argala holds when supporters are at least as many as obstructers.'}</p></div>
    <div class="card"><h3>${bi('Rashi Drishti (sign aspects)', 'राशि दृष्टि')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('House')}</th><th>${H.t('Sign')}</th><th>${H.hi() ? 'दृष्टि देने वाले ग्रह' : 'Aspected by (rashi drishti)'}</th></tr></thead><tbody>${R.map((r) => `<tr><td>${r.house}</td><td>${esc(H.sName(r.sign))}</td><td>${r.aspectedBy.map(pchip).join(' ') || '—'}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">${H.hi() ? 'चर राशि स्थिर राशियों को (पास वाली छोड़कर), स्थिर राशि चर राशियों को (पास वाली छोड़कर), और द्विस्वभाव राशियाँ एक-दूसरे को देखती हैं।' : 'Movable signs aspect fixed signs (except the adjacent one), fixed signs aspect movable signs (except the adjacent one), and dual signs aspect each other.'}</p></div>`;
}

export function bhavaBalaHTML(k) {
  const { esc, bi, hbars, PL, SEVEN } = H;
  const B = k.bhavaBala || [];
  const M = k.drishtiMatrix || {};
  return `<div class="grid two"><div class="card"><h3>${bi('Bhava Bala (house strength)', 'भाव बल')}</h3>${hbars(B.map((b) => ({ label: `<b>${b.house}</b> ${esc(b.name)}`, value: +b.rupas.toFixed(2), color: b.rank <= 4 ? 'var(--good)' : b.rank >= 9 ? 'var(--bad)' : 'var(--gold)', text: `${b.rupas.toFixed(2)} · #${b.rank}` })))}
      <p class="muted small">${H.hi() ? 'भावाधिपति बल + भाव दिग्बल + भाव दृष्टि बल (रूप में)।' : 'Bhavadhipati bala (lord\'s Shadbala) + Bhava dig bala (by sign type) + Bhava drishti bala, in Rupas.'}</p></div>
    <div class="card"><h3>${bi('Drishti Bala matrix (virupas)', 'दृष्टि बल सारणी')}</h3><div class="table-wrap"><table class="tbl small rel"><thead><tr><th>${H.hi() ? 'देखने वाला ↓' : 'Aspecting ↓'}</th>${SEVEN.map((p) => `<th style="color:${PL[p].color}">${esc(H.pShort(p))}</th>`).join('')}</tr></thead><tbody>
      ${SEVEN.map((a) => `<tr><th style="color:${PL[a].color}">${esc(H.pShort(a))}</th>${SEVEN.map((b) => { if (a === b) return '<td class="self">—</td>'; const v = M[a]?.[b] ?? 0; return `<td style="background:hsl(${['Ju', 'Ve', 'Me', 'Mo'].includes(a) ? 130 : 0} 55% 50% / ${(v / 60) * 0.45})">${v.toFixed(0)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="muted small">${H.hi() ? 'पंक्ति का ग्रह स्तंभ के ग्रह पर कितनी दृष्टि (0–60 विरूप) डालता है। हरा = शुभ, लाल = अशुभ।' : 'How strongly the row planet aspects the column planet (0–60 virupas, BPHS sputa drishti incl. special aspects). Green = benefic, red = malefic aspect.'}</p></div></div>`;
}

export function chhidraHTML(k) {
  const { bi, pchip, fDate, badge } = H;
  const C = k.dasha.chhidra || [];
  return `<div class="card"><h3>${bi('Dasha Sandhi & Chhidra', 'दशा संधि व छिद्र')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.hi() ? 'परिवर्तन' : 'Change'}</th><th>${H.hi() ? 'संधि तिथि' : 'Junction'}</th><th>${H.hi() ? 'छिद्र (अंतिम अंतर्दशा)' : 'Chhidra (last antardasha)'}</th><th></th></tr></thead><tbody>
    ${C.map((c) => `<tr class="${c.current ? 'curow' : ''} ${c.past ? 'past' : ''}"><td>${pchip(c.from)} → ${pchip(c.to)}</td><td>${fDate(c.at)}</td><td>${pchip(c.chhidra.lord)} ${fDate(c.chhidra.s)} – ${fDate(c.chhidra.e)}</td><td>${c.current ? badge(H.t('now'), 'warn') : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">${H.hi() ? 'महादशा के अंत की अंतिम अंतर्दशा (छिद्र) और दो दशाओं का संधि-काल परिवर्तन व अस्थिरता का समय माना जाता है — बड़े निर्णय सोच-समझकर लें।' : 'The last antardasha of a Mahadasha (chhidra) and the months around a dasha change (sandhi) are traditionally times of transition and instability — take big decisions carefully.'}</p></div>`;
}

export function patyayiniHTML(V) {
  const { bi, pchip, fDate } = H;
  if (!V.patyayini) return '';
  const now = Date.now();
  return `<div class="card"><h3>${bi('Patyayini Dasha (Tajik, this year)', 'पात्यायिनी दशा')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.hi() ? 'ग्रह' : 'Lord'}</th><th>${H.t('From')}</th><th>${H.t('To')}</th><th>${H.hi() ? 'दिन' : 'Days'}</th></tr></thead><tbody>${V.patyayini.map((p) => `<tr class="${now >= p.s && now < p.e ? 'curow' : ''}"><td>${p.id === 'La' ? `<b>${H.t('Lagna')}</b>` : pchip(p.id)}</td><td>${fDate(p.s)}</td><td>${fDate(p.e)}</td><td>${p.days.toFixed(0)}</td></tr>`).join('')}</tbody></table></div><p class="muted small">${H.hi() ? 'वर्ष कुंडली में ग्रहों के अंशों (कृष्णांश) के अंतर से वर्ष का विभाजन।' : 'The year is divided in proportion to the gaps between the planets\' degrees (krishamsha) in the annual chart.'}</p></div>`;
}

export function poruthamHTML(m) {
  const { esc, bi, badge } = H;
  const P = m.porutham;
  if (!P) return '';
  const lbl = { good: H.hi() ? 'उत्तम' : 'Good', medium: H.hi() ? 'मध्यम' : 'Medium', bad: H.hi() ? 'दोष' : 'Not matching' };
  return `<div class="card"><h3>${bi('Dasha Porutham (South Indian 10-point)', 'दशविध पोरुत्तम')} ${badge(`${P.score} / 10`, P.verdict.tone)}</h3><p>${badge(P.verdict.label, P.verdict.tone)} <span class="small">${esc(P.verdict.text)}</span></p>
    <div class="table-wrap"><table class="tbl small"><thead><tr><th>Porutham</th><th>${H.hi() ? 'परिणाम' : 'Result'}</th><th>${H.hi() ? 'विवरण' : 'Detail'}</th><th>${H.t('Area')}</th></tr></thead><tbody>${P.items.map((x) => `<tr class="${['rajju', 'vedhai'].includes(x.key) ? 'lagrow' : ''}"><td><b>${esc(x.name)}</b> <span class="hi">${esc(x.hi)}</span></td><td>${badge(lbl[x.ok], x.ok === 'good' ? 'good' : x.ok === 'medium' ? 'warn' : 'bad')}</td><td><small>${esc(x.detail)}</small></td><td><small>${esc(x.area)}</small></td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">${H.hi() ? 'तमिल/तेलुगु/मलयालम परंपरा में रज्जु और वेध सबसे महत्वपूर्ण हैं।' : 'In Tamil/Telugu/Malayali tradition Rajju and Vedhai are decisive; the count is out of 10.'}</p></div>`;
}

export function predictionExtras(k) {
  const { esc, bi, pchip } = H;
  return `<div class="card"><h3>${bi('Bhavesh Phal — house lords in houses', 'भावेश फल')}</h3><div class="gplist">${k.advanced.bhavesh.map((b) => `<div class="gp"><div><b>${b.house}</b> ${esc(b.name)} · ${pchip(b.lord)} → ${b.inHouse}</div><p>${esc(b.text)}</p></div>`).join('')}</div></div>`;
}

export function strengthExtras(k) {
  const { esc, bi, pchip, IDS } = H;
  const D = k.advanced.details.rows;
  return `<div class="card"><h3>${bi('More Avasthas & Ishta-Kashta Phala', 'दीप्तादि, लज्जितादि अवस्था व इष्ट-कष्ट फल')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Graha')}</th><th>Deeptadi</th><th>Lajjitadi</th><th>${H.hi() ? 'गति' : 'Motion'}</th><th>Ishta</th><th>Kashta</th><th>${H.hi() ? 'विशेष' : 'Special'}</th></tr></thead><tbody>
    ${IDS.map((p) => { const r = D[p]; const sp = [r.pushkaraNavamsha ? 'Pushkara Navamsha' : '', r.pushkaraBhaga ? 'Pushkara Bhaga' : '', r.gandanta || '', r.karakaBhavaNashaya ? 'Karaka-bhava-nashaya' : ''].filter(Boolean); return `<tr><td>${pchip(p)}</td><td>${esc(r.deeptadi)}</td><td><small>${esc(r.lajjitadi.join(', '))}</small></td><td><small>${esc(r.motion)}</small></td><td>${r.ishta != null ? `<div class="meter"><i style="width:${(r.ishta / 60) * 100}%"></i></div>${r.ishta.toFixed(1)}` : '—'}</td><td>${r.kashta != null ? `<div class="meter zero"><i style="width:${(r.kashta / 60) * 100}%"></i></div>${r.kashta.toFixed(1)}` : '—'}</td><td><small>${esc(sp.join(' · ') || '—')}</small></td></tr>`; }).join('')}</tbody></table></div>
    <p class="muted small">Ishta (good) and Kashta (bad) phala in virupas out of 60 — from Uchcha and Cheshta bala. Pushkara = specially auspicious degrees; Gandanta = water-fire sign junction.${k.advanced.details.war.length ? ` Graha Yuddha: ${k.advanced.details.war.map((w) => `${w.a}–${w.b} (${w.gap.toFixed(2)}°, winner ${w.winner})`).join('; ')}.` : ' No planetary war (Graha Yuddha).'}</p></div>`;
}

export function panelKP(k) {
  const { esc, bi, pchip, dms, PL, SG, IDS, state } = H;
  const KP = k.kp;
  const lordCell = (p) => `<span style="color:${PL[p].color};font-weight:600">${esc(H.pShort(p))}</span>`;
  const items = Array.from({ length: 12 }, (_, h) => IDS.filter((p) => KP.planets[p].house === h + 1).map((p) => ({ t: H.pShort(p) + ' ' + Math.floor(KP.planets[p].deg) + '°', c: PL[p].color })));
  const houseSigns = KP.cusps.map((c) => Math.floor(c.lon / 30));
  const chart = H.northChart({ asc: houseSigns[0], items, title: 'KP Bhava (Placidus)', houseSigns });
  return `<div class="grid two"><figure class="card chartcard"><figcaption>${bi('KP Bhava Chart (Placidus)', 'केपी भाव कुंडली')}<small>KP ayanamsa ${dms(KP.ayanamsa)} · numbers = cusp signs</small></figcaption>${chart}</figure>
    <div class="card"><h3>${bi('Ruling Planets at Birth', 'शासक ग्रह (RP)')}</h3><dl class="kv">${KP.ruling.map(([a, p]) => `<dt>${esc(a)}</dt><dd>${pchip(p)}</dd>`).join('')}</dl><p class="small">${H.hi() ? 'शासक ग्रह समूह' : 'Ruling set'}: ${KP.rulingSet.map(pchip).join(' ')}</p>
    <h4 class="mt">${bi('Planet → houses signified', 'ग्रह → कारक भाव')}</h4><div class="table-wrap"><table class="tbl small"><tbody>${IDS.map((p) => `<tr><td>${pchip(p)}</td><td>${KP.significations[p].map((h) => `<span class="hchip">${h}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div></div></div>
    <div class="card"><h3>${bi('Cusps (Placidus) — sign, star & sub lords', 'भाव स्पष्ट — राशि, नक्षत्र व उप-स्वामी')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>Cusp</th><th>${H.t('Degree')}</th><th>${H.t('Nakshatra')}</th><th>Sign L.</th><th>Star L.</th><th>Sub L.</th><th>Sub-sub</th></tr></thead><tbody>
      ${KP.cusps.map((c) => `<tr><td><b>${c.house}</b></td><td class="mono">${esc(H.sName(Math.floor(c.lon / 30)))} ${dms(c.deg)}</td><td>${esc(c.nakName)}</td><td>${lordCell(c.sign)}</td><td>${lordCell(c.star)}</td><td><b>${lordCell(c.sub)}</b></td><td>${lordCell(c.subsub)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>${bi('Planets — KP longitudes', 'ग्रह — केपी स्पष्ट')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Graha')}</th><th>${H.t('Degree')}</th><th>${H.t('Nakshatra')}</th><th>Sign L.</th><th>Star L.</th><th>Sub L.</th><th>Sub-sub</th><th>${H.t('House')}</th></tr></thead><tbody>
      ${IDS.map((p) => { const x = KP.planets[p]; return `<tr><td>${pchip(p)}</td><td class="mono">${esc(H.sName(Math.floor(x.lon / 30)))} ${dms(x.deg)}</td><td>${esc(x.nakName)}</td><td>${lordCell(x.sign)}</td><td>${lordCell(x.star)}</td><td><b>${lordCell(x.sub)}</b></td><td>${lordCell(x.subsub)}</td><td>${x.house}</td></tr>`; }).join('')}</tbody></table></div></div>
    <div class="card"><h3>${bi('House Significators (A · B · C · D)', 'भाव कारक ग्रह')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('House')}</th><th>A — in star of occupants</th><th>B — occupants</th><th>C — in star of owner</th><th>D — owner</th></tr></thead><tbody>
      ${KP.houses.map((h) => `<tr><td><b>${h.house}</b></td>${['A', 'B', 'C', 'D'].map((x) => `<td>${h[x].map(lordCell).join(' ') || '<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="muted small">KP uses Placidus cusps with the Krishnamurti ayanamsa. A is the strongest significator level, D the weakest. Rahu/Ketu also act as agents of their sign and star lords. Cusp sub-lords decide whether a house matter will fructify.</p></div>`;
}

export function panelAdvanced(k) {
  const { esc, bi, badge, pchip, dms, PL, SG, IDS, state } = H;
  const A = k.advanced;
  const row = (x) => `<tr><td><b>${esc(x.name)}</b></td><td class="mono">${esc(H.sName(x.sign))} ${x.deg == null ? '' : dms(x.deg)}</td><td>${esc(x.nakName)}${x.deg == null ? '' : ' ' + x.pada}</td><td>${x.house}</td><td><small>${esc(x.note)}</small></td></tr>`;
  const thead = `<thead><tr><th>${H.hi() ? 'बिंदु' : 'Point'}</th><th>${H.t('Degree')}</th><th>${H.t('Nakshatra')}</th><th>${H.t('House')}</th><th>${H.hi() ? 'अर्थ' : 'Meaning'}</th></tr></thead>`;
  const F = A.functional;
  const sud = sudarshanChakra({
    rings: [['Sun', k.planets.Su.sign], ['Moon', k.planets.Mo.sign], ['Lagna', k.lagna.sign]].map(([n, base]) => ({ label: n, base, bySign: Array.from({ length: 12 }, (_, s) => IDS.filter((p) => k.planets[p].sign === s).map((p) => ({ t: H.pShort(p), c: PL[p].color }))) })),
    signLabel: (s) => s + 1,
  });
  return `<div class="grid two"><div class="card"><h3>${bi('Special Lagnas', 'विशेष लग्न')}</h3><div class="table-wrap"><table class="tbl small">${thead}<tbody>${A.special.lagnas.map(row).join('')}</tbody></table></div></div>
    <div class="card"><h3>${bi('Sensitive Points', 'संवेदनशील बिंदु')}</h3><div class="table-wrap"><table class="tbl small">${thead}<tbody>${A.special.points.map(row).join('')}</tbody></table></div>
    <p class="small">${H.hi() ? 'योगी ग्रह' : 'Yogi planet'}: ${pchip(A.special.yogiPlanet)} · ${H.hi() ? 'अवयोगी' : 'Avayogi'}: ${pchip(A.special.avayogiPlanet)} · ${H.hi() ? 'द्वितीय योगी' : 'Duplicate Yogi'}: ${pchip(A.special.duplicateYogi)}</p></div></div>
    <div class="card"><h3>${bi('Upagrahas (shadow sub-planets)', 'उपग्रह')}</h3><div class="table-wrap"><table class="tbl small">${thead}<tbody>${A.special.upagrahas.map(row).join('')}</tbody></table></div><p class="muted small">Dhuma–Upaketu are computed from the Sun; Kaala, Mrityu, Ardhaprahara, Yamaghantaka and Gulika rise at the start of their planet's eighth of the day/night; Mandi per BPHS ghatis.</p></div>
    <div class="grid two"><div class="card"><h3>${bi('Functional Nature for this Lagna', 'लग्न अनुसार ग्रहों का स्वभाव')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Graha')}</th><th>${H.hi() ? 'स्वामी भाव' : 'Lord of'}</th><th>${H.hi() ? 'स्वभाव' : 'Nature'}</th></tr></thead><tbody>${F.rows.map((r) => `<tr><td>${pchip(r.planet)}</td><td>${r.houses.join(', ') || '—'}</td><td>${badge(r.nature, /Yogakaraka|benefic/.test(r.nature) && !/malefic/.test(r.nature) ? 'good' : /malefic/.test(r.nature) ? 'bad' : '')}${r.badhakesh ? ' ' + badge('Badhakesh', 'warn') : ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="small">${H.hi() ? `बाधक भाव: ${F.badhakaHouse} (${SG.find((s) => s.en === F.badhakaSign).hi}), बाधकेश ${PL[F.badhakesh].hi} — इसकी दशा में रुकावटें आ सकती हैं।` : `Badhaka house: ${F.badhakaHouse} (${F.badhakaSign}); Badhakesh ${PL[F.badhakesh].en} — its periods can bring unexplained obstacles.`}</p></div>
    <figure class="card chartcard"><figcaption>${bi('Sudarshan Chakra', 'सुदर्शन चक्र')}<small>${H.hi() ? 'अंदर लग्न, बीच में चंद्र, बाहर सूर्य कुंडली' : 'inner: Lagna · middle: Moon · outer: Sun chart'}</small></figcaption>${sud}</figure></div>
    <div class="card"><h3>${bi('Astronomical Details', 'खगोलीय विवरण')}</h3><div class="table-wrap"><table class="tbl small"><thead><tr><th>${H.t('Graha')}</th><th>${H.hi() ? 'निरयण' : 'Sidereal'}</th><th>${H.hi() ? 'सायन' : 'Tropical (Sayana)'}</th><th>${H.hi() ? 'शर' : 'Latitude'}</th><th>${H.hi() ? 'क्रांति' : 'Declination'}</th><th>${H.t('Speed/day')}</th><th>${H.hi() ? 'गति' : 'Motion'}</th></tr></thead><tbody>
    ${IDS.map((p) => { const x = k.planets[p], d = A.details.rows[p]; const sy = ((d.sayana % 360) + 360) % 360; return `<tr><td>${pchip(p)}</td><td class="mono">${esc(H.sName(x.sign))} ${dms(x.deg)}</td><td class="mono">${esc(H.sName(Math.floor(sy / 30)))} ${dms(sy % 30)}</td><td class="mono">${x.lat.toFixed(2)}°</td><td class="mono">${x.dec ? x.dec.toFixed(2) + '°' : '—'}</td><td class="mono">${x.speed.toFixed(4)}°</td><td><small>${esc(d.motion)}</small></td></tr>`; }).join('')}</tbody></table></div>
    <p class="muted small">Ayanamsa ${esc(k.meta.ayanamsaName)} ${dms(k.meta.ayanamsa)} · obliquity ${k.meta.obliquity.toFixed(4)}° · local sidereal time ${k.meta.lst.toFixed(4)} h · JD ${k.meta.jd.toFixed(5)}${A.details.lagnaGandanta ? ' · Lagna is in Gandanta' : ''}</p></div>`;
}

export function panelLK(k) {
  const { esc, bi, badge, pchip, PL, IDS, state } = H;
  const LK = k.lalkitab;
  const items = LK.chart.map((ps) => ps.map((p) => ({ t: H.pShort(p), c: PL[p].color })));
  const chart = H.northChart({ asc: 0, items, title: 'Lal Kitab', signLabel: (s) => s + 1 });
  return `<div class="grid two"><figure class="card chartcard"><figcaption>${bi('Lal Kitab Kundali', 'लाल किताब कुंडली')}<small>${H.hi() ? 'भाव स्थिर: पहला भाव = मेष (1)' : 'houses fixed — house 1 = Aries (1)'}</small></figcaption>${chart}</figure>
    <div class="card"><h3>${bi('Pakka Ghar (permanent houses)', 'पक्का घर')}</h3><p class="small">${LK.pakka.length ? LK.pakka.map((x) => `${pchip(x.planet)} ${H.hi() ? `अपने पक्के घर ${x.house} में — बलवान` : `in its pakka ghar (house ${x.house}) — strong`}`).join('<br>') : (H.hi() ? 'कोई ग्रह अपने पक्के घर में नहीं।' : 'No planet sits in its own pakka ghar.')}</p>
    <p class="muted small">${H.hi() ? 'पक्के घर: सूर्य 1, गुरु 2, मंगल 3 व 8, चंद्र 4, केतु 6, शुक्र व बुध 7, शनि 8, राहु 12।' : 'Pakka ghar: Sun 1, Jupiter 2, Mars 3 & 8, Moon 4, Ketu 6, Venus & Mercury 7, Saturn 8, Rahu 12.'}</p>
    <h4 class="mt">${bi('Lal Kitab Upay for weaker planets', 'कमज़ोर ग्रहों के लाल किताब उपाय')}</h4>${LK.upay.length ? LK.upay.map((u) => `<div class="weak"><div>${pchip(u.planet)} <small class="muted">${H.hi() ? 'भाव' : 'house'} ${u.house}</small></div><ul class="plist">${u.items.map((x) => `<li class="good">${esc(x)}</li>`).join('')}</ul></div>`).join('') : '<p class="small">—</p>'}</div></div>
    <div class="card"><h3>${bi('Karmic Debts (Rin)', 'ऋण (कर्म-ऋण)')} <small class="muted">${LK.present} ${H.hi() ? 'उपस्थित' : 'present'}</small></h3><div class="grid three">${LK.rins.map((r) => `<div class="card dosha t-${r.present ? 'bad' : 'good'}"><h4>${esc(H.hi() ? r.hi : r.name)}</h4><div class="hi">${esc(H.hi() ? r.name : r.hi)}</div>${badge(r.present ? H.t('Present') : H.t('Not present'), r.present ? 'bad' : 'good')}${r.present ? `<p class="small"><b>${H.hi() ? 'कारण' : 'Formed by'}:</b> ${esc(r.by.join(', '))}</p><p class="small"><b>${H.hi() ? 'प्रभाव' : 'Effect'}:</b> ${esc(r.effect)}</p><p class="small"><b>${H.hi() ? 'उपाय' : 'Upay'}:</b> ${esc(r.upay)}</p>` : `<p class="small muted">${esc(r.planets.map((p) => PL[p].en).join('/'))} in house ${r.houses.join('/')}</p>`}</div>`).join('')}</div>
    <p class="muted small">Lal Kitab (1940s Urdu texts) is a separate folk system; its remedies are traditional practices and should be done with faith and common sense.</p></div>`;
}
