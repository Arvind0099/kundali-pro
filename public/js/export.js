import { buildReport, FONT_PATH, REPORT_SECTIONS } from './report.js';
import { reportTranslatables } from './report-more.js';
// Hindi edition: translate English-only life-report sentences via the site's translation service (cached).
const trMem = new Map();
async function hindiTranslations(k) {
  try { const saved = JSON.parse(sessionStorage.getItem('kp.tr') || '{}'); Object.entries(saved).forEach(([a, b]) => trMem.set(a, b)); } catch { /* ignore */ }
  const need = reportTranslatables(k).filter((s) => !trMem.has(s));
  for (let i = 0; i < need.length; i += 40) {
    const chunk = need.slice(i, i + 40);
    try {
      const r = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000), body: JSON.stringify({ texts: chunk }) });
      if (!r.ok) break;
      const { texts } = await r.json();
      chunk.forEach((s, j) => { if (texts?.[j] && /[\u0900-\u097f]/.test(texts[j])) trMem.set(s, texts[j]); });
    } catch { break; }
  }
  try { const all = Object.fromEntries([...trMem].slice(-3000)); sessionStorage.setItem('kp.tr', JSON.stringify(all)); } catch { /* ignore */ }
  return Object.fromEntries(trMem);
}
const ESSENTIAL = ['glance', 'charts', 'planets', 'insights', 'life', 'dasha', 'doshas', 'pitra', 'remedies'];
const loadSel = () => { try { const v = JSON.parse(localStorage.getItem('kp.exportSections')); if (Array.isArray(v) && v.length) return v.filter((x) => REPORT_SECTIONS.some((r) => r[0] === x)); } catch { /* ignore */ } return REPORT_SECTIONS.map((r) => r[0]); };
const saveSel = (v) => { try { localStorage.setItem('kp.exportSections', JSON.stringify(v)); } catch { /* ignore */ } };
import { logo } from './report-theme.js';
import { esc } from './charts.js';

let fontPromise;
async function reportAssets() {
  if (!fontPromise) fontPromise = Promise.all([
    fetch(FONT_PATH, { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error('Report font unavailable. Reload and try again.'); return r.blob(); }),
    fetch('/fonts/OFL.txt', { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error('Font license unavailable.'); return r.text(); }),
  ]).then(async ([blob, license]) => ({ fontData: await new Promise((resolve,reject) => { const reader=new FileReader(); reader.onload=()=>resolve('data:font/ttf;base64,'+String(reader.result).split(',')[1]); reader.onerror=reject; reader.readAsDataURL(blob); }), license })).catch(e => { fontPromise=null; throw e; });
  return fontPromise;
}

