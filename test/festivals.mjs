// Festivals are computed from Sun–Moon positions (rule = lunar month + tithi + observance time),
// never hardcoded. Published dates are used here only to validate the rules.
import assert from 'node:assert/strict';
import { festivalCalendar, vratCalendar } from '../src/engine/index.js';
const ist = (ms) => new Date(ms + 5.5 * 3600000).toISOString().slice(0, 10);
const year = (y) => festivalCalendar(Date.UTC(y, 0, 1) - 5.5 * 3600000, 365, 5.5, 'lahiri');
const find = (list, key) => list.filter((f) => f.key === key).map((f) => ist(f.day));

const published = {
  2026: { mahashivratri: '2026-02-15', holi: '2026-03-04', navratri_s: '2026-10-11', dussehra: '2026-10-20', ganesh: '2026-09-14', diwali: '2026-11-08', rakhi: '2026-08-28' },
  2027: { mahashivratri: '2027-03-06', holi: '2027-03-22', navratri_c: '2027-04-07', rakhi: '2027-08-17' },
};
let ok = 0, total = 0;
for (const [y, exp] of Object.entries(published)) {
  const list = year(+y);
  for (const [key, date] of Object.entries(exp)) {
    total++;
    const got = find(list, key);
    const hit = got.includes(date);
    if (hit) ok++;
    console.log(`${hit ? '✓' : '✗'} ${y} ${key.padEnd(14)} expected ${date}  computed ${got.join(', ') || '—'}`);
  }
}
for (const y of [2028, 2029, 2030]) {
  const list = year(y);
  const show = ['mahashivratri', 'holi', 'navratri_c', 'rakhi', 'janmashtami', 'ganesh', 'navratri_s', 'dussehra', 'diwali'];
  console.log(`${y}: ` + show.map((k) => `${k} ${find(list, k).map((d) => d.slice(5)).join('/') || '—'}`).join(' · '));
  assert.ok(show.every((k) => find(list, k).length >= 1), `all major festivals found for ${y}`);
}
const v = vratCalendar(Date.UTC(2026, 10, 21), 60, 5.5, 'lahiri').filter((x) => x.key === 'ekadashi').map((x) => `${ist(x.day)} ${x.en}`);
console.log('Ekadashi names:', v.join(' | '));
assert.ok(v.some((x) => /Mokshada|Utpanna|Saphala|Devutthana/.test(x)), 'Ekadashi names resolved');
assert.ok(ok >= total - 1, `published-date agreement ${ok}/${total}`);
console.log(`Festival rules agree with published dates: ${ok}/${total}`);
