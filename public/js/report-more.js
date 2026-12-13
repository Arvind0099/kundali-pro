// Extra report pages with infographics: chart in numbers, panchang & avakhada, phal, planets in houses,
// life report (10 areas), Sade Sati timeline, remedies. Single-language output (EN or HI).
import { constants as K } from './engine.js';
import { esc } from './charts.js';
import { LAGNA_HI, RASHI_HI, NAK_HI, PH_HI } from './texts_hi.js';
import { avakhadaHi, AVK_FIELDS } from './explain.js';

const C = { maroon: '#572537', gold: '#a87532', accent: '#d9480f', good: '#2b8a3e', warn: '#d97706', bad: '#c92a2a', line: '#eadfce', ink: '#252438', muted: '#6f655b' };
const AREA_HI = { Career: 'करियर', Wealth: 'धन', Marriage: 'विवाह', Health: 'स्वास्थ्य', Education: 'शिक्षा', Children: 'संतान', Property: 'संपत्ति', Spirituality: 'आध्यात्म' };
const RATING_HI = { Excellent: 'उत्कृष्ट', Good: 'अच्छा', Mixed: 'मिश्रित', Average: 'सामान्य', Challenging: 'चुनौतीपूर्ण', Weak: 'कमज़ोर', Strong: 'प्रबल', Moderate: 'मध्यम' };
const ELEM_HI = { Fire: 'अग्नि', Earth: 'पृथ्वी', Air: 'वायु', Water: 'जल' };
const QUAL_HI = { Movable: 'चर', Fixed: 'स्थिर', Dual: 'द्विस्वभाव' };
const METAL_HI = { Gold: 'सोना', Silver: 'चाँदी', Copper: 'ताँबा', Iron: 'लोहा', Panchdhatu: 'पंचधातु', Platinum: 'प्लैटिनम', 'Silver / Platinum': 'चाँदी / प्लैटिनम', 'Gold / Copper': 'सोना / ताँबा', 'Silver / Panchdhatu': 'चाँदी / पंचधातु' };
const FINGER_HI = { 'Little finger': 'कनिष्ठा', 'Ring finger': 'अनामिका', 'Index finger': 'तर्जनी', 'Middle finger': 'मध्यमा' };
const COLOR_HI = { Red: 'लाल', Orange: 'नारंगी', White: 'सफ़ेद', Green: 'हरा', Yellow: 'पीला', Blue: 'नीला', Black: 'काला', Pink: 'गुलाबी', Cream: 'क्रीम', Silver: 'चाँदी जैसा', Gold: 'सुनहरा', Saffron: 'केसरिया', 'dark blue': 'गहरा नीला', 'Dark blue': 'गहरा नीला', Maroon: 'मैरून', Brown: 'भूरा', Grey: 'स्लेटी', Purple: 'बैंगनी', 'Light blue': 'हल्का नीला' };
const DAY_HI = Object.fromEntries(K.VARAS.map((v) => [v.en, v.hi]));
const SECTION_HOUSE = { marriage: 7, career: 10, wealth: 2, health: 1, education: 5, children: 5, family: 4, foreign: 12, property: 4, spirituality: 9 };
const toneCol = (v) => (v >= 65 ? C.good : v >= 45 ? C.warn : C.bad);

