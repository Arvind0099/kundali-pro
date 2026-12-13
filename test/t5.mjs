import { computeKundali } from '../src/engine/index.js';
for (const c of [
  { name: 'Priya', gender: 'female', date: '1996-02-11', time: '18:45', tz: 5.5, lat: 19.076, lon: 72.8777 },
  { name: 'Baby', gender: 'male', date: '2026-01-05', time: '07:10', tz: 5.5, lat: 22.57, lon: 88.36 },
  { name: 'Elder', gender: 'other', date: '1948-11-01', time: '23:30', tz: 5.5, lat: 13.08, lon: 80.27 },
]) {
  const k = computeKundali(c, { now: Date.UTC(2026,10,20) });
  const m = k.report.sections[0];
  console.log(c.name, '|', m.title, m.score, '|', m.summary.slice(0, 90), '| windows', m.windows.length, '| VP age', k.varshphal.age, k.varshphal.label, '| foreign', k.report.sections.find(s=>s.key==='foreign').rating);
}
