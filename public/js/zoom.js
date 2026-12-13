// Chart lightbox: click any chart (kundali, Graha Chakra wheel, Sudarshan chakra) to view it large,
// with wheel / pinch zoom, drag to pan, double-click to zoom and keyboard shortcuts.
const SEL = 'svg.kchart, svg.wheel, svg.sudarshan';
const EXPAND = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
let dlg, stage, inner, pct, titleEl, scale = 1, tx = 0, ty = 0;
const pointers = new Map();
let pinch = null, isHi = () => false;

function apply() { inner.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; pct.textContent = `${Math.round(scale * 100)}%`; }
function zoomAt(f, px, py) {
  const ns = Math.min(8, Math.max(0.5, scale * f));
  tx = px - (ns / scale) * (px - tx); ty = py - (ns / scale) * (py - ty); scale = ns; apply();
}
const center = () => { const r = stage.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
function reset() { scale = 1; tx = 0; ty = 0; apply(); }

function ensure() {
  if (dlg) return;
  dlg = document.createElement('dialog');
  dlg.id = 'zoomDlg';
  dlg.innerHTML = `<div class="zoom-bar"><b class="zoom-title"></b><div class="zoom-tools">
    <button type="button" data-z="out" aria-label="Zoom out">−</button><span class="zoom-pct">100%</span><button type="button" data-z="in" aria-label="Zoom in">+</button>
    <button type="button" data-z="fit" class="wide">Fit</button><button type="button" data-z="close" aria-label="Close">✕</button></div></div>
    <div class="zoom-stage"><div class="zoom-inner"></div></div><p class="zoom-help"></p>`;
  document.body.append(dlg);
  stage = dlg.querySelector('.zoom-stage'); inner = dlg.querySelector('.zoom-inner'); pct = dlg.querySelector('.zoom-pct'); titleEl = dlg.querySelector('.zoom-title');
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-z]');
    if (b) { const [cx, cy] = center(); if (b.dataset.z === 'in') zoomAt(1.3, cx, cy); else if (b.dataset.z === 'out') zoomAt(1 / 1.3, cx, cy); else if (b.dataset.z === 'fit') reset(); else dlg.close(); return; }
    if (e.target === dlg) dlg.close(); // backdrop click
  });
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  stage.addEventListener('dblclick', (e) => { const r = stage.getBoundingClientRect(); zoomAt(2, e.clientX - r.left, e.clientY - r.top); });
  stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); stage.classList.add('grabbing'); if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; } });
  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2 && pinch) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const r = stage.getBoundingClientRect(); zoomAt(d / pinch.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch.d = d; return; }
    tx += e.clientX - prev[0]; ty += e.clientY - prev[1]; apply();
  });
  const up = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) stage.classList.remove('grabbing'); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  dlg.addEventListener('keydown', (e) => { const [cx, cy] = center(); if (e.key === '+' || e.key === '=') zoomAt(1.3, cx, cy); else if (e.key === '-') zoomAt(1 / 1.3, cx, cy); else if (e.key === '0') reset(); });
  dlg.addEventListener('close', () => { inner.replaceChildren(); });
}

export function openZoom(svg) {
  ensure();
  const clone = svg.cloneNode(true);
  ['width', 'height', 'tabindex', 'role', 'aria-label'].forEach((a) => clone.removeAttribute(a));
  clone.classList.remove('zoomable');
  const host = svg.closest('.card, figure, .chartcard');
  const t = host?.querySelector('h3, h4, figcaption')?.textContent.replace(/\s+/g, ' ').trim();
  titleEl.textContent = t || (isHi() ? 'कुंडली' : 'Chart');
  dlg.querySelector('[data-z="fit"]').textContent = isHi() ? 'फ़िट' : 'Fit';
  dlg.querySelector('.zoom-help').textContent = isHi() ? 'स्क्रॉल या पिंच से ज़ूम · खींचकर सरकाएँ · डबल-क्लिक से ज़ूम · Esc से बंद' : 'Scroll or pinch to zoom · drag to move · double-click to zoom in · Esc to close';
  inner.replaceChildren(clone);
  reset();
  dlg.showModal();
}

// Mark charts as zoomable and add an "Enlarge" chip (skips thumbnails that open their own dialog).
export function markZoomables(root, hi = false) {
  if (!root?.querySelectorAll) return;
  root.querySelectorAll(SEL).forEach((svg) => {
    if (svg.closest('.mini, #zoomDlg') || svg.classList.contains('zoomable')) return;
    svg.classList.add('zoomable');
    svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'button');
    svg.setAttribute('aria-label', hi ? 'कुंडली बड़ा करके देखें' : 'Enlarge chart');
    const parent = svg.parentElement;
    if (parent && !parent.querySelector(':scope > .zoom-chip')) {
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'zoom-chip notr'; b.innerHTML = `${EXPAND}<span>${hi ? 'बड़ा करें' : 'Enlarge'}</span>`;
      b.addEventListener('click', (e) => { e.stopPropagation(); openZoom(svg); });
      parent.insertBefore(b, svg);
    }
  });
}

export function initZoom(hiFn) {
  if (hiFn) isHi = hiFn;
  document.addEventListener('click', (e) => {
    const svg = e.target.closest('svg.zoomable');
    if (svg && !e.target.closest('button, a, [data-varga], [data-house]')) openZoom(svg);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('svg.zoomable')) { e.preventDefault(); openZoom(e.target); }
  });
}
