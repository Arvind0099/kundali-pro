import { grahaPositions, lagnaMc, solarDay, ayanamsa, sunHourAngle } from '../src/engine/astro.js';
const fmt = (l) => { const s=Math.floor(l/30), d=l%30; return ['Ar','Ta','Ge','Cn','Le','Vi','Li','Sc','Sg','Cp','Aq','Pi'][s]+' '+Math.floor(d)+'°'+Math.floor((d%1)*60)+"'"; };
const d = new Date(Date.UTC(2000,0,1,12,0,0));
console.log('ayan J2000', ayanamsa(2451545));
const g = grahaPositions(d);
for (const [k,v] of Object.entries(g.planets)) console.log(k, fmt(v.lon), v.speed.toFixed(3));
// Delhi sunrise check
const lat=28.6139, lon=77.209;
const now = new Date(Date.UTC(2026,10,20,6,30)); // noon IST
const sd = solarDay(now, lat, lon);
console.log('sunrise', sd.sunrise.toISOString(), 'sunset', sd.sunset.toISOString());
const L = lagnaMc(sd.sunrise, lat, lon);
const S = grahaPositions(sd.sunrise).planets.Su.lon;
console.log('lagna at sunrise', fmt(L.asc), 'sun', fmt(S), 'mc', fmt(L.mc));
console.log('HA at noon', sunHourAngle(now, lon));
