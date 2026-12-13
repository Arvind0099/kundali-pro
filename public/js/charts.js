// SVG renderers: North/South Indian charts, zodiac wheel, timelines, gauges, radar, bars
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D2R = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
const tg = (g) => g + '︎'; // force text (non-emoji) glyph presentation

// ---------------- North Indian (diamond) chart ----------------
const N_CENTER = [[200, 100], [100, 36], [36, 100], [100, 200], [36, 300], [100, 364], [200, 300], [300, 364], [364, 300], [300, 200], [364, 100], [300, 36]];
const N_NUM = [[200, 184], [100, 84], [84, 104], [184, 204], [84, 304], [100, 322], [200, 224], [300, 322], [316, 304], [216, 204], [316, 104], [300, 84]];
const TRI = new Set([1, 5, 7, 11]); // wide top/bottom triangles
const SIDE = new Set([2, 4, 8, 10]); // narrow left/right triangles

function stack(items, cx, cy, tri, fs = 13) {
  if (!items.length) return '';
  const n = items.length;
  if (tri === 'side') { fs = n > 3 ? 11 : 12.5; }
  const cols = tri === 'side' ? 1 : n > (tri ? 3 : 5) ? 2 : 1;
  const rows = Math.ceil(n / cols);
  const lh = cols === 2 || n > 4 ? fs : fs + 2;
  const size = n > 4 && tri !== 'side' ? fs - 1.5 : fs;
  let out = '';
  items.forEach((it, i) => {
    const col = cols === 2 ? i % 2 : 0;
    const row = cols === 2 ? Math.floor(i / 2) : i;
    const x = cx + (cols === 2 ? (col ? 21 : -21) : 0);
    const y = cy - ((rows - 1) * lh) / 2 + row * lh + size / 3;
    out += `<text x="${x}" y="${y.toFixed(1)}" font-size="${size}" text-anchor="middle" fill="${it.c || 'currentColor'}" font-weight="600"${it.title ? '' : ''}>${it.title ? `<title>${esc(it.title)}</title>` : ''}${esc(it.t)}${it.sup ? `<tspan font-size="${size * 0.7}" dy="-4">${esc(it.sup)}</tspan>` : ''}</text>`;
  });
  return out;
}

export function northChart({ asc, items, title = '', signLabel = (s) => s + 1, highlightHouse = null, cls = '', houseSigns = null }) {
  let s = `<svg class="kchart north ${cls}" viewBox="-4 -4 408 408" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`;
  s += `<rect x="0" y="0" width="400" height="400" rx="6" class="ch-bg"/>`;
  if (highlightHouse) {
    const polys = { 1: '100,100 200,0 300,100 200,200', 4: '0,200 100,100 200,200 100,300', 7: '100,300 200,200 300,300 200,400', 10: '200,200 300,100 400,200 300,300' };
    if (polys[highlightHouse]) s += `<polygon points="${polys[highlightHouse]}" class="ch-hl"/>`;
  }
  s += `<polygon points="100,100 200,0 300,100 200,200" class="ch-lagna"/>`;
  s += `<g class="ch-line"><rect x="0" y="0" width="400" height="400" fill="none"/><line x1="0" y1="0" x2="400" y2="400"/><line x1="400" y1="0" x2="0" y2="400"/><polygon points="200,0 400,200 200,400 0,200" fill="none"/></g>`;
  for (let h = 0; h < 12; h++) {
    const sign = houseSigns ? houseSigns[h] : (asc + h) % 12;
    const [nx, ny] = N_NUM[h];
    s += `<text x="${nx}" y="${ny}" class="ch-num" text-anchor="middle" font-size="12">${esc(signLabel(sign))}</text>`;
    const [cx, cy] = N_CENTER[h];
    s += stack(items[h] || [], SIDE.has(h) ? cx + (cx < 200 ? 4 : -4) : cx, cy, SIDE.has(h) ? 'side' : TRI.has(h));
  }
  return s + '</svg>';
}

