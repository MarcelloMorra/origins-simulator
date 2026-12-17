#!/usr/bin/env node
/*
 * Origins TCG — card database scraper.
 *
 * Source: originsvault.net (Next.js SSR). There is NO public card API, but each
 * card page (/cards/C#####_XX) renders the stats into the HTML. Reliable anchors:
 *   - main stats: <span title="7 mana">, <span title="3 power">, <span title="3 health">
 *     (the NUMBER is inside the title — this distinguishes them from ability-text
 *      inline stats which use title="power"/title="health" with NO number)
 *   - rarity: the mana icon filename CardIcon_Mana_<Rarity>.webp
 *   - name: <title>NAME — Origins Vault</title>
 *   - ability text: the <p> description block (natural language — hand-coded later)
 *
 * Output: data/cards.json  (array of {code, name, mana, power, health, rarity,
 *   keywords, ability, set, isToken})
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const BASE = 'https://originsvault.net';
const OUT = path.join(__dirname, 'data', 'cards.json');
const CONCURRENCY = 4;
const KEYWORDS = ['On Reveal', 'On Death', 'First Strike', 'Double Attack', 'Deathtouch',
  'Trample', 'Snipe', 'Last Word', 'Ongoing', 'Charge', 'Shield', 'Stealth'];

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume(); return get(new URL(res.headers.location, url).href).then(resolve, reject);
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode} ${url}`)); }
      let d = ''; res.setEncoding('utf8');
      res.on('data', (c) => (d += c)); res.on('end', () => resolve(d));
    });
    req.on('error', reject);
    req.setTimeout(20000, () => req.destroy(new Error('timeout')));
  });
}

const decode = (s) => String(s || '')
  .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&mdash;/g, '—').trim();

function first(re, h) { const m = h.match(re); return m ? m[1] : null; }

const RARITY = 'Legendary|Epic|Rare|Uncommon|Common';
const cleanP = (raw) => decode(raw
  .replace(/<span title="power">[^<]*<\/span>/g, '⚔')
  .replace(/<span title="health">[^<]*<\/span>/g, '♥')
  .replace(/<[^>]+>/g, ''));

function parseCard(code, html) {
  const name = decode((first(/<title>(.*?)<\/title>/s, html) || '').replace(/\s*—\s*Origins Vault.*/, ''));
  const mana = first(/title="(\d+)\s*mana"/, html);
  const power = first(/title="(\d+)\s*power"/, html);
  const health = first(/title="(\d+)\s*health"/, html);

  // The card page renders, in order: [type line] [ability] [meta line] where the
  // meta line is "<Rarity> · <Type> · <Alignment> · #<number>". Anchor on it.
  const ps = [...html.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)].map((m) => cleanP(m[1]));
  // meta line: "<Rarity> · <Type> [· <Alignment>] · #<number>" — alignment is optional.
  const metaRe = new RegExp(`^(${RARITY})\\s*·\\s*([^·]+?)\\s*·\\s*(?:([^·]+?)\\s*·\\s*)?#(\\d+)`);
  const isJunk = (p) => /^(Referral code|[A-Z0-9]{5,8}$|Enter it in|Loading prices|Graded copies|\d+ gradable|Alpha Edition|Full POP|The first print)/.test(p);
  const isTypeish = (p) => /^[A-Z][a-z]+(\s*·\s*[A-Z][a-z]+)?$/.test(p); // "Minion", "Minion · Good"
  let rarity = null, type = null, alignment = null, number = null, ability = null;
  const mi = ps.findIndex((p) => metaRe.test(p));
  if (mi >= 0) {
    const m = ps[mi].match(metaRe);
    rarity = m[1]; type = m[2].trim(); alignment = m[3] ? m[3].trim() : null; number = Number(m[4]);
    const prev = ps[mi - 1] || '';
    // the <p> before the meta line is the ability — unless it's the bare type line
    // or site chrome, which means the card has no ability text.
    if (prev && !isJunk(prev) && !isTypeish(prev)) ability = prev;
  }
  const keywords = KEYWORDS.filter((k) => ability && ability.includes(k));
  return {
    code, name,
    mana: mana === null ? null : Number(mana),
    power: power === null ? null : Number(power),
    health: health === null ? null : Number(health),
    rarity, type, alignment, number,
    keywords,
    ability,
    set: (code.split('_')[1] || null),
    isToken: mana === null,
  };
}

async function pool(items, worker, n) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const idx = i++; out[idx] = await worker(items[idx], idx); }
  }));
  return out;
}

(async () => {
  const limit = process.argv.includes('--sample') ? 4 : Infinity;
  process.stdout.write('fetching card index… ');
  const idx = await get(`${BASE}/cards`);
  const codes = [...new Set([...idx.matchAll(/\/cards\/(C\d{5}_[A-Z]{2})/g)].map((m) => m[1]))].sort();
  console.log(`${codes.length} codici`);
  const todo = codes.slice(0, limit);
  let done = 0, fails = [];
  const cards = (await pool(todo, async (code) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const card = parseCard(code, await get(`${BASE}/cards/${code}`));
        if (++done % 25 === 0) console.log(`  ${done}/${todo.length}…`);
        return card;
      } catch (e) { if (attempt) { fails.push([code, e.message]); return null; } }
    }
  }, CONCURRENCY)).filter(Boolean);

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(cards, null, 2));
  console.log(`\n✅ ${cards.length} carte → ${OUT}`);
  if (fails.length) console.log(`⚠️ ${fails.length} fallite:`, fails.slice(0, 5));
  // quick stats + samples
  const withStats = cards.filter((c) => c.mana !== null).length;
  const tokens = cards.filter((c) => c.isToken).length;
  console.log(`stat complete: ${withStats} · token/senza-mana: ${tokens}`);
  console.log('\nesempi:');
  for (const c of cards.filter((c) => c.mana !== null).slice(0, 3)) {
    console.log(`  ${c.name} [${c.rarity}] ${c.mana}💧 ${c.power}⚔ ${c.health}♥  kw:[${c.keywords.join(', ')}]`);
    console.log(`     "${(c.ability || '').slice(0, 90)}"`);
  }
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
