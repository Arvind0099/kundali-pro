import { computeKundali } from '../src/engine/index.js';
const k = computeKundali({ name: 'T', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026, 10, 20) });
const g = k.dasha.guide.ad;
console.log(g.label, g.labelHi, g.houses); console.log(g.overview.en); console.log(g.overview.hi);
for (const c of ['good', 'risk', 'do', 'dont', 'money']) console.log(c.toUpperCase(), g[c].length, '|', g[c].map((x) => x.en).join(' || '));
console.log('HI risk:', g.risk.map((x) => x.hi).join(' | '));