// ---------------- South Indian (grid) chart ----------------
const S_POS = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
export function southChart({ asc, items, title = '', center = '', signLabel = (s) => s + 1 }) {
  let s = `<svg class="kchart south" viewBox="-4 -4 408 408" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`;
  s += `<rect x="0" y="0" width="400" height="400" rx="6" class="ch-bg"/>`;
  for (let sign = 0; sign < 12; sign++) {
    const [c, r] = S_POS[sign];
    const x = c * 100, y = r * 100;
    if (sign === asc) s += `<rect x="${x}" y="${y}" width="100" height="100" class="ch-lagna"/><line x1="${x}" y1="${y + 22}" x2="${x + 22}" y2="${y}" class="ch-line"/>`;
    s += `<rect x="${x}" y="${y}" width="100" height="100" fill="none" class="ch-line"/>`;
    s += `<text x="${x + 96}" y="${y + 94}" text-anchor="end" font-size="10" class="ch-num">${esc(signLabel(sign))}</text>`;
    if (sign === asc) s += `<text x="${x + 25}" y="${y + 14}" font-size="10" class="ch-asc">Asc</text>`;
    s += stack(items[sign] || [], x + 50, y + 50, false, 12.5);
  }
  s += `<rect x="100" y="100" width="200" height="200" class="ch-center"/>`;
  s += `<text x="200" y="${center ? 192 : 205}" text-anchor="middle" class="ch-title" font-size="17">${esc(title)}</text>`;
  if (center) s += `<text x="200" y="216" text-anchor="middle" class="ch-sub" font-size="11.5">${esc(center)}</text>`;
  return s + '</svg>';
}

