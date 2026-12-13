import { computeKundali } from '../src/engine/index.js';
import { EXPLAIN } from '../public/js/explain.js';
const k = computeKundali({ name: 'T', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026, 10, 20) });
let bad = 0;
for (const [key, v] of Object.entries(EXPLAIN)) {
  if (!v.en || !v.hi) { console.log('MISSING LANG', key); bad++; }
  if (!v.you) continue;
  for (const L of ['en', 'hi']) {
    try {
      const r = v.you(k, L);
      const s = r.join(' | ');
      if (/undefined|NaN|\[object/.test(s)) { console.log('BADVAL', key, L, s); bad++; }
      else console.log(L, key, '→', s.slice(0, 260));
    } catch (e) { console.log('ERR', key, L, e.message); bad++; }
  }
}
console.log('problems:', bad);
