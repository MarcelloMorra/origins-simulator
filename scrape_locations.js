#!/usr/bin/env node
/*
 * Origins TCG — location database scraper (Phase 3 data).
 * Source: originsvault.net/locations (slug URLs, SSR). Effect = the <p> right after
 * the "Location" type line. Output: data/locations.json [{slug, name, effect}].
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const BASE = 'https://originsvault.net';
const OUT = path.join(__dirname, 'data', 'locations.json');
const CONCURRENCY = 4;

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      let d = ''; res.setEncoding('utf8'); res.on('data', (c) => (d += c)); res.on('end', () => resolve(d));
    });
    req.on('error', reject); req.setTimeout(20000, () => req.destroy(new Error('timeout')));
  });
}
const decode = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&mdash;/g, '—').trim();

function parseLoc(slug, html) {
  const name = decode((html.match(/<title>(.*?)<\/title>/s) || [])[1] || '').replace(/\s*[—-]\s*Origins.*/, '');
  const ps = [...html.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)].map((m) => decode(m[1].replace(/<[^>]+>/g, '')));
  const i = ps.findIndex((p) => p === 'Location');
  const effect = i >= 0 ? (ps[i + 1] || null) : null;
  return { slug, name, effect };
}

async function pool(items, worker, n) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const idx = i++; out[idx] = await worker(items[idx]); } }));
  return out;
}

(async () => {
  const idx = await get(`${BASE}/locations`);
  const slugs = [...new Set([...idx.matchAll(/\/locations\/([a-z0-9][a-z0-9-]+)/g)].map((m) => m[1]))].filter((s) => !s.startsWith('page-')).sort();
  console.log(`${slugs.length} location trovate`);
  let done = 0, fails = [];
  const locs = (await pool(slugs, async (slug) => {
    for (let a = 0; a < 2; a++) { try { const r = parseLoc(slug, await get(`${BASE}/locations/${slug}`)); if (++done % 30 === 0) console.log(`  ${done}/${slugs.length}…`); return r; } catch (e) { if (a) { fails.push(slug); return null; } } }
  }, CONCURRENCY)).filter(Boolean);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(locs, null, 2));
  console.log(`\n✅ ${locs.length} location → ${OUT}`);
  console.log(`con effetto: ${locs.filter((l) => l.effect).length} · senza: ${locs.filter((l) => !l.effect).length}`);
  if (fails.length) console.log('fallite:', fails.slice(0, 5));
  console.log('\nesempi:');
  for (const l of locs.slice(0, 5)) console.log(`  ${l.name}: ${(l.effect || '(?)').slice(0, 80)}`);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
