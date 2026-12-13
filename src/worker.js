// Kundali Pro — Cloudflare Worker: JSON API + static UI (Workers Static Assets)
import { computeKundali, computeMatch, varshphal, VERSION } from './engine/index.js';
import { reports } from './reports.js';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra } });

function offsetAt(timeZone, utcMs) {
  const dtf = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - utcMs) / 3600000;
}
function resolveTz(input) {
  if (input.tz !== undefined && input.tz !== null && input.tz !== '') return Number(input.tz);
  if (!input.timezone) throw new Error('Provide tz (hours offset) or timezone (IANA name).');
  const [y, m, d] = String(input.date).split('-').map(Number);
  const [hh, mm] = String(input.time || '12:00').split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const o1 = offsetAt(input.timezone, guess);
  return offsetAt(input.timezone, guess - o1 * 3600000);
}
function normalize(src) {
  const input = { ...src };
  for (const key of ['lat', 'lon']) if (input[key] == null || String(input[key]).trim() === '') throw new Error('Latitude and longitude are required.');
  for (const k of ['lat', 'lon']) if (input[k] !== undefined) input[k] = Number(input[k]);
  input.tz = resolveTz(input);
  return input;
}
async function readInput(request, url) {
  if (request.method === 'POST') {
    const ct = request.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('POST body must be application/json');
    const body = await request.json();
    if (typeof body !== 'object' || body === null) throw new Error('Invalid JSON body');
    return body;
  }
  return Object.fromEntries(url.searchParams.entries());
}

