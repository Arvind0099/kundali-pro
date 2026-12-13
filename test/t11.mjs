import { computeKundali } from '../src/engine/index.js';
const k = computeKundali({ name: 'T', gender: 'male', date: '1990-08-15', time: '10:30', tz: 5.5, lat: 28.6139, lon: 77.209 }, { now: Date.UTC(2026, 10, 20), extras: false });
console.log(JSON.stringify(k.lifeAreas[0]));
console.log(JSON.stringify(k.avakhada));
console.log(JSON.stringify(k.houses[0]));
console.log(JSON.stringify(k.planets.Su.dignity));
