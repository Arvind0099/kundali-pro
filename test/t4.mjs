import { computeKundali, varshphal } from '../src/engine/index.js';
const t = performance.now();
const k = computeKundali({ name: 'Rahul Sharma', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026,10,20) });
console.log('total ms', (performance.now()-t).toFixed(0));
const ist = (ms) => new Date(ms + 5.5*3600000).toISOString().slice(0,10);
const R = k.report;
console.log('SUMMARY:', R.summary.join(' '));
console.log('PERSONALITY', R.personality.score, R.personality.points.map(p=>p.text).join(' | '));
for (const s of R.sections) {
  console.log(`\n== ${s.title} [${s.score} ${s.rating}] ${s.summary}`);
  s.points.forEach(p => console.log('  ', p.tone, '-', p.text));
  if (s.facts) s.facts.forEach(f => console.log('   *', f[0], ':', f[1]));
  if (s.windows) s.windows.forEach(w => console.log('   W', ist(w.s), '→', ist(w.e), w.md+'-'+w.ad, w.strength, 'dt', w.transit.toFixed(2)));
}
console.log('\nPHASES', R.phases.map(p => `${p.lord} ${ist(p.s).slice(0,4)}-${ist(p.e).slice(0,4)} ${p.label}`).join(' | '));
console.log('NUM', JSON.stringify(R.numerology));
const V = k.varshphal;
console.log('\nVARSHPHAL age', V.age, ist(V.start), '→', ist(V.end), V.score, V.label);
console.log(V.summary);
console.log('Lagna', V.pravesh.lagnaName, 'Muntha', V.muntha.signName, 'H'+V.muntha.house, 'YL', V.yearLord.planet, V.yearLord.roles, V.yearLord.strength);
V.areas.forEach(a => { console.log('AREA', a.label, a.score, a.rating, a.verdict); a.points.forEach(p => console.log('    ', p.tone, p.text)); });
console.log('CAUTIONS'); V.cautions.forEach(c => console.log('  !', c));
console.log('OPPS'); V.opportunities.forEach(c => console.log('  +', c));
V.months.forEach(m => console.log('M', m.index, ist(m.s), m.score, m.label, m.dasha.join('/'), '|', m.highlights[0] || '', '|', m.cautions[0] || '', '|', m.events.join('; ')));
console.log('ECL', V.eclipses.map(e => `${e.type} ${e.kind} ${ist(e.at)} ${e.signName} H${e.houseFromMoon}`).join(' | '));
console.log('REM', V.remedies.map(r=>r.planet).join(','));
const t2 = performance.now(); const v2 = varshphal(k, V.age + 1); console.log('next year ms', (performance.now()-t2).toFixed(0), v2.score, v2.label, ist(v2.start));
