/*
 * Origins TCG — per-card EV (expected value) via Monte-Carlo marginal contribution.
 *
 * For each card: build a random legal deck, measure its win-rate vs a FIXED field, then replace that
 * card with a random same-type card and re-measure. The average win-rate DELTA (having the card vs a
 * random replacement) = the card's EV. Ranked → a sim-derived power/tier list.
 *
 * Greedy agent (fast → thousands of matches) for a first-order EV over ALL 163 cards. Caveats baked in:
 * EV is context-free (under-rates COMBO pieces — those need pair-EV), agent-dependent, sample noise.
 *
 * Resumable: accumulates into data/card_ev.json ({sum,count} per code). Writes CARDS.md (tier list).
 * Usage: node cardev.js [budgetSeconds=600] [fieldSize=12] [gamesPerOpp=1]
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');

const BUDGET = (Number(process.argv[2]) || 600) * 1000;
const FIELD = Number(process.argv[3]) || 12;
const GPO = Number(process.argv[4]) || 1;
const START = Date.now();
const left = () => BUDGET - (Date.now() - START);

const POOL = E.loadCards();
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const cardName = (code) => deEnt((byCode.get(code) || {}).name || code);
const STATE = path.join(__dirname, 'data', 'card_ev.json');

let _s = 20260102 >>> 0;
const rng = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const pick = (a) => a[Math.floor(rng() * a.length)];

function randomGenome() { const s = new Set(), n = []; while (n.length < 12) { const c = pick(NORMALS).code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: pick(LEGENDS).code }; }
const toDeck = (g) => { const o = []; for (const c of g.normals) { const k = byCode.get(c); o.push({ ...k }, { ...k }); } o.push({ ...byCode.get(g.legend) }); return o; };

// fixed field (same every run → comparable deltas)
const frng = (() => { let s = 424242 >>> 0; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; })();
const fpick = (a) => a[Math.floor(frng() * a.length)];
function fieldGenome() { const s = new Set(), n = []; while (n.length < 12) { const c = fpick(NORMALS).code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: fpick(LEGENDS).code }; }
const FIELD_DECKS = Array.from({ length: FIELD }, () => toDeck(fieldGenome()));

function winrate(deck) {
  let w = 0, n = 0;
  for (let j = 0; j < FIELD_DECKS.length; j++) for (let k = 0; k < GPO; k++) {
    const s = (j * 131 + k) * 2 + 1;
    if (E.runMatch(deck, FIELD_DECKS[j], s, [E.greedyAgent, E.greedyAgent]).winner === 0) w++; n++;
    if (E.runMatch(FIELD_DECKS[j], deck, s + 1, [E.greedyAgent, E.greedyAgent]).winner === 1) w++; n++;
  }
  return w / n;
}

// load accumulator
let sum = {}, count = {}, iters = 0;
try { const st = JSON.parse(fs.readFileSync(STATE, 'utf8')); sum = st.sum || {}; count = st.count || {}; iters = st.iters || 0; } catch { /* fresh */ }
const add = (code, d) => { sum[code] = (sum[code] || 0) + d; count[code] = (count[code] || 0) + 1; };

console.log(`card EV: field ${FIELD}, ${GPO} game(s)/opp/seat, resuming at ${iters} iters…`);
while (left() > 0) {
  const g = randomGenome();
  const base = winrate(toDeck(g));
  // marginal of each non-legendary slot (replace with a random non-leg not in deck)
  for (let i = 0; i < 12; i++) {
    if (left() <= 0) break;
    const have = new Set(g.normals); let nc; do { nc = pick(NORMALS).code; } while (have.has(nc));
    const g2 = { normals: g.normals.slice(), legend: g.legend }; g2.normals[i] = nc;
    const w2 = winrate(toDeck(g2));
    add(g.normals[i], base - w2);   // card helped by (base - without-it)
    add(nc, w2 - base);             // and the replacement's own (opposite-sign) sample
  }
  // marginal of the legendary
  if (left() > 0) { let nl; do { nl = pick(LEGENDS).code; } while (nl === g.legend); const w2 = winrate(toDeck({ normals: g.normals, legend: nl })); add(g.legend, base - w2); add(nl, w2 - base); }
  iters++;
}
fs.writeFileSync(STATE, JSON.stringify({ sum, count, iters }));

// ── write CARDS.md tier list ──
function ranked(pool) {
  return pool.map((c) => ({ code: c.code, name: cardName(c.code), ev: (count[c.code] ? sum[c.code] / count[c.code] : 0), n: count[c.code] || 0 }))
    .filter((x) => x.n >= 4).sort((a, b) => b.ev - a.ev);
}
function tiers(list) {
  // S/A/B/C/D by quintile of the ranked list
  const out = { S: [], A: [], B: [], C: [], D: [] }, names = ['S', 'A', 'B', 'C', 'D'];
  list.forEach((x, i) => { out[names[Math.min(4, Math.floor(i / Math.ceil(list.length / 5)))]].push(x); });
  return out;
}
const fmt = (x) => `${x.name} (${(x.ev * 100 >= 0 ? '+' : '')}${(x.ev * 100).toFixed(1)}%)`;
let md = `# Origins TCG — card EV (sim-derived tier list)\n\n`;
md += `_${iters} iterations, greedy agent, field ${FIELD}. EV = average win-rate delta of running the card vs a random replacement. Caveats: EV is CONTEXT-FREE so it UNDER-rates combo pieces (Don Quixote etc. — those need pair-EV), it's agent-dependent (greedy favours stats/tempo), and noisy. Directional, not gospel._\n\n`;
for (const [label, pool] of [['Legendaries', LEGENDS], ['Non-legendary cards', NORMALS]]) {
  const t = tiers(ranked(pool));
  md += `## ${label}\n\n`;
  for (const tier of ['S', 'A', 'B', 'C', 'D']) if (t[tier].length) md += `**${tier}** — ${t[tier].map(fmt).join(', ')}\n\n`;
}
fs.writeFileSync(path.join(__dirname, 'CARDS.md'), md);
console.log(`wrote CARDS.md + data/card_ev.json (${iters} iters)`);
const topN = ranked(NORMALS).slice(0, 8), topL = ranked(LEGENDS).slice(0, 3);
console.log('top non-leg:', topN.map(fmt).join(', '));
console.log('top legendary:', topL.map(fmt).join(', '));