// ---------------- Zodiac wheel ----------------
export function zodiacWheel({ asc, planets, signs, naks, planetMeta, label }) {
  const cx = 250, cy = 250;
  const ang = (lon) => (180 + (lon - asc)) * D2R;
  const pt = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  const arc = (l1, l2, r1, r2) => {
    const [x1, y1] = pt(l1, r2), [x2, y2] = pt(l2, r2), [x3, y3] = pt(l2, r1), [x4, y4] = pt(l1, r1);
    return `M${x1},${y1} A${r2},${r2} 0 0 0 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 1 ${x4},${y4} Z`;
  };
  let s = `<svg class="wheel" viewBox="0 0 500 500" role="img" aria-label="Zodiac wheel"><title>Sidereal zodiac wheel</title>`;
  const elCls = ['w-fire', 'w-earth', 'w-air', 'w-water'];
  for (let i = 0; i < 12; i++) {
    s += `<path d="${arc(i * 30, i * 30 + 30, 196, 240)}" class="${elCls[i % 4]}"/>`;
    const [tx, ty] = pt(i * 30 + 15, 226);
    const [gx, gy] = pt(i * 30 + 15, 207);
    s += `<text x="${tx}" y="${ty + 4}" text-anchor="middle" font-size="13" class="w-glyph">${tg(signs[i].glyph)}</text>`;
    s += `<text x="${gx}" y="${gy + 3}" text-anchor="middle" font-size="8.5" class="w-sname">${esc(signs[i].short)}</text>`;
  }
  for (let i = 0; i < 27; i++) {
    const l1 = i * (360 / 27), l2 = l1 + 360 / 27;
    s += `<path d="${arc(l1, l2, 170, 196)}" class="w-nak ${i % 2 ? 'alt' : ''}"/>`;
    const [x, y] = pt(l1 + 360 / 54, 183);
    s += `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="7" class="w-nname">${esc(naks[i])}</text>`;
  }
  // house ring (whole sign from lagna)
  const ascSign = Math.floor(asc / 30);
  for (let h = 0; h < 12; h++) {
    const sg = (ascSign + h) % 12;
    const [x, y] = pt(sg * 30 + 15, 62);
    s += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" class="w-house">${h + 1}</text>`;
    const [a1, b1] = pt(sg * 30, 50), [a2, b2] = pt(sg * 30, 170);
    s += `<line x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" class="w-spoke"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="170" class="w-ring"/><circle cx="${cx}" cy="${cy}" r="50" class="w-ring"/><circle cx="${cx}" cy="${cy}" r="240" class="w-ring"/>`;
  // lagna marker
  const [la, lb] = pt(asc, 246), [lc, ld] = pt(asc, 150);
  s += `<line x1="${la}" y1="${lb}" x2="${lc}" y2="${ld}" class="w-asc"/>`;
  const [ltx, lty] = pt(asc, 158);
  s += `<text x="${ltx}" y="${lty + 4}" text-anchor="middle" font-size="10" class="w-asc-t">ASC</text>`;
  // planets with collision avoidance
  const list = planets.slice().sort((a, b) => a.lon - b.lon);
  let lastLon = -99, level = 0;
  for (const p of list) {
    if (norm(p.lon - lastLon) < 9) level = (level + 1) % 3; else level = 0;
    lastLon = p.lon;
    const r = 145 - level * 26;
    const [x, y] = pt(p.lon, r);
    const [t1, t2] = pt(p.lon, 170), [t3, t4] = pt(p.lon, 162);
    const m = planetMeta[p.id];
    s += `<line x1="${t1}" y1="${t2}" x2="${t3}" y2="${t4}" stroke="${m.color}" stroke-width="2"/>`;
    s += `<g class="w-planet"><title>${esc(p.title)}</title><circle cx="${x}" cy="${y}" r="12.5" fill="${m.color}" fill-opacity=".14" stroke="${m.color}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" fill="${m.color}" font-weight="700">${tg(m.glyph)}</text>${p.retro ? `<text x="${x + 11}" y="${y - 8}" font-size="8" fill="${m.color}">R</text>` : ''}</g>`;
  }
  s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="11" class="w-center">${esc(label[0])}</text><text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="9.5" class="w-center2">${esc(label[1])}</text>`;
  return s + '</svg>';
}

// ---------------- Timeline (dasha / sade sati) ----------------
export function timeline({ segments, start, end, now, height = 64, axis = true, birth, colorOf, labelOf, tz = 0, small = false }) {
  const W = 1000, padL = 4, padR = 4;
  const x = (t) => padL + ((t - start) / (end - start)) * (W - padL - padR);
  let s = `<svg class="timeline" viewBox="0 0 ${W} ${height + (axis ? 22 : 0)}" preserveAspectRatio="none" role="img"><title>Timeline</title>`;
  for (const g of segments) {
    const a = Math.max(start, g.s), b = Math.min(end, g.e);
    if (b <= a) continue;
    const x1 = x(a), x2 = x(b);
    s += `<g><title>${esc(labelOf(g, true))}</title><rect x="${x1}" y="4" width="${Math.max(0.5, x2 - x1 - 1)}" height="${height - 8}" rx="${small ? 3 : 5}" fill="${colorOf(g)}" fill-opacity=".85"/>`;
    if (x2 - x1 > (small ? 34 : 44)) s += `<text x="${(x1 + x2) / 2}" y="${height / 2 + 4}" text-anchor="middle" font-size="${small ? 11 : 13}" fill="#fff" font-weight="600">${esc(labelOf(g, false))}</text>`;
    s += '</g>';
  }
  if (axis && birth != null) {
    const yr = 365.2425 * 86400000;
    for (let age = 0; ; age += 10) {
      const t = birth + age * yr;
      if (t > end) break;
      if (t < start) continue;
      s += `<line x1="${x(t)}" y1="${height - 2}" x2="${x(t)}" y2="${height + 4}" class="tl-tick"/><text x="${x(t)}" y="${height + 17}" text-anchor="middle" font-size="11" class="tl-lbl">${age}y · ${new Date(t + tz * 3600000).getUTCFullYear()}</text>`;
    }
  }
  if (now && now > start && now < end) s += `<line x1="${x(now)}" y1="0" x2="${x(now)}" y2="${height}" class="tl-now"/><text x="${x(now) + 4}" y="12" font-size="11" class="tl-now-t">NOW</text>`;
  return s + '</svg>';
}

// ---------------- Gauge ----------------
export function gauge(value, max, { label = '', sub = '', tone } = {}) {
  const f = Math.max(0, Math.min(1, value / max));
  const a = Math.PI * (1 - f);
  const x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a);
  const col = tone || (f > 0.66 ? 'var(--bad)' : f > 0.33 ? 'var(--warn)' : 'var(--good)');
  return `<svg class="gauge" viewBox="0 0 200 125" role="img"><title>${esc(label)}</title><path d="M20,100 A80,80 0 0 1 180,100" class="g-track"/>${f > 0.001 ? `<path d="M20,100 A80,80 0 0 1 ${x.toFixed(2)},${y.toFixed(2)}" stroke="${col}" class="g-val"/>` : ''}<text x="100" y="92" text-anchor="middle" font-size="26" font-weight="700" class="g-num">${esc(label)}</text><text x="100" y="116" text-anchor="middle" font-size="11" class="g-sub">${esc(sub)}</text></svg>`;
}

// ---------------- Radar ----------------
export function radar(items) {
  const cx = 210, cy = 150, R = 105, n = items.length;
  const pt = (i, r) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
  let s = `<svg class="radar" viewBox="0 0 420 300" role="img"><title>Life areas</title>`;
  for (const lv of [0.25, 0.5, 0.75, 1]) s += `<polygon points="${items.map((_, i) => pt(i, R * lv).join(',')).join(' ')}" class="r-grid"/>`;
  items.forEach((_, i) => { const [x, y] = pt(i, R); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="r-grid"/>`; });
  s += `<polygon points="${items.map((it, i) => pt(i, (R * it.score) / 100).join(',')).join(' ')}" class="r-area"/>`;
  items.forEach((it, i) => {
    const [x, y] = pt(i, (R * it.score) / 100);
    s += `<circle cx="${x}" cy="${y}" r="3.5" class="r-dot"><title>${esc(it.label)}: ${it.score}</title></circle>`;
    const [lx, ly] = pt(i, R + 20);
    s += `<text x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end'}" font-size="11" class="r-lbl">${esc(it.label)} <tspan class="r-val">${it.score}</tspan></text>`;
  });
  return s + '</svg>';
}