// ---------- SVG infographics ----------
const ring = (v, col = toneCol(v)) => { const r = 25, L = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="${C.line}" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(L * Math.max(0, Math.min(100, v)) / 100).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="${C.ink}">${Math.round(v)}</text></svg>`; };
function radar(items) {
  const cx = 150, cy = 140, R = 100, n = items.length, pt = (i, r) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
  const grid = [25, 50, 75, 100].map((g) => `<polygon points="${items.map((_, i) => pt(i, (R * g) / 100).map((x) => x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${C.line}"/>`).join('');
  const axes = items.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.line}"/>`; }).join('');
  const poly = items.map((it, i) => pt(i, (R * it.v) / 100).map((x) => x.toFixed(1)).join(',')).join(' ');
  const dots = items.map((it, i) => { const [x, y] = pt(i, (R * it.v) / 100); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${toneCol(it.v)}"/>`; }).join('');
  const labels = items.map((it, i) => { const [x, y] = pt(i, R + 20); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="${C.ink}">${esc(it.label)}</text>`; }).join('');
  return `<svg viewBox="0 0 300 285" class="ig-svg">${grid}${axes}<polygon points="${poly}" fill="${C.accent}" fill-opacity=".18" stroke="${C.accent}" stroke-width="2"/>${dots}${labels}</svg>`;
}
function columns(vals, thr, caption) {
  const W = 440, H = 128, top = 12, base = 104, max = Math.max(40, ...vals), bw = 26, gap = (W - 30 - vals.length * bw) / (vals.length - 1);
  const y = (v) => base - ((base - top) * v) / max;
  const bars = vals.map((v, i) => { const x = 26 + i * (bw + gap); return `<rect x="${x.toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw}" height="${(base - y(v)).toFixed(1)}" rx="4" fill="${v >= thr ? C.good : v < 22 ? C.bad : C.gold}" fill-opacity=".85"/><text x="${(x + bw / 2).toFixed(1)}" y="${(y(v) - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="${C.ink}">${v}</text><text x="${(x + bw / 2).toFixed(1)}" y="${base + 14}" text-anchor="middle" font-size="9.5" fill="${C.muted}">${i + 1}</text>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="ig-svg">${bars}<line x1="20" x2="${W - 4}" y1="${y(thr).toFixed(1)}" y2="${y(thr).toFixed(1)}" stroke="${C.maroon}" stroke-dasharray="4 3"/><text x="${W - 6}" y="${(y(thr) - 4).toFixed(1)}" text-anchor="end" font-size="9" fill="${C.maroon}">${esc(caption)}</text></svg>`;
}
function donut(segs) {
  const total = segs.reduce((a, s) => a + s.v, 0) || 1, r = 52, L = 2 * Math.PI * r; let off = 0;
  const arcs = segs.map((s) => { const len = (L * s.v) / total, el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${s.c}" stroke-width="22" stroke-dasharray="${len.toFixed(1)} ${(L - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 70 70)"/>`; off += len; return el; }).join('');
  return `<svg viewBox="0 0 140 140" class="donut">${arcs}<text x="70" y="75" text-anchor="middle" font-size="15" font-weight="700" fill="${C.ink}">${total}</text></svg>`;
}

// ---------- strings that need Hindi (translated at export time when possible) ----------
export function reportTranslatables(k) {
  const out = new Set();
  for (const s of k.report?.sections || []) { if (s.summary) out.add(s.summary); for (const p of (s.points || []).slice(0, 6)) if (p?.text) out.add(p.text); }
  const R = k.remedies || {};
  for (const key of ['lifeStone', 'luckyStone', 'fortuneStone']) { const g = R[key]; if (g?.donate) out.add(g.donate); if (g?.deity) out.add(g.deity); }
  return [...out].filter((x) => typeof x === 'string' && x.length <= 700);
}

export function extraPages(k, H) {
  const { hi, L, inc, date, PN, SN, NN, dignity, tr = {} } = H;
  const T = (s) => (hi ? tr[s] || null : s); // English-only text: Hindi only when translated
  const P = k.planets, groups = {}, page = (id, title, subtitle, body, cls = '') => { if (inc(id)) (groups[id] = groups[id] || []).push({ title, subtitle, body, cls }); };
  const box = (t, b, cls = '') => `<article class="box ${cls}"><h3>${esc(t)}</h3>${b}</article>`;

  // 1. Chart in numbers
  const areas = k.lifeAreas.map((a) => ({ label: hi ? AREA_HI[a.label] || a.label : a.label, v: a.score }));
  const lag = k.lagna.sign, sav = Array.from({ length: 12 }, (_, h) => k.ashtakavarga.sav[(lag + h) % 12]);
  const els = ['Fire', 'Earth', 'Air', 'Water'], ecol = { Fire: '#d9480f', Earth: '#5c7f3a', Air: '#3b82f6', Water: '#0c8599' };
  const ec = els.map((e) => ({ label: hi ? ELEM_HI[e] : e, v: K.SEVEN.filter((p) => K.SIGNS[P[p].sign].element === e).length, c: ecol[e] }));
  const qc = ['Movable', 'Fixed', 'Dual'].map((q) => ({ label: hi ? QUAL_HI[q] : q, v: K.SEVEN.filter((p) => K.SIGNS[P[p].sign].quality === q).length }));
  const best = [...k.lifeAreas].sort((a, b) => b.score - a.score);
  page('insights', L('Your chart in numbers', 'अंकों में आपकी कुंडली'), L('Life areas, house strength and elemental balance at a glance.', 'जीवन क्षेत्र, भाव बल और तत्त्व संतुलन एक नज़र में।'),
    `<div class="ig">${box(L('Life-area profile (0–100)', 'जीवन क्षेत्र प्रोफ़ाइल (0–100)'), `<div class="radar-wrap">${radar(areas)}</div><ul class="legend two">${[...areas].sort((a, b) => b.v - a.v).map((a) => `<li><span>${esc(a.label)}</span><b style="color:${toneCol(a.v)}">${a.v}</b></li>`).join('')}</ul>`)}
      <div class="stack">${box(L('Elements of your 7 planets', 'आपके 7 ग्रहों के तत्त्व'), `<div class="donut-row">${donut(ec)}<ul class="legend">${ec.map((e) => `<li><span><i class="sw" style="background:${e.c}"></i>${esc(e.label)}</span><b>${e.v}</b></li>`).join('')}</ul></div>`)}
      ${box(L('Modality', 'स्वभाव'), qc.map((q) => `<div class="bar-row"><span>${esc(q.label)}</span><div class="track"><div class="fill" style="width:${(q.v / 7) * 100}%;background:${C.gold}"></div></div><b>${q.v}</b></div>`).join(''))}
      ${box(L('Strongest & weakest areas', 'सबसे मज़बूत व कमज़ोर क्षेत्र'), `<p>${L('Strongest', 'सबसे मज़बूत')}: <b>${best.slice(0, 3).map((a) => esc(hi ? AREA_HI[a.label] : a.label)).join(', ')}</b></p><p>${L('Needs effort', 'प्रयास चाहिए')}: <b>${best.slice(-2).map((a) => esc(hi ? AREA_HI[a.label] : a.label)).join(', ')}</b></p>`)}</div></div>
    ${box(L('Sarvashtakavarga — points per house', 'सर्वाष्टकवर्ग — भाव अनुसार बिंदु'), `${columns(sav, 28, L('average 28', 'औसत 28'))}<p class="small">${L('Green houses (28+) deliver results more easily, especially when planets transit them; red (below 22) need effort. Total is always 337.', 'हरे भाव (28+) आसानी से फल देते हैं, विशेषकर गोचर में; लाल (22 से कम) में प्रयास चाहिए। कुल हमेशा 337।')}</p>`)}`);

  // 2. Panchang & Avakhada
  const pn = k.panchang, av = hi ? avakhadaHi(k) : k.avakhada;
  const tile = (lbl, val, sub = '') => `<div class="tile"><small>${esc(lbl)}</small><b>${esc(val)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  page('panchang', L('Birth Panchang & Avakhada', 'जन्म पंचांग व अवकहडा चक्र'), L('The five limbs of the moment you were born, and the traditional birth details used for naming and matching.', 'जन्म क्षण के पंचांग के पाँच अंग और नामकरण व मिलान में उपयोग होने वाले पारंपरिक विवरण।'),
    `<div class="tiles">${tile(L('Tithi', 'तिथि'), `${hi ? (pn.tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण') : pn.tithi.paksha} ${hi ? pn.tithi.hi : pn.tithi.name}`, L(`${pn.tithi.index} of 30`, `30 में ${pn.tithi.index}वीं`))}${tile(L('Nakshatra', 'नक्षत्र'), `${hi ? pn.nakshatra.hi : pn.nakshatra.name} · ${pn.nakshatra.pada}`, L(`lord ${PN(pn.nakshatra.lord)}`, `स्वामी ${PN(pn.nakshatra.lord)}`))}${tile(L('Yoga', 'योग'), hi ? pn.yoga.hi : pn.yoga.name, pn.yoga.auspicious ? L('auspicious', 'शुभ') : L('inauspicious', 'अशुभ'))}${tile(L('Karana', 'करण'), hi ? pn.karana.hi : pn.karana.name)}${tile(L('Vara (weekday)', 'वार'), hi ? pn.vara.hi : pn.vara.en)}${tile(L('Moon illumination', 'चंद्र प्रकाश'), `${Math.round(pn.moonPhase.illumination * 100)}%`)}</div>
    <article class="box"><h3>${L('Avakhada chakra', 'अवकहडा चक्र')}</h3><div class="avk-grid">${AVK_FIELDS.map(([key, en, h, tipEn, tipHi]) => `<div class="avk-i"><span>${esc(hi ? h : en)}</span><b>${esc(key === 'name' ? `${av.namakshar} (${av.allSyllables.join(', ')})` : av[key])}</b><small>${esc(hi ? tipHi : tipEn)}</small></div>`).join('')}</div></article>`);

  // 3. Lagna / Rashi / Nakshatra phal
  const nk = P.Mo.nakshatra - 1;
  const phal = (t, b) => `<article class="box phal"><h3>${esc(t)}</h3><p>${esc(b)}</p></article>`;
  const lagT = hi ? LAGNA_HI[lag] : k.predictions.lagna, rasT = hi ? RASHI_HI[P.Mo.sign] : k.predictions.rashi, nakT = hi ? NAK_HI[nk] : k.predictions.nakshatra;
  page('phal', L('Lagna, Rashi & Nakshatra phal', 'लग्न, राशि व नक्षत्र फल'), L('Your rising sign, Moon sign and birth star in plain words.', 'आपका लग्न, चंद्र राशि और जन्म नक्षत्र — आसान शब्दों में।'),
    `${phal(L(`Lagna — ${SN(lag)}`, `लग्न — ${SN(lag)}`), typeof lagT === 'string' ? lagT : lagT?.text || '')}${phal(L(`Rashi — ${SN(P.Mo.sign)}`, `राशि — ${SN(P.Mo.sign)}`), typeof rasT === 'string' ? rasT : rasT?.text || '')}${phal(L(`Nakshatra — ${NN(nk)}`, `नक्षत्र — ${NN(nk)}`), typeof nakT === 'string' ? nakT : nakT?.text || '')}`);

  // 4. Planets in houses
  page('phal', L('Planets in your houses', 'भावों में ग्रह'), L('What each planet does in the house it occupies — read with its strength.', 'हर ग्रह अपने भाव में क्या करता है — उसके बल के साथ पढ़ें।'),
    `<div class="planet-list">${k.predictions.planets.map((x) => `<div class="pl"><span class="gl" style="background:${K.PLANETS[x.id].color}">${K.PLANETS[x.id].glyph}</span><div><b>${esc(PN(x.id))}</b> · ${L(`house ${x.house}`, `${x.house}वाँ भाव`)} · ${esc(SN(P[x.id].sign))} · <i>${esc(dignity(x.id))}</i><p>${esc(hi ? PH_HI[x.id][x.house - 1] : x.text)}</p></div></div>`).join('')}</div>`);

  // 5. Life report — 10 areas, 2 per page
  const secs = k.report?.sections || [];
  const evidence = (s) => { const h = SECTION_HOUSE[s.key]; if (!h) return ''; const sign = (lag + h - 1) % 12, lord = K.SIGNS[sign].lord, occ = K.PLANET_IDS.filter((p) => P[p].house === h); return L(`House ${h}: ${K.SIGNS[sign].en}; lord ${PN(lord)} in house ${P[lord].house} (${dignity(lord)})${occ.length ? `; occupants ${occ.map(PN).join(', ')}` : ''}; SAV ${k.ashtakavarga.sav[sign]}.`, `भाव ${h}: ${K.SIGNS[sign].hi}; स्वामी ${PN(lord)} ${P[lord].house}वें भाव में (${dignity(lord)})${occ.length ? `; स्थित ग्रह ${occ.map(PN).join(', ')}` : ''}; सर्वाष्टक ${k.ashtakavarga.sav[sign]}।`); };
  const card = (s) => { const sum = T(s.summary); const pts = (s.points || []).slice(0, 6).map((p) => ({ t: T(p.text), tone: p.tone })).filter((p) => p.t);
    return `<article class="lc"><div class="lc-h">${ring(s.score)}<div><h3>${esc(hi ? s.hi : s.title)}</h3><span class="badge" style="background:${toneCol(s.score)}1a;color:${toneCol(s.score)}">${esc(hi ? RATING_HI[s.rating] || '' : s.rating)}</span></div></div>${sum ? `<p class="lead-s">${esc(sum)}</p>` : ''}${pts.length ? `<ul class="pts">${pts.map((p) => `<li class="${p.tone || ''}">${esc(p.t)}</li>`).join('')}</ul>` : ''}<p class="ev">${esc(evidence(s))}</p></article>`; };
  for (let i = 0; i < secs.length; i += 2) page('life', L('Life report', 'जीवन रिपोर्ट'), L('Ten areas of life — score, reasoning and the chart evidence behind it.', 'जीवन के दस क्षेत्र — अंक, कारण और कुंडली के प्रमाण।'), `<div class="life">${secs.slice(i, i + 2).map(card).join('')}</div>`);

  // 6. Sade Sati & Dhaiya timeline
  const ss = k.doshas.sadesati, birth = k.meta.utc, span = 90 * 365.25 * 86400000, now = k.meta.computedAt;
  const X = (t) => (20 + (Math.max(0, Math.min(span, t - birth)) / span) * 460).toFixed(1);
  const phaseCol = (ph) => (ph.startsWith('Peak') ? C.bad : ph.startsWith('Rising') ? '#f08c00' : ph.startsWith('Setting') ? '#e67700' : '#adb5bd');
  const segs = [...ss.cycles.flatMap((c) => c.parts), ...ss.dhaiya];
  const tl = `<svg viewBox="0 0 500 92" class="ig-svg"><rect x="20" y="30" width="460" height="22" rx="6" fill="#f6efe4"/>${segs.map((g) => `<rect x="${X(g.s)}" y="${g.phase.startsWith('Rising') || g.phase.startsWith('Peak') || g.phase.startsWith('Setting') ? 30 : 34}" width="${Math.max(1.5, X(g.e) - X(g.s)).toFixed(1)}" height="${g.phase.match(/^(Rising|Peak|Setting)/) ? 22 : 14}" fill="${phaseCol(g.phase)}"/>`).join('')}${now > birth && now < birth + span ? `<line x1="${X(now)}" x2="${X(now)}" y1="20" y2="62" stroke="${C.maroon}" stroke-width="2"/><text x="${X(now)}" y="16" text-anchor="middle" font-size="9" fill="${C.maroon}">${L('now', 'अभी')}</text>` : ''}${[0, 15, 30, 45, 60, 75, 90].map((a) => `<text x="${(20 + (a / 90) * 460).toFixed(1)}" y="72" text-anchor="middle" font-size="9" fill="${C.muted}">${a}</text>`).join('')}<text x="250" y="88" text-anchor="middle" font-size="9" fill="${C.muted}">${L('age in years', 'आयु (वर्ष)')}</text></svg>`;
  const phName = (ph) => (!hi ? ph : ph.startsWith('Rising') ? 'आरोही (12वाँ)' : ph.startsWith('Peak') ? 'चरम (1ला)' : ph.startsWith('Setting') ? 'अवरोही (2रा)' : 'ढैया');
  page('sadesati', L('Sade Sati & Dhaiya across your life', 'जीवन भर साढ़ेसाती व ढैया'), L('Saturn’s 7½-year passage over your Moon sign, and the 2½-year Dhaiya periods.', 'आपकी चंद्र राशि पर शनि का साढ़े सात वर्ष का गोचर और ढाई वर्ष की ढैया।'),
    `${box(L('Timeline', 'समयरेखा'), `${tl}<p class="small"><i class="sw" style="background:#f08c00"></i>${phName('Rising')} <i class="sw" style="background:${C.bad}"></i>${phName('Peak')} <i class="sw" style="background:#e67700"></i>${phName('Setting')} <i class="sw" style="background:#adb5bd"></i>${phName('Dhaiya')}</p>`)}
    <article class="box"><h3>${L('Sade Sati cycles', 'साढ़ेसाती चक्र')}</h3><table><thead><tr><th>#</th><th>${L('Starts', 'आरंभ')}</th><th>${L('Peak', 'चरम')}</th><th>${L('Ends', 'समाप्ति')}</th></tr></thead><tbody>${ss.cycles.map((c, i) => { const pk = c.parts.filter((p) => p.phase.startsWith('Peak')); return `<tr><td>${i + 1}</td><td>${esc(date(c.parts[0].s))}</td><td>${pk.length ? `${esc(date(pk[0].s))} – ${esc(date(pk[pk.length - 1].e))}` : '—'}</td><td>${esc(date(c.parts[c.parts.length - 1].e))}</td></tr>`; }).join('')}</tbody></table>
    <p class="small">${ss.current ? L(`Running now: ${ss.current.phase}.`, `अभी चल रहा: ${phName(ss.current.phase)}।`) : L('Not running now.', 'अभी नहीं चल रही।')} ${L('Sade Sati brings responsibility, discipline and restructuring — results depend on Saturn’s strength in your chart.', 'साढ़ेसाती ज़िम्मेदारी, अनुशासन और पुनर्गठन लाती है — फल आपकी कुंडली में शनि के बल पर निर्भर।')}</p></article>`);

  // 7. Remedies
  const R = k.remedies || {};
  const ROLE_HI = { 'Lagna lord': 'लग्नेश — जीवन रत्न', '5th lord': 'पंचमेश — भाग्यवर्धक रत्न', '9th lord': 'नवमेश — भाग्य रत्न' };
  const role = (g) => (hi ? ROLE_HI[Object.keys(ROLE_HI).find((x) => (g.role || '').startsWith(x))] || '' : g.role);
  const gem = (g) => { if (!g) return ''; const kv = [[L('Planet', 'ग्रह'), PN(g.planet)], [L('Metal', 'धातु'), hi ? METAL_HI[g.metal] : g.metal], [L('Finger', 'उँगली'), hi ? FINGER_HI[g.finger] : g.finger], [L('Day', 'दिन'), hi ? DAY_HI[g.day] : g.day], [L('Weight', 'वज़न'), hi ? (g.weight || '').replace('ratti', 'रत्ती') : g.weight], [L('Mantra', 'मंत्र'), hi ? g.mantra : g.mantraEn || g.mantra], [L('Japa', 'जाप'), g.japa ? `${g.japa}` : ''], [L('Deity', 'देवता'), T(g.deity)], [L('Charity', 'दान'), T(g.donate)]].filter(([, v]) => v);
    return `<article class="gem"><small>${esc(role(g))}</small><div class="g">${esc(hi ? g.hi : g.gem)}</div>${g.sub && !hi ? `<div class="small">${esc(L('Substitute', 'उपरत्न'))}: ${esc(g.sub)}</div>` : ''}<dl class="kv2">${kv.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></article>`; };
  const list = (a, map) => (Array.isArray(a) ? a : String(a || '').split(/,\s*/)).map((x) => (hi ? map?.[x] || map?.[x.trim()] || null : x)).filter(Boolean).join(', ');
  page('remedies', L('Remedies & lucky factors', 'उपाय व शुभ तत्व'), L('Gemstones, mantras and supports chosen from your Lagna, 5th and 9th lords.', 'आपके लग्नेश, पंचमेश और नवमेश से चुने रत्न, मंत्र और सहायक।'),
    `<div class="gems">${gem(R.lifeStone)}${gem(R.luckyStone)}${gem(R.fortuneStone)}</div>
    <div class="tiles">${tile(L('Rudraksha', 'रुद्राक्ष'), hi ? String(R.rudraksha || '').replace(/Mukhi/i, 'मुखी').replace(/\(for Lagna lord.*\)/i, '').trim() : String(R.rudraksha || ''))}${tile(L('Lucky days', 'शुभ दिन'), list(R.luckyDays, DAY_HI) || '—')}${tile(L('Lucky colours', 'शुभ रंग'), list(R.luckyColors, COLOR_HI) || '—')}${tile(L('Lucky numbers', 'शुभ अंक'), (Array.isArray(R.luckyNumbers) ? R.luckyNumbers : [R.luckyNumbers]).filter((x) => x != null).join(', ') || '—')}${R.ishtaDevata && (!hi || T(R.ishtaDevata)) ? tile(L('Ishta Devata', 'इष्ट देवता'), hi ? T(R.ishtaDevata) : R.ishtaDevata) : ''}</div>
    <p class="note">${L('Wear a gemstone only after expert advice and only for a planet that is a functional benefic for your Lagna. Mantra, charity and good conduct are safe for everyone.', 'रत्न केवल विशेषज्ञ की सलाह से और लग्न के लिए कार्यात्मक शुभ ग्रह का ही पहनें। मंत्र, दान और सदाचार सभी के लिए सुरक्षित हैं।')}</p>`);
  return groups;
}

export const moreCSS = `.ig{display:grid;grid-template-columns:1.05fr 1fr;gap:12px;align-items:start}.ig-svg{width:100%;height:auto;display:block}.stack{display:grid;gap:12px}
.legend{list-style:none;padding:0;margin:6px 0 0;display:grid;gap:3px;font-size:10.5px}.legend li{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #eadfce;padding:2px 0}
.sw{display:inline-block;width:9px;height:9px;border-radius:2px;margin:0 5px 0 0;vertical-align:-1px}.donut-row{display:grid;grid-template-columns:100px 1fr;gap:12px;align-items:center}.donut{width:100px;height:100px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}.tile{border:1px solid #eadfce;border-radius:10px;padding:8px 10px;background:#fffaf2}.tile small{display:block;font-size:8.5px;letter-spacing:.08em;text-transform:uppercase;color:#6f655b}.tile b{display:block;font-size:12.5px;margin-top:2px}.tile span{font-size:9.5px;color:#6f655b}
.avk-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.avk-i{display:grid;grid-template-columns:34% 1fr;gap:0 8px;padding:4px 0;border-bottom:1px solid #f1e8da;break-inside:avoid}.avk-i span{color:#572537;font-weight:600;font-size:10px}.avk-i b{font-size:10.5px}.avk-i small{grid-column:2;font-size:8.8px;color:#6f655b;line-height:1.35}.radar-wrap svg{max-width:205px;margin:0 auto;display:block}.legend.two{grid-template-columns:1fr 1fr;column-gap:14px}
.phal p{font-size:11.5px;line-height:1.7;margin:4px 0 0}.planet-list{display:grid;gap:7px}.pl{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;border-bottom:1px solid #efe6d8;padding-bottom:6px;break-inside:avoid}.pl .gl{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:13px}.pl p{margin:2px 0 0;font-size:10.5px;line-height:1.55}
.life{display:grid;gap:12px}.lc{border:1px solid #eadfce;border-radius:12px;padding:12px 14px;break-inside:avoid;background:#fff}.lc-h{display:flex;gap:12px;align-items:center}.lc h3{margin:0 0 4px}.ring{width:58px;height:58px;flex:none}.badge{display:inline-block;font-size:9.5px;font-weight:700;padding:2px 8px;border-radius:999px}
.lead-s{font-size:11.5px;line-height:1.6;margin:8px 0 4px}.pts{margin:4px 0 6px;padding-left:16px;font-size:10.5px;line-height:1.55}.pts li.good::marker{color:#2b8a3e}.pts li.bad::marker{color:#c92a2a}.pts li.warn::marker{color:#d97706}.ev{font-size:9.5px;color:#6f655b;border-top:1px dashed #eadfce;padding-top:6px;margin:6px 0 0}
.gems{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}.gem{border:1px solid #eadfce;border-radius:12px;padding:10px 12px;background:linear-gradient(180deg,#fff,#fbf5ec);break-inside:avoid}.gem small{font-size:8.5px;letter-spacing:.06em;text-transform:uppercase;color:#a87532}.gem .g{font-size:15px;font-weight:700;color:#572537;margin:2px 0}.kv2{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:9.8px;margin:6px 0 0}.kv2 dt{color:#6f655b}.kv2 dd{margin:0}`;
