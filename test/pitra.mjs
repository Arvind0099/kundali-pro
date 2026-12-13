import assert from 'node:assert/strict';
import { computeKundali, pitruCalendar, vratCalendar, rashifal } from '../src/engine/index.js';
import { buildReport, REPORT_SECTIONS } from '../public/js/report.js';
const ist = (ms) => new Date(ms + 5.5 * 3600000).toISOString().slice(0, 10);
// Published Pitru Paksha (Purnima Shraddha .. Sarva Pitru Amavasya), New Delhi
const known = { 2025: ['2025-09-07', '2025-09-21'], 2026: ['2026-09-26', '2026-10-10'], 2027: ['2027-09-15', '2027-09-29'] };
for (const [y, [s, e]] of Object.entries(known)) {
  const c = pitruCalendar(Date.UTC(+y, 0, 10), 5.5, 'lahiri').pitruPaksha;
  console.log(y, ist(c.start), '->', ist(c.end), `(${c.days} days)`);
  assert.equal(ist(c.end), e, `Sarva Pitru Amavasya ${y}`);
  assert.equal(ist(c.start), s, `Pitru Paksha start ${y}`);
}
const k = computeKundali({ name: 'T', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026, 10, 21) });
const p = k.pitra;
console.log('pitra', p.level, p.score, p.factors.map((f) => f.en), p.mitigations.map((m) => m.en), p.related.map((r) => r.en));
console.log('windows', p.windows.map((w) => `${w.md}-${w.ad} ${ist(w.s)}`));
console.log('amavasya', p.calendar.amavasya.slice(0, 4).map((a) => `${ist(a.day)} ${a.weekday} ${a.special}`));
assert.ok(['None', 'Mild', 'Moderate', 'Strong'].includes(p.level));
const v = vratCalendar(Date.UTC(2026, 10, 21), 45, 5.5, 'lahiri');
console.log('vrat', v.map((x) => `${ist(x.day)} ${x.en}`).join(' | '));
assert.ok(v.some((x) => x.key === 'ekadashi') && v.some((x) => x.key === 'purnima') && v.some((x) => x.key === 'sankranti'));
const r = rashifal(Date.UTC(2026, 10, 21, 6), 'lahiri');
assert.equal(r.length, 12);
console.log('rashifal', r.slice(0, 3).map((x) => `${x.en}: day ${x.day}/5 moonH ${x.moonHouse} satH ${x.saturnHouse}`));
const pages = (h) => (h.match(/class="sheet /g) || []).length;
const full = buildReport(k, { lang: 'hi' }), only = buildReport(k, { lang: 'en', sections: ['pitra'] }), all = buildReport(k, { lang: 'en', sections: REPORT_SECTIONS.map((r) => r[0]) });
assert.ok(only.includes('Pitra Dosh') && pages(only) === 3, 'pitra-only report = cover + pitra + method');
assert.ok(pages(all) > pages(only) + 10, 'all sections produce the full report');
assert.ok(full.includes('पितृ दोष'), 'Hindi report includes Pitra page');
assert.throws(() => buildReport(k, { sections: ['nope'] }));
console.log('report pages: pitra-only', pages(only), 'all', pages(all));
console.log('Pitra/calendar assertions passed.');
