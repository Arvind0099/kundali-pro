import { computeKundali } from '../src/engine/index.js';
const cases = [
  { name:'pre-sunrise', date:'2000-01-01', time:'04:15', tz:5.5, lat:25.3176, lon:82.9739 },
  { name:'NY', date:'1975-07-04', time:'23:59:30', tz:-4, lat:40.7128, lon:-74.006, node:'true' },
  { name:'Sydney', date:'2010-12-31', time:'00:01', tz:11, lat:-33.8688, lon:151.2093, ayanamsa:'kp' },
  { name:'London', date:'1901-03-15', time:'12:00', tz:0, lat:51.5074, lon:-0.1278, ayanamsa:'raman' },
  { name:'Kolkata-war', date:'1943-05-05', time:'06:00', tz:6.5, lat:22.5726, lon:88.3639 },
  { name:'Amavasya', date:'2025-10-21', time:'12:00', tz:5.5, lat:28.6139, lon:77.209 },
  { name:'Purnima', date:'2025-11-05', time:'20:00', tz:5.5, lat:28.6139, lon:77.209 },
];
for (const c of cases) {
  try {
    const t = performance.now();
    const k = computeKundali(c, { now: Date.UTC(2026,10,20) });
    const p = k.panchang;
    console.log(c.name.padEnd(12), (performance.now()-t).toFixed(0)+'ms', 'Lagna', k.lagna.signName, k.lagna.deg.toFixed(2), '| Moon', k.planets.Mo.signName, k.planets.Mo.nakName, '|', p.tithi.paksha, p.tithi.name, '| vara', p.vara.en, '(civil '+p.vara.civil+')', '| masa', p.masa && p.masa.amanta, '| VS', p.vikramSamvat, '| KS', k.doshas.kaalsarp.level, '| yogas', k.yogas.length, '| SB Su', k.shadbala.Su.rupas.toFixed(2));
  } catch (e) { console.log(c.name, 'ERROR', e.stack); }
}
