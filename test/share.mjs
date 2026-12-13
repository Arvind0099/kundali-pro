// Sharing round-trip: hosted-font report -> gzip pack -> (mock N4 Paste) -> viewer unpack.
import assert from 'node:assert/strict';
import { computeKundali } from '../src/engine/index.js';
import { buildReport, FONT_PATH } from '../public/js/report.js';
import { reports, packReport, unpackReport, MAX_PASTE_CHARS } from '../src/reports.js';
const fontUrl = 'https://kundali.test' + FONT_PATH;
const charts = [
  { name: 'Demo Reader', date: '1990-08-15', time: '10:30', lat: 28.6139, lon: 77.209, tz: 5.5, place: 'New Delhi' },
  { name: 'A very long demonstration name for layout and size testing purposes', date: '1947-01-10', time: '04:05', lat: 13.0827, lon: 80.2707, tz: 5.5, place: 'Chennai, Tamil Nadu, India' },
  { name: 'Future Child', date: '2031-03-02', time: '23:50', lat: 19.076, lon: 72.8777, tz: 5.5, place: 'Mumbai' },
];
let store = null;
const paste = async (url, init) => {
  assert.equal(init.redirect, 'manual');
  if (init.method === 'POST') { const b = JSON.parse(init.body); assert.ok(b.content.startsWith('KPZ1:')); assert.ok(b.content.length <= MAX_PASTE_CHARS); store = b.content; return Response.json({ id: 'Zx98_-ab', url: 'https://pastebin.arvind.eu.org/Zx98_-ab', expiresAt: null }, { status: 201 }); }
  return Response.json({ id: 'Zx98_-ab', content: store });
};
for (const input of charts) {
  const k = computeKundali(input, { now: Date.UTC(2026, 10, 21) });
  for (const lang of ['en', 'hi']) for (const style of ['north', 'south']) {
    const html = buildReport(k, { lang, style, fontUrl, includeBirth: false });
    assert.ok(!html.includes('data:font/ttf'), 'shared report must not embed the font');
    assert.ok(html.includes(`font-src data: https://kundali.test;`), 'meta CSP must allow the hosted font origin');
    const packed = await packReport(html);
    assert.ok(packed.length < MAX_PASTE_CHARS, `packed ${lang}/${style} too large: ${packed.length}`);
    assert.equal(await unpackReport(packed), html);
    const res = await reports(new Request('https://kundali.test/api/reports', { method: 'POST', headers: { Origin: 'https://kundali.test', 'Content-Type': 'application/json' }, body: JSON.stringify({ content: html, expiresIn: '1h', consent: true }) }), {}, paste);
    assert.equal(res.status, 201, await res.clone().text());
    const view = await reports(new Request('https://kundali.test/reports/Zx98_-ab'), {}, paste);
    assert.equal(view.status, 200);
    assert.equal(await view.text(), html);
    assert.match(view.headers.get('content-security-policy'), /font-src data: https:\/\/kundali\.test;/);
    console.log(`${input.name.slice(0, 12)} ${lang}/${style}: html ${html.length} chars -> stored ${packed.length}`);
  }
}
assert.throws(() => buildReport(computeKundali(charts[0]), { fontUrl: 'https://evil.test/x.ttf' }));
// a gzip bomb in a paste must not be expanded beyond the bound
const bomb = await packReport('<!doctype html>' + 'a'.repeat(2_000_000));
await assert.rejects(() => unpackReport(bomb));
store = bomb;
assert.equal((await reports(new Request('https://kundali.test/reports/Zx98_-ab'), {}, paste)).status, 404);
console.log('Share round-trip assertions passed.');
