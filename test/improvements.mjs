import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { computeKundali, parseInput, birthTimeSensitivity } from '../src/engine/index.js';
import { explorer, houseDetail, sensitivity } from '../public/js/explorer.js';
const input={name:'<script>alert(1)</script>',date:'1990-08-15',time:'10:30',lat:28.6139,lon:77.209,tz:5.5};
for(const invalid of [{date:'2025-02-29'},{date:'2024-04-31'},{time:'24:00'},{time:'12:60'},{time:'12:00:99'},{lon:181},{lat:''},{tz:15},{ayanamsa:'invalid'},{node:'invalid'}]) assert.throws(()=>parseInput({...input,...invalid}));
assert.equal(parseInput({...input,date:'2024-02-29',lat:0,lon:0,tz:0}).d,29);
const k=computeKundali(input,{now:Date.UTC(2026,10,21),extras:false});
const rows=birthTimeSensitivity(input,15);
assert.equal(rows.length,3); assert.equal(rows[1].sign,k.lagna.sign); assert.equal(rows[1].navamsa,k.lagna.navamsa);
assert.equal(rows[2].utc-rows[0].utc,30*60000);
assert.throws(()=>birthTimeSensitivity(input,999));
for (const invalid of [{lat:''},{lon:null},{date:'2025-02-29'},{time:'25:00'}]) {
 const response=await worker.fetch(new Request('https://test.local/api/kundali',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...input,...invalid})}),{},{});
 assert.equal(response.status,400);
 assert.ok((await response.json()).error);
}
for(const lang of ['en','hi']) {
 const html=explorer(k,lang); assert.ok(!html.includes('undefined')); assert.ok(!html.includes('NaN')); assert.ok(html.includes('houseDetail'));
 for(let h=1;h<=12;h++) assert.ok(!houseDetail(k,h,lang).includes('undefined'));
 for(const n of [5,15,30,60]) assert.ok(!sensitivity(k,n,lang).includes('NaN'));
}
console.log('PASS: invalid input, leap date, zero coordinates, birth-time samples, English/Hindi explorer, all 12 houses.');
