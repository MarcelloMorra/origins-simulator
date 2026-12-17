/*
 * Origins TCG — synergy analyzer: 2-card INTERACTION effect (true synergy, not just "two good cards").
 *
 * For a pair (A,B): interaction = WR(deck with both) − WR(A only) − WR(B only) + WR(neither).
 * Positive = they're worth more together than apart (a combo); negative = anti-synergy.
 *
 * Combo pieces have LOW solo EV, so we can't pre-filter by EV. Instead we focus the pair search on an
 * "interesting" candidate pool (taught-synergy cards + cards from the grind's strong decks + EV extremes
 * + random fill) — that's where synergies live and it keeps the pair space small enough to sample well.
 *
 * Resumable: accumulates data/pair_ev.json. Writes SYNERGIES.md (top combos + anti-synergies).
 * Usage: node pairev.js [budgetSeconds=600] [poolSize=48] [fieldSize=10]
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');

const BUDGET = (Number(process.argv[2]) || 600) * 1000;
const POOLN = Number(process.argv[3]) || 48;
const FIELD = Number(process.argv[4]) || 10;
const START = Date.now();
const left = () => BUDGET - (Date.now() - START);

const POOL = E.loadCards();
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));
const cardName = (code) => deEnt((byCode.get(code) || {}).name || code);
const STATE = path.join(__dirname, 'data', 'pair_ev.json');

let _s = 20260103 >>> 0;
const rng = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const pick = (a) => a[Math.floor(rng() * a.length)];

// ── candidate pool: non-legendary cards worth probing for synergy ──
const NSET = new Set(NORMALS.map((c) => c.code));
const poolCodes = new Set();
const addCode = (c) => { if (c && NSET.has(c)) poolCodes.add(c); };
try { for (const s of require('./data/synergies.json')) for (const n of (s.cards || []).concat(s.spellOnto || [])) { if (n[0] !== '#') { const c = byName.get(norm(n)); if (c) addCode(c.code); } } } catch {}
try { for (const d of require('./data/discovered_decks.json')) for (const n of d.cards) { const c = byName.get(norm(n)); if (c) addCode(c.code); } } catch {}
try { const ev = require('./data/card_ev.json'); const ranked = Object.keys(ev.count || {}).filter((c) => NSET.has(c) && ev.count[c] >= 4).sort((a, b) => (ev.sum[b] / ev.count[b]) - (ev.sum[a] / ev.count[a])); ranked.slice(0, 20).forEach(addCode); ranked.slice(-10).forEach(addCode); } catch {}
while (poolCodes.size < POOLN) addCode(pick(NORMALS).code);
const CANDS = [...poolCodes].slice(0, POOLN);

const deckWithPair = (a, b) => { const s = new Set([a, b]), n = [a, b]; while (n.length < 12) { const c = pick(NORMALS).code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: pick(LEGENDS).code }; };
const toDeck = (g) => { const o = []; for (const c of g.normals) { const k = byCode.get(c); o.push({ ...k }, { ...k }); } o.push({ ...byCode.get(g.legend) }); return o; };
const rep = (g, i) => { const s = new Set(g.normals); let c; do { c = pick(NORMALS).code; } while (s.has(c)); const n = g.normals.slice(); n[i] = c; return { normals: n, legend: g.legend }; };

const frng = (() => { let s = 525252 >>> 0; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; })();
function fieldGenome() { const s = new Set(), n = []; while (n.length < 12) { const c = NORMALS[Math.floor(frng() * NORMALS.length)].code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: LEGENDS[Math.floor(frng() * LEGENDS.length)].code }; }
const FIELD_DECKS = Array.from({ length: FIELD }, () => toDeck(fieldGenome()));
function winrate(deck) { let w = 0, n = 0; for (let j = 0; j < FIELD_DECKS.length; j++) { const s = j * 263 + 1; if (E.runMatch(deck, FIELD_DECKS[j], s, [E.greedyAgent, E.greedyAgent]).winner === 0) w++; n++; if (E.runMatch(FIELD_DECKS[j], deck, s + 1, [E.greedyAgent, E.greedyAgent]).winner === 1) w++; n++; } return w / n; }

let inter = {}, count = {};
try { const st = JSON.parse(fs.readFileSync(STATE, 'utf8')); inter = st.inter || {}; count = st.count || {}; } catch {}
const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

console.log(`synergy analyzer: pool ${CANDS.length} cards, field ${FIELD}…`);
let samples = 0;
while (left() > 0) {
  const a = pick(CANDS); let b; do { b = pick(CANDS); } while (b === a);
  const g11 = deckWithPair(a, b);                 // both
  const w11 = winrate(toDeck(g11));
  const w10 = winrate(toDeck(rep(g11, 1)));        // A only (B replaced)
  if (left() <= 0) break;
  const w01 = winrate(toDeck(rep(g11, 0)));        // B only (A replaced)
  const g00 = rep(rep(g11, 0), 1); const w00 = winrate(toDeck(g00)); // neither
  const k = key(a, b);
  inter[k] = (inter[k] || 0) + (w11 - w10 - w01 + w00);
  count[k] = (count[k] || 0) + 1;
  samples++;
}
fs.writeFileSync(STATE, JSON.stringify({ inter, count }));

const MINSAMP = 6; // below this the interaction is just noise; the accumulator (cloud runs) builds n up over time
const ranked = Object.keys(count).filter((k) => count[k] >= MINSAMP).map((k) => { const [a, b] = k.split('|'); return { a, b, v: inter[k] / count[k], n: count[k] }; }).sort((x, y) => y.v - x.v);
const fmt = (p) => `${cardName(p.a)} + ${cardName(p.b)}  (${p.v >= 0 ? '+' : ''}${(p.v * 100).toFixed(1)}%, n=${p.n})`;
let md = `# Origins TCG — synergy analyzer (2-card interaction)\n\n`;
md += `_Interaction = WR(both) − WR(A only) − WR(B only) + WR(neither), greedy agent, ${Object.values(count).reduce((a, b) => a + b, 0)} pair-samples over a ${CANDS.length}-card pool. Positive = a real COMBO (worth more together). Caveats: greedy-piloted (combos needing clever play are under-seen → MCTS later), noisy, only pairs within the candidate pool are tested._\n\n`;
md += `## Top combos (positive interaction)\n\n`;
for (const p of ranked.slice(0, 20)) md += `- ${fmt(p)}\n`;
md += `\n## Strongest anti-synergies (negative interaction)\n\n`;
for (const p of ranked.slice(-10).reverse()) md += `- ${fmt(p)}\n`;
fs.writeFileSync(path.join(__dirname, 'SYNERGIES.md'), md);
console.log(`wrote SYNERGIES.md + data/pair_ev.json (${samples} new samples)`);
console.log('top combos:', ranked.slice(0, 5).map(fmt).join(' | '));