async function geo(url, ctx) {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  if (q.length < 2) return json({ results: [] });
  const cache = caches.default;
  const key = new Request('https://geo.cache/kp?q=' + encodeURIComponent(q.toLowerCase()));
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, hit);
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`, { headers: { 'User-Agent': 'kundali-pro-worker' } });
  if (!r.ok) return json({ results: [], error: 'geocoder unavailable' }, 502);
  const j = await r.json();
  const results = (j.results || []).map((x) => ({ name: x.name, admin1: x.admin1 || '', country: x.country || '', lat: x.latitude, lon: x.longitude, timezone: x.timezone, population: x.population || 0 }));
  const res = json({ results }, 200, { 'Cache-Control': 'public, max-age=86400' });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

// English → Hindi translation of report sentences via Workers AI (m2m100), cached at the edge.
// A Jyotish glossary is applied first so technical terms come out right.
const GLOSSARY = [
  ['Mahadasha', 'महादशा'], ['Antardasha', 'अंतर्दशा'], ['Pratyantar', 'प्रत्यंतर'], ['Sade Sati', 'साढ़े साती'], ['Kaal Sarp', 'काल सर्प'], ['Manglik', 'मांगलिक'], ['Mangal dosha', 'मंगल दोष'],
  ['ascendant', 'लग्न'], ['lagna lord', 'लग्नेश'], ['lagna', 'लग्न'], ['Lagna', 'लग्न'], ['nakshatra', 'नक्षत्र'], ['navamsha', 'नवांश'], ['Navamsha', 'नवांश'], ['dasha', 'दशा'], ['dosha', 'दोष'], ['yoga', 'योग'], ['Yoga', 'योग'],
  ['kendra', 'केंद्र'], ['trikona', 'त्रिकोण'], ['dusthana', 'दुःस्थान'], ['Gochar', 'गोचर'], ['transit', 'गोचर'], ['bindus', 'बिंदु'], ['retrograde', 'वक्री'], ['combust', 'अस्त'], ['exalted', 'उच्च'], ['debilitated', 'नीच'],
  ['Jupiter', 'गुरु'], ['Saturn', 'शनि'], ['Mercury', 'बुध'], ['Venus', 'शुक्र'], ['Mars', 'मंगल'], ['Rahu', 'राहु'], ['Ketu', 'केतु'], ['Sun', 'सूर्य'], ['Moon', 'चंद्र'],
  ['Aries', 'मेष'], ['Taurus', 'वृषभ'], ['Gemini', 'मिथुन'], ['Cancer', 'कर्क'], ['Leo', 'सिंह'], ['Virgo', 'कन्या'], ['Libra', 'तुला'], ['Scorpio', 'वृश्चिक'], ['Sagittarius', 'धनु'], ['Capricorn', 'मकर'], ['Aquarius', 'कुंभ'], ['Pisces', 'मीन'],
  ['houses', 'भाव'], ['house', 'भाव'], ['lord', 'स्वामी'],
];
const GL_RE = new RegExp(`\\b(${GLOSSARY.map(([a]) => a.replace(/ /g, '\\s+')).join('|')})\\b`, 'g');
const GL_MAP = Object.fromEntries(GLOSSARY.map(([a, b]) => [a.toLowerCase(), b]));
const preGloss = (s) => s.replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1वें').replace(GL_RE, (m) => GL_MAP[m.toLowerCase().replace(/\s+/g, ' ')] || m);
async function sha1(s) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function translate(request, env, ctx, url) {
  if (request.method !== 'POST') return json({ error: 'POST { texts: [...] }' }, 405);
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== url.host) return json({ error: 'Translation is only available to the Kundali Pro site' }, 403);
  if (!env.AI) return json({ error: 'Translation backend not configured' }, 501);
  const body = await request.json().catch(() => null);
  const texts = Array.isArray(body?.texts) ? body.texts.slice(0, 50).map((t) => String(t).slice(0, 700)) : null;
  if (!texts) return json({ error: 'texts[] required' }, 400);
  const cache = caches.default;
  const keyOf = async (s) => new Request('https://tr.cache/en-hi-v4/' + (await sha1(s)));
  const store = (k, v) => ctx.waitUntil(cache.put(k, new Response(v, { headers: { 'Cache-Control': 'public, max-age=2592000', 'Content-Type': 'text/plain; charset=utf-8' } })));
  const out = new Array(texts.length).fill(null);
  const keys = await Promise.all(texts.map(keyOf));
  const miss = [];
  await Promise.all(texts.map(async (s, j) => { const hit = await cache.match(keys[j]); if (hit) out[j] = await hit.text(); else miss.push(j); }));
  // 1) batch translation with an instruction-tuned multilingual model
  const GL = GLOSSARY.filter(([a]) => /^[A-Z]/.test(a) || ['lagna', 'nakshatra', 'dasha', 'dosha', 'yoga', 'house', 'lord'].includes(a)).map(([a, b]) => `${a}=${b}`).join(', ');
  const chunks = [];
  for (let c = 0; c < miss.length; c += 8) chunks.push(miss.slice(c, c + 8));
  await Promise.all(chunks.map(async (idx) => {
    try {
      const r = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: `You translate Vedic astrology (Jyotish) report lines from English to natural, simple Hindi in Devanagari. Keep numbers, dates and symbols. Use these terms: ${GL}; "11th house" = "11वाँ भाव", "from Moon" = "चंद्र से". Reply with ONLY a JSON array of strings, one per input line, same order, no extra text.` },
          { role: 'user', content: JSON.stringify(idx.map((j) => texts[j])) },
        ],
        max_tokens: 2500, temperature: 0.1,
      });
      let arr = r?.response;
      if (!Array.isArray(arr)) {
        const txt = (typeof arr === 'string' ? arr : JSON.stringify(arr ?? '')).trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
        if (!txt.includes('[')) console.log('llm raw:', txt.slice(0, 300));
        arr = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
      }
      if (Array.isArray(arr) && arr.length === idx.length) idx.forEach((j, n) => { if (typeof arr[n] === 'string' && /[ऀ-ॿ]/.test(arr[n])) { out[j] = arr[n]; store(keys[j], arr[n]); } });
    } catch (e) { console.log('llm translate failed:', e && e.message); }
  }));
  // 2) per-sentence fallback with m2m100 + glossary
  const rest = miss.filter((j) => !out[j]);
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < rest.length) {
      const j = rest[i++];
      try {
        const r = await env.AI.run('@cf/meta/m2m100-1.2b', { text: preGloss(texts[j]), source_lang: 'english', target_lang: 'hindi' });
        const v = r?.translated_text || r?.result?.translated_text;
        if (v) { out[j] = v; store(keys[j], v); }
      } catch { /* leave null */ }
    }
  }));
  return json({ texts: out });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/api/reports' || path.startsWith('/reports/')) return reports(request, env);
    if (request.method === 'OPTIONS' && path.startsWith('/api/')) return new Response(null, { headers: CORS });
    try {
      if (path === '/api/health') return json({ ok: true, service: 'kundali-pro', version: VERSION, time: new Date().toISOString() });
      if (path === '/api/geo') return await geo(url, ctx);
      if (path === '/api/translate') return await translate(request, env, ctx, url);
      if (path === '/api/kundali') {
        const raw = await readInput(request, url);
        const input = normalize(raw);
        const sections = (raw.sections || '').toString().split(',').map((s) => s.trim()).filter(Boolean);
        const extras = !sections.length || sections.includes('report') || sections.includes('varshphal');
        const k = computeKundali(input, { extras });
        if (extras && raw.age !== undefined && raw.age !== '' && Number.isFinite(+raw.age)) k.varshphal = varshphal(k, Math.max(0, Math.min(110, Math.floor(+raw.age))));
        let out = k;
        if (sections.length) out = Object.fromEntries(['version', 'input', 'meta', ...sections].filter((s) => s in k).map((s) => [s, k[s]]));
        return json(out);
      }
      if (path === '/api/match') {
        if (request.method !== 'POST') return json({ error: 'Use POST with { boy: {...}, girl: {...} }' }, 405);
        const body = await readInput(request, url);
        if (!body.boy || !body.girl) throw new Error('Body must contain boy and girl objects');
        const m = computeMatch(normalize(body.boy), normalize(body.girl));
        return json(m);
      }
      if (path.startsWith('/api/')) return json({ error: 'Not found', endpoints: ['/api/kundali', '/api/match', '/api/geo', '/api/health'] }, 404);
    } catch (e) {
      return json({ error: e.message || String(e) }, 400);
    }
    return env.ASSETS.fetch(request);
  },
};