// ---------------- Moon phase ----------------
export function moonPhase(elong, size = 64) {
  const r = 28, c = 32;
  const e = norm(elong);
  const k = Math.cos(e * D2R); // 1 new -> -1 full
  const waxing = e < 180;
  const rx = Math.abs(k) * r;
  // lit part path: semicircle on lit side + ellipse terminator
  const sweepOuter = waxing ? 1 : 0;
  const sweepInner = (waxing ? k > 0 : k > 0) ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
  const d = `M${c},${c - r} A${r},${r} 0 0 ${sweepOuter} ${c},${c + r} A${rx},${r} 0 0 ${sweepInner} ${c},${c - r} Z`;
  return `<svg class="moonph" width="${size}" height="${size}" viewBox="0 0 64 64" role="img"><title>Moon phase</title><circle cx="${c}" cy="${c}" r="${r}" class="mp-dark"/><path d="${d}" class="mp-lit"/></svg>`;
}

// ---------------- Kaal Sarp axis diagram ----------------
export function nodeAxis({ asc, planets, rahu, planetMeta, signs }) {
  const cx = 160, cy = 160;
  const ang = (lon) => (180 + (lon - asc)) * D2R;
  const pt = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  const [ax, ay] = pt(rahu, 150), [bx, by] = pt(rahu + 180, 150);
  let s = `<svg class="nodeaxis" viewBox="0 0 320 320" role="img"><title>Rahu–Ketu axis</title>`;
  // shaded half Rahu->Ketu (zodiacal)
  const [p1x, p1y] = pt(rahu, 140), [p2x, p2y] = pt(rahu + 180, 140);
  s += `<path d="M${cx},${cy} L${p1x},${p1y} A140,140 0 0 0 ${p2x},${p2y} Z" class="na-half"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="140" class="w-ring"/>`;
  for (let i = 0; i < 12; i++) { const [x, y] = pt(i * 30 + 15, 128); s += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" class="w-glyph">${tg(signs[i].glyph)}</text>`; const [a1, b1] = pt(i * 30, 140), [a2, b2] = pt(i * 30, 116); s += `<line x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" class="w-spoke"/>`; }
  s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="na-axis"/>`;
  s += `<circle cx="${ax}" cy="${ay}" r="11" fill="${planetMeta.Ra.color}"/><text x="${ax}" y="${ay + 4}" text-anchor="middle" font-size="11" fill="#fff">${tg('☊')}</text>`;
  s += `<circle cx="${bx}" cy="${by}" r="11" fill="${planetMeta.Ke.color}"/><text x="${bx}" y="${by + 4}" text-anchor="middle" font-size="11" fill="#fff">${tg('☋')}</text>`;
  let last = -99, lvl = 0;
  for (const p of planets.slice().sort((a, b) => a.lon - b.lon)) {
    if (norm(p.lon - last) < 10) lvl = (lvl + 1) % 3; else lvl = 0;
    last = p.lon;
    const [x, y] = pt(p.lon, 96 - lvl * 22);
    const m = planetMeta[p.id];
    s += `<circle cx="${x}" cy="${y}" r="10" fill="${m.color}" fill-opacity=".15" stroke="${m.color}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="${m.color}" font-weight="700">${tg(m.glyph)}</text>`;
  }
  return s + '</svg>';
}

// ---------------- Horizontal bars ----------------
export function hbars(rows, { max, marker } = {}) {
  const M = max || Math.max(...rows.map((r) => Math.max(r.value, r.marker || 0))) * 1.1;
  return `<div class="hbars">${rows.map((r) => `<div class="hb-row"><div class="hb-l">${r.label}</div><div class="hb-track"><div class="hb-fill" style="width:${((r.value / M) * 100).toFixed(1)}%;background:${r.color || 'var(--accent)'}"></div>${r.marker != null ? `<div class="hb-mark" style="left:${((r.marker / M) * 100).toFixed(1)}%" title="Required ${r.marker}"></div>` : ''}</div><div class="hb-v">${r.text ?? r.value}</div></div>`).join('')}</div>`;
}

// ---------------- Vertical bars (SAV) ----------------
export function vbars(values, labels, { line = 28, max = 45, colorOf } = {}) {
  const W = 600, H = 220, pb = 26, pt = 10;
  const bw = W / values.length;
  const y = (v) => H - pb - ((H - pb - pt) * v) / max;
  let s = `<svg class="vbars" viewBox="0 0 ${W} ${H}" role="img"><title>Bar chart</title>`;
  values.forEach((v, i) => {
    const x = i * bw + bw * 0.18, w = bw * 0.64;
    s += `<g><title>${esc(labels[i])}: ${v}</title><rect x="${x}" y="${y(v)}" width="${w}" height="${H - pb - y(v)}" rx="4" fill="${colorOf ? colorOf(v) : 'var(--accent)'}"/><text x="${x + w / 2}" y="${y(v) - 4}" text-anchor="middle" font-size="12" class="vb-v">${v}</text><text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" font-size="11" class="vb-l">${esc(labels[i])}</text></g>`;
  });
  if (line) s += `<line x1="0" x2="${W}" y1="${y(line)}" y2="${y(line)}" class="vb-line"/><text x="${W - 4}" y="${y(line) - 4}" text-anchor="end" font-size="10" class="vb-lt">avg ${line}</text>`;
  return s + '</svg>';
}

// ---------------- Donut ----------------
export function donut(parts, { size = 130, center = '' } = {}) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = 46, c = 60, C = 2 * Math.PI * r;
  let off = 0, s = `<svg class="donut" width="${size}" height="${size}" viewBox="0 0 120 120" role="img"><title>Distribution</title>`;
  for (const p of parts) {
    const len = (p.value / total) * C;
    if (len > 0) s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${p.color}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"><title>${esc(p.label)}: ${p.value}</title></circle>`;
    off += len;
  }
  return s + `<text x="60" y="65" text-anchor="middle" font-size="13" class="g-num">${esc(center)}</text></svg>`;
}