let lastShare = null; // { key, href, expiry } — link only, never report content
const ERR = {
  rate: ['Too many sharing requests. Please wait a minute.', 'बहुत अधिक अनुरोध। एक मिनट रुककर फिर प्रयास करें।'],
  too_large: ['This report is too large to share. Choose the concise edition or download HTML instead.', 'यह रिपोर्ट साझा करने के लिए बहुत बड़ी है। संक्षिप्त संस्करण चुनें या एचटीएमएल डाउनलोड करें।'],
  upstream: ['N4 Paste could not save the report right now. Please try again later.', 'एन4 पेस्ट अभी रिपोर्ट सहेज नहीं सका। कुछ देर बाद प्रयास करें।'],
  unconfirmed: ['Could not confirm the upload. A link may already exist; avoid repeated retries. You can still download HTML.', 'अपलोड की पुष्टि नहीं हो सकी। लिंक बन चुका हो सकता है; बार-बार प्रयास न करें। एचटीएमएल अब भी डाउनलोड कर सकते हैं।'],
  consent: ['Please confirm the upload checkbox first.', 'पहले अपलोड सहमति चुनें।'],
  origin: ['Start sharing from this site.', 'साझा करना इसी साइट से शुरू करें।'],
};
const chartKey = (k) => [k.input.name, k.input.date, k.input.time, k.input.lat, k.input.lon].join('|');
export function openExport(k, { lang='en', style='north', sharing=false }={}) {
  let dialog=document.querySelector('#exportDlg');
  if (!dialog) { dialog=document.createElement('dialog'); dialog.id='exportDlg'; document.body.append(dialog); }
  const L=(en,hi)=>lang==='hi'?hi:en;
  dialog.setAttribute('aria-labelledby','exportTitle');
  dialog.innerHTML=`<button class="iconbtn export-close" aria-label="${L('Close','बंद करें')}">✕</button>
    <header class="export-intro"><span class="export-logo">${logo}</span><div><p class="eyebrow">${L('THE SIGNATURE REPORT','विशेष कुंडली रिपोर्ट')}</p><h2 id="exportTitle">${L('A Kundali worth keeping.','सहेजने योग्य कुंडली।')}</h2><p>${L('A beautifully typeset, self-contained report with charts, evidence and perspective.','कुंडलियों, गणना और व्याख्या सहित सुंदर, पूर्ण रिपोर्ट।')}</p></div></header>
    <fieldset class="export-settings"><legend>${L('Choose your edition','अपना संस्करण चुनें')}</legend><div class="row2">
      <label class="fld"><span>${L('Report language','रिपोर्ट की भाषा')}</span><select id="reportLang"><option value="en" ${lang==='en'?'selected':''}>English only</option><option value="hi" ${lang==='hi'?'selected':''}>केवल हिंदी</option></select></label>
      <label class="fld"><span>${L('Chart style','कुंडली शैली')}</span><select id="reportStyle"><option value="north" ${style==='north'?'selected':''}>${L('North Indian','उत्तर भारतीय')}</option><option value="south" ${style==='south'?'selected':''}>${L('South Indian','दक्षिण भारतीय')}</option></select></label></div>
      <div class="export-sections"><div class="es-head"><span>${L('Sections to include','रिपोर्ट में शामिल अनुभाग')} <small id="esCount"></small></span><div class="es-quick"><button type="button" class="pill" data-es="all">${L('All','सभी')}</button><button type="button" class="pill" data-es="essential">${L('Essentials','मुख्य')}</button><button type="button" class="pill" data-es="none">${L('Clear','हटाएँ')}</button></div></div><div class="es-grid">${REPORT_SECTIONS.map(([id,en,h])=>`<label class="es-item"><input type="checkbox" value="${id}" ${loadSel().includes(id)?'checked':''}><span>${L(en,h)}</span></label>`).join('')}</div><p class="small muted">${L('The cover page and the method & credits page are always included.','मुखपृष्ठ और पद्धति व श्रेय पृष्ठ हमेशा शामिल रहते हैं।')}</p></div>
      <label class="export-check"><input type="checkbox" id="reportBirth" ${sharing?'':'checked'}>${L('Include exact birth date, time, place and coordinates','सटीक जन्म तिथि, समय, स्थान और निर्देशांक शामिल करें')}</label>
      <p class="small muted">${L('Name and chart interpretations are always included. Hiding birth details does not anonymize the report.','नाम और कुंडली की व्याख्या हमेशा शामिल हैं। जन्म विवरण छिपाने से रिपोर्ट अनाम नहीं होती।')}</p>
    </fieldset>
    <div class="export-actions"><button class="btn" data-export="pdf">${L('Save PDF','पीडीएफ सहेजें')}</button><button class="btn ghost" data-export="html">${L('Download HTML','एचटीएमएल डाउनलोड')}</button><button class="btn ghost" data-export="preview">${L('Preview report','रिपोर्ट देखें')}</button></div>
    <p class="small muted">${L('PDF opens your browser print dialog. Choose Save as PDF, A4, 100% scale, and disable browser headers/footers. Embedded fonts and vector charts stay sharp.','पीडीएफ के लिए ब्राउज़र प्रिंट संवाद खुलेगा। पीडीएफ सहेजें, ए4, 100% स्केल चुनें और ब्राउज़र हेडर/फ़ूटर बंद करें। फ़ॉन्ट और वेक्टर चार्ट रिपोर्ट में शामिल हैं।')}</p>
    <details class="export-sharing" ${sharing?'open':''}><summary>${L('Share beautifully with N4 Paste','एन4 पेस्ट से रिपोर्ट साझा करें')}</summary><p>${L('Upload this report to pastebin.arvind.eu.org. Anyone with the link can read it. Encryption on the server is not a password. There is no delete API; expiry does not remove saved copies.','यह रिपोर्ट pastebin.arvind.eu.org पर अपलोड होगी। लिंक रखने वाला कोई भी इसे पढ़ सकता है। सर्वर एन्क्रिप्शन पासवर्ड नहीं है। मिटाने की एपीआई नहीं है; अवधि समाप्त होने से सहेजी प्रतियाँ नहीं मिटतीं।')}</p>
      <label class="fld"><span>${L('Link expiry','लिंक की अवधि')}</span><select id="reportExpiry"><option value="1h">${L('1 hour','1 घंटा')}</option><option value="24h">${L('24 hours','24 घंटे')}</option><option value="7d" selected>${L('7 days','7 दिन')}</option><option value="30d">${L('30 days','30 दिन')}</option><option value="never">${L('Never expires','कभी समाप्त नहीं')}</option></select></label>
      <label class="export-check"><input type="checkbox" id="reportConsent">${L('I agree to upload this personal report and make it accessible by link.','मैं इस व्यक्तिगत रिपोर्ट को अपलोड करने और लिंक से उपलब्ध कराने के लिए सहमत हूँ।')}</label>
      <button class="btn" data-export="share">${L('Create share link','साझा लिंक बनाएँ')}</button>
    </details><p id="exportStatus" role="status" aria-live="polite"></p><div id="exportResult" hidden></div>`;
  let busy=false;
  const q=s=>dialog.querySelector(s);
  const showLink=(href,expiry)=>{
    const out=q('#exportResult');out.hidden=false;
    out.innerHTML=`<label class="fld"><span>${L('Your report link','आपकी रिपोर्ट का लिंक')}</span><input id="reportLink" readonly value="${esc(href)}"></label><div class="export-actions"><button class="btn ghost" id="copyReport">${L('Copy link','लिंक कॉपी')}</button><a class="btn ghost" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${L('Open report','रिपोर्ट खोलें')}</a>${navigator.share?`<button class="btn ghost" id="nativeShare">${L('Share…','साझा करें…')}</button>`:''}</div><p class="small">${L('Expiry','अवधि')}: ${esc(expiry)}</p>`;
    q('#copyReport').onclick=async()=>{try{await navigator.clipboard.writeText(href);status(L('Link copied.','लिंक कॉपी हो गया।'));}catch{q('#reportLink').select();status(L('Select and copy the link above.','ऊपर दिया लिंक चुनकर कॉपी करें।'));}};
    if(q('#nativeShare'))q('#nativeShare').onclick=()=>navigator.share({title:'Kundali Pro',url:href}).catch(()=>{});
  };
  const status=text=>{ q('#exportStatus').textContent=text; };
  const setBusy=value=>{busy=value;dialog.setAttribute('aria-busy',String(value));dialog.querySelectorAll('button,input,select,fieldset').forEach(el=>el.disabled=value);};
  const selected=()=>[...dialog.querySelectorAll('.es-grid input:checked')].map(i=>i.value);
  const syncCount=()=>{const n=selected().length;q('#esCount').textContent=`(${n}/${REPORT_SECTIONS.length})`;saveSel(n?selected():REPORT_SECTIONS.map(r=>r[0]));};
  dialog.querySelector('.es-grid').addEventListener('change',syncCount);
  dialog.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>{const m=b.dataset.es;dialog.querySelectorAll('.es-grid input').forEach(i=>{i.checked=m==='all'||(m==='essential'&&ESSENTIAL.includes(i.value));});syncCount();});
  syncCount();
  q('.export-close').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault();};
  dialog.querySelectorAll('[data-export]').forEach(button=>button.onclick=async()=>{
    if(busy)return;
    const action=button.dataset.export;
    if(action==='share'&&!q('#reportConsent').checked){status(L('Please confirm the upload checkbox first.','पहले अपलोड सहमति चुनें।'));q('#reportConsent').focus();return;}
    const sections=selected();
    if(!sections.length){status(L('Choose at least one section to include.','कम से कम एक अनुभाग चुनें।'));return;}
    const options={lang:q('#reportLang').value,style:q('#reportStyle').value,includeBirth:q('#reportBirth').checked,deep:true,sections};
    const expiresIn=q('#reportExpiry').value;
    let preview;
    if(action==='pdf'||action==='preview'){
      preview=window.open('','_blank');
      if(!preview){status(L('Allow pop-ups for this site, then try again.','इस साइट के पॉपअप की अनुमति दें, फिर प्रयास करें।'));return;}
      preview.opener=null;
      preview.document.write('<!doctype html><title>Kundali report</title><p>Preparing report / रिपोर्ट तैयार हो रही है…</p>');preview.document.close();
    }
    setBusy(true);status(L('Preparing your report…','आपकी रिपोर्ट तैयार हो रही है…'));q('#exportResult').hidden=true;
    try{
      if(options.lang==='hi'&&(sections.includes('life')||sections.includes('remedies'))){status(L('Preparing the Hindi text…','हिंदी पाठ तैयार हो रहा है…'));options.translations=await hindiTranslations(k);}
      if(action==='share'){
        // Shared copies reference the hosted font: N4 Paste cannot store the ~290 KB embedded font.
        const html=buildReport(k,{...options,fontUrl:location.origin+FONT_PATH}).replace('</body>','<!-- Font: Noto Sans Devanagari, SIL Open Font License 1.1, see /fonts/OFL.txt --></body>');
        status(L('Uploading to N4 Paste…','एन4 पेस्ट पर अपलोड हो रहा है…'));
        const response=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),body:JSON.stringify({title:options.lang==='hi'?'व्यक्तिगत कुंडली रिपोर्ट':'Personal Kundali report',content:html,expiresIn,consent:true})});
        const result=await response.json().catch(()=>({code:'upstream'}));
        if(!response.ok){const m=ERR[result.code];throw new Error(m?L(m[0],m[1]):(result.error||L('Sharing failed.','साझा करना विफल रहा।')));}
        const url=new URL(result.url);if(url.origin!==location.origin||!/^\/reports\/[A-Za-z0-9_-]{8}$/.test(url.pathname))throw new Error(L('Unexpected report URL.','अप्रत्याशित रिपोर्ट लिंक।'));
        const expiry=result.expiresAt?new Date(result.expiresAt).toLocaleString(lang==='hi'?'hi-IN':'en-IN'):expiresIn==='never'?L('Never','कभी नहीं'):expiresIn;
        lastShare={key:chartKey(k),href:url.href,expiry};
        showLink(url.href,expiry);
        status(L('Your report is ready to share.','आपकी रिपोर्ट साझा करने के लिए तैयार है।'));
        return;
      }
      const assets=await reportAssets();
      const html=buildReport(k,{...options,fontData:assets.fontData}).replace('</body>',`<!-- Font license\n${assets.license.replace(/--/g,'- -')}\n--></body>`);
      if(action==='pdf'||action==='preview'){
        if(preview.closed)throw new Error(L('The report window was closed.','रिपोर्ट विंडो बंद कर दी गई।'));
        preview.document.open();preview.document.write(html);preview.document.close();
        await preview.document.fonts.load('12px Report',options.lang==='hi'?'कुंडली':'Kundali');await preview.document.fonts.ready;
        if(action==='pdf'){preview.focus();preview.print();}
        status(L('Report opened. You can print or save it from that window.','रिपोर्ट खुल गई। उस विंडो से प्रिंट या सहेज सकते हैं।'));
      }else if(action==='html'){
        const blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`kundali-${options.lang}-${(k.input.name||'report').replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,60)}.html`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status(L('HTML download started. It includes its font, charts and styling.','एचटीएमएल डाउनलोड शुरू। फ़ॉन्ट, चार्ट और शैली फ़ाइल में शामिल हैं।'));
      }
    }catch(e){if(preview&&!preview.closed)preview.close();status(e.name==='TimeoutError'?(action==='share'?L('Upload confirmation timed out. A link may exist; avoid repeated retries.','अपलोड की पुष्टि समय पर नहीं मिली। लिंक बन चुका हो सकता है; बार-बार प्रयास न करें।'):L('Loading the report font timed out. Check your connection and try again.','रिपोर्ट फ़ॉन्ट लोड होने में देर हुई। कनेक्शन जाँचकर फिर प्रयास करें।')):(e.name==='TypeError'&&/fetch/i.test(e.message))?L('Network error. Check your connection and try again.','नेटवर्क त्रुटि। कनेक्शन जाँचकर फिर प्रयास करें।'):e.message||L('Export failed. Please try again.','निर्यात विफल हुआ। फिर प्रयास करें।'));}
    finally{setBusy(false);}
  });
  if(lastShare&&lastShare.key===chartKey(k)){showLink(lastShare.href,lastShare.expiry);q('.export-sharing').open=true;}
  dialog.showModal();
}
