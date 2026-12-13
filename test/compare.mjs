// Two different people must get different, chart-specific output (not canned text).
import assert from 'node:assert/strict';
import { computeKundali } from '../src/engine/index.js';
import { EXPLAIN } from '../public/js/explain.js';
import { buildReport } from '../public/js/report.js';

const now = Date.UTC(2026, 10, 21);
const A = computeKundali({ name: 'Person A', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209, place: 'New Delhi' }, { now });
const B = computeKundali({ name: 'Person B', gender: 'female', date: '1996-02-03', time: '22:45', tz: 5.5, lat: 19.076, lon: 72.8777, place: 'Mumbai' }, { now });
const SG = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const pick = (k) => ({
  'Lagna': SG[k.lagna.sign], 'Moon sign (Rashi)': SG[k.planets.Mo.sign], 'Nakshatra': `${k.planets.Mo.nakName} ${k.planets.Mo.pada}`,
  'Sun sign': SG[k.planets.Su.sign], 'Running dasha': k.dasha.current.vimshottari.slice(0, 2).map((d) => d.lord).join('-'),
  'Manglik': k.doshas.mangal.present ? (k.doshas.mangal.cancellations.length ? 'yes (reduced)' : 'yes') : 'no',
  'Kaal Sarp': k.doshas.kaalsarp.present ? 'yes' : 'no', 'Pitra Dosh': `${k.pitra.level} (${k.pitra.score})`,
  'Sade Sati now': k.doshas.sadesati.current ? k.doshas.sadesati.current.phase : 'no',
  'Yogas found': k.yogas.length, 'Strongest planet (Shadbala)': ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'].sort((a, b) => k.shadbala[b].ratio - k.shadbala[a].ratio)[0],
  'Gana / Nadi': `${k.avakhada.gana} / ${k.avakhada.nadi}`, 'Name letters': k.avakhada.allSyllables.join(','),
  'Career score': k.lifeAreas.find((x) => x.label === 'Career').score, 'Marriage score': k.lifeAreas.find((x) => x.label === 'Marriage').score,
  'This year (Varshphal) Muntha': k.varshphal?.muntha ? SG[k.varshphal.muntha.sign] : '—',
  'Rashifal today (own sign)': `${k.rashifal[k.planets.Mo.sign].day}/5`,
});
const a = pick(A), b = pick(B);
let diff = 0;
console.log('Field'.padEnd(30), 'Person A'.padEnd(28), 'Person B');
for (const key of Object.keys(a)) { const d = String(a[key]) !== String(b[key]); if (d) diff++; console.log((d ? '≠ ' : '= ') + key.padEnd(28), String(a[key]).padEnd(28), String(b[key])); }

// personalised explanation lines
let pers = 0, persDiff = 0;
for (const [key, ex] of Object.entries(EXPLAIN)) if (ex.you) { pers++; if (ex.you(A, 'en').join('|') !== ex.you(B, 'en').join('|')) persDiff++; }
// life report and predictions text
const textA = JSON.stringify([A.report, A.predictions]), textB = JSON.stringify([B.report, B.predictions]);
const sentences = (t) => new Set(t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 30));
const sa = sentences(textA), sb = sentences(textB);
const shared = [...sa].filter((s) => sb.has(s)).length;
// exported report
const ra = buildReport(A, { lang: 'en' }), rb = buildReport(B, { lang: 'en' });
const strip = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const wa = new Set(strip(ra).split(/(?<=[.!?])\s+/)), wb = new Set(strip(rb).split(/(?<=[.!?])\s+/));
const repShared = [...wa].filter((s) => wb.has(s)).length;

console.log(`\nKey chart facts that differ: ${diff}/${Object.keys(a).length}`);
console.log(`Personalised "In your chart" explainers that differ: ${persDiff}/${pers}`);
console.log(`Life report + predictions: ${sa.size} vs ${sb.size} sentences, only ${shared} identical (${Math.round(100 * shared / Math.min(sa.size, sb.size))}% — mostly fixed headings/method notes)`);
console.log(`Exported report: ${wa.size} vs ${wb.size} sentences, ${repShared} identical (${Math.round(100 * repShared / Math.min(wa.size, wb.size))}%)`);
assert.ok(diff >= Object.keys(a).length * 0.6, 'charts should differ in most key facts');
assert.ok(persDiff >= pers * 0.8, 'personalised explainers should differ');
assert.ok(shared / Math.min(sa.size, sb.size) < 0.35, 'life report text must be mostly chart-specific');
console.log('Comparison assertions passed.');