// ---------------- Sudarshan Chakra (Lagna, Moon, Sun charts as concentric rings) ----------------
export function sudarshanChakra({ rings, signLabel = (s) => s + 1 }) {
  const cx = 250, cy = 250;
  const radii = [[188, 246], [126, 188], [62, 126]];
  const ang = (h) => (90 + (h - 1) * 30) * D2R;
  const pt = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  let s = `<svg class="sudarshan" viewBox="0 0 500 500" role="img"><title>Sudarshan Chakra</title>`;
  rings.forEach((ring, ri) => {
    const [r1, r2] = radii[ri];
    for (let h = 1; h <= 12; h++) {
      const a1 = ang(h) - 15 * D2R, a2 = ang(h) + 15 * D2R;
      const [x1, y1] = pt(a1, r2), [x2, y2] = pt(a2, r2), [x3, y3] = pt(a2, r1), [x4, y4] = pt(a1, r1);
      s += `<path d="M${x1},${y1} A${r2},${r2} 0 0 0 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 1 ${x4},${y4} Z" class="sd-sec ${h % 2 ? '' : 'alt'} ${h === 1 ? 'sd-one' : ''}"/>`;
      const sign = (ring.base + h - 1) % 12;
      const [nx, ny] = pt(ang(h) + 11 * D2R, r1 + 8);
      s += `<text x="${nx.toFixed(1)}" y="${(ny + 3).toFixed(1)}" text-anchor="middle" font-size="8" class="ch-num">${esc(signLabel(sign))}</text>`;
      const items = ring.bySign[sign] || [];
      const rm = (r1 + r2) / 2 + 3;
      const step = Math.min(7.5, 24 / Math.max(1, items.length)) * (150 / rm);
      items.forEach((it, i) => {
        const off = (i - (items.length - 1) / 2) * Math.min(step, 26 / Math.max(1, items.length));
        const [tx, ty] = pt(ang(h) - off * D2R, rm);
        s += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="${ri === 2 ? 10 : 11}" font-weight="700" fill="${it.c}">${esc(it.t)}</text>`;
      });
    }
    const [lx, ly] = pt(ang(1), r2 - 6);
    s += `<text x="${lx}" y="${ly + 2}" text-anchor="middle" font-size="7.5" class="sd-ring">${esc(ring.label)}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="62" class="sd-core"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="15" class="w-center">☸</text>`;
  return s + '</svg>';
}
