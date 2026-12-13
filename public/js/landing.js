// Landing motion: scroll progress, word-split headings, reveal-on-scroll, pinned tour steps,
// count-up stats, and (when GSAP is available) scrubbed hero parallax + 3D card fan.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitWords(el) {
  if (el.dataset.split) return; el.dataset.split = '1';
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.nodeValue.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) { frag.append(p); return; } const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--wi', i++); w.textContent = p; frag.append(w); });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
}

function countUp(el) {
  const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1400;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  setTimeout(() => { el.textContent = to + suf; }, dur + 400); // final value even if frames are throttled
}

// The birth-details card lives inside the "Begin" band and expands from its CTA.
function setMode(mode) {
  const b = document.querySelector('#begin'); if (!b) return;
  b.dataset.mode = mode;
  b.querySelectorAll('.mode-switch [data-mode]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.mode === mode)));
  b.querySelectorAll('.mode-pane').forEach((x) => { x.hidden = x.dataset.pane !== mode; });
  if (mode !== 'milan') document.querySelector('#matchResult')?.replaceChildren();
}
function openBegin({ scroll = true, focus = true, mode } = {}) {
  const b = document.querySelector('#begin'); if (!b) return;
  if (mode) setMode(mode);
  if (document.body.classList.contains('has-result')) document.body.classList.add('editing');
  const wasOpen = b.classList.contains('open');
  b.classList.add('open');
  b.querySelector('.begin-cta')?.setAttribute('aria-expanded', 'true');
  setTimeout(() => b.classList.add('opened'), wasOpen || reduce ? 0 : 750);
  if (scroll) setTimeout(() => {
    const target = b.querySelector('.formcard') || b;
    const top = target.getBoundingClientRect().top + scrollY - (document.querySelector('.topbar')?.offsetHeight || 60) - 14;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }, wasOpen ? 0 : 120);
  if (focus) setTimeout(() => b.querySelector('.mode-pane:not([hidden]) input')?.focus({ preventScroll: true }), reduce ? 50 : 900);
}
window.kpOpenBegin = openBegin;

function initMenu() {
  const btn = document.querySelector('#menuBtn'), menu = document.querySelector('#appMenu');
  if (!btn || !menu) return;
  const close = (focus) => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) menu.querySelector('a')?.focus(); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('#appMenu')) close(); if (e.target.closest('#appMenu a')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) close(true); });
}

function init() {
  initMenu();
  // Edit (after a chart exists) shows only the open form
  document.addEventListener('click', (e) => {
    if (e.target.closest('#btnEdit')) setTimeout(() => openBegin({ mode: 'janam' }), 60);
    const m = e.target.closest('.mode-switch [data-mode]'); if (m) setMode(m.dataset.mode);
  });
  // a saved profile or an explicit link opens the form straight away
  if (location.hash === '#/begin') openBegin({ focus: false });
  // scroll progress (whole site)
  const bar = document.querySelector('.scroll-progress i');
  if (bar) { let raf = 0; const upd = () => { raf = 0; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; }; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd(); }

  // CTA actions
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'start' || a.dataset.act === 'open') {
      e.preventDefault();
      if (location.hash && !location.hash.startsWith('#/k/') && location.hash !== '#/') location.hash = '#/';
      setTimeout(() => openBegin(), 30);
    }
    if (a.dataset.act === 'sample') document.querySelector('#btnSample')?.click();
  });

  const landing = document.querySelector('#landing');
  if (!landing) return;
  if (reduce) { document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); }); }
  else document.documentElement.classList.add('js-anim');

  document.querySelectorAll('#home .split, #landing .split').forEach(splitWords);
  // Reveal: geometry check on scroll/resize + a slow timer, so nothing can stay hidden
  // even where IntersectionObserver is throttled (background panes, prerender, print).
  const pending = new Set(document.querySelectorAll('#home [data-reveal], #home .split, #landing [data-reveal], #landing .split'));
  const reveal = (el) => { el.classList.add('in'); pending.delete(el); if (!reduce) el.querySelectorAll('[data-count]').forEach(countUp); };
  const vis = landing.querySelector('.tour-visual'), steps = [...landing.querySelectorAll('.tour-step')];
  const check = () => {
    const vh = innerHeight;
    for (const el of pending) { const r = el.getBoundingClientRect(); if (r.top < vh * 0.92 && r.bottom > 0) reveal(el); }
    if (vis && steps.length) { // pinned tour: the step nearest the viewport centre drives the sticky visual
      let best = null, bd = Infinity;
      for (const s of steps) { const r = s.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - vh / 2); if (d < bd) { bd = d; best = s; } }
      if (best && vis.dataset.step !== best.dataset.step) { vis.dataset.step = best.dataset.step; steps.forEach((s) => s.classList.toggle('on', s === best)); }
    }
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; check(); }); } }, { passive: true });
  addEventListener('resize', check);
  const timer = setInterval(() => { check(); if (!pending.size) clearInterval(timer); }, 900);
  addEventListener('beforeprint', () => [...pending].forEach(reveal));
  if (steps.length) steps[0].classList.add('on');
  check();

  // GSAP enhancements (scrubbed with scroll)
  const g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || reduce) return;
  g.registerPlugin(ST);
  const mm = g.matchMedia();
  mm.add('(min-width: 901px)', () => {
    g.to('#home .orbit', { yPercent: 18, rotate: 40, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    g.to('#home .blob.b1', { y: 160, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('#home .blob.b2', { y: -120, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
    g.utils.toArray('#home .fchip').forEach((c, i) => g.to(c, { y: -60 - i * 35, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } }));
    g.fromTo('#home .hv-card', { rotateY: -14, rotateX: 8 }, { rotateY: 10, rotateX: -4, y: -60, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.8 } });
  });
  // 3D fan: stacked → fanned as it scrolls into view
  const cards = g.utils.toArray('#landing .fan-card'), n = cards.length;
  if (n) {
    const off = (i) => i - (n - 1) / 2;
    g.fromTo(cards, { x: 0, rotateY: 0, z: (i) => -i * 14, rotateZ: (i) => off(i) * 1.5, opacity: 0.4 },
      { x: (i) => off(i) * (innerWidth < 700 ? 90 : 130), rotateY: (i) => off(i) * -14, z: (i) => -off(i) * off(i) * 20, rotateZ: 0, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: '#landing .fan', start: 'top 85%', end: 'center 45%', scrub: 0.8 } });
  }
}

if (document.readyState === 'complete') init(); else addEventListener('load', init);
