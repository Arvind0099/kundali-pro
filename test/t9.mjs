import { computeKundali, vargaInsight } from '../src/engine/index.js';
const k = computeKundali({ name: 'T', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026, 10, 20), extras: false });
for (const key of ['D1', 'D2', 'D9', 'D10', 'D60', 'Chalit', 'Moon']) {
  const v = vargaInsight(k, key);
  console.log(`\n## ${key} ${v.name.en} [${v.tone}] ${v.verdict.en}`);
  v.points.forEach((p) => console.log(' ', p.tone, p.en));
  if (key === 'D9') v.points.forEach((p) => console.log('  HI', p.hi));
}
