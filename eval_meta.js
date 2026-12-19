/*
 * Origins TCG — meta eval harness. Each meta deck's win-rate vs the rest of the meta field, under MCTS (both
 * seats, fixed seeds → before/after comparable). Groups by legendary to compare against the REAL tournament
 * (Christmas Clash 2026: Legion 54.3% / Pigs 53.1% / Van Helsing 52.2% — a TIGHT top-3). Used to test whether a
 * boardValue tweak closes the sim's control gap. Usage: node eval_meta.js [rollouts=4] [games=4]
 */
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const META = require('./data/meta_decks.json');
const ROLL = Number(process.argv[2]) || 4;
const GAMES = Number(process.argv[3]) || 4;
const POOL = E.loadCards();
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));
const toDeck = (d) => { const o = []; for (const n of d.cards) { const k = byName.get(norm(n)); if (k) o.push({ ...k }, { ...k }); } const L = byName.get(norm(d.legend)); if (L) o.push({ ...L }); return o; };
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });
const decks = META.map((d) => ({ name: deEnt(d.name), legend: deEnt(d.legend), deck: toDeck(d) }));
function winrate(me, field, salt) { let w = 0, n = 0; for (let j = 0; j < field.length; j++) for (let k = 0; k < GAMES; k++) { const s = (salt + j * 97 + k) * 2 + 1; if (E.runMatch(me, field[j], s, [mcts, mcts]).winner === 0) w++; n++; if (E.runMatch(field[j], me, s + 1, [mcts, mcts]).winner === 1) w++; n++; } return w / n; }
const built = decks.map((d) => d.deck);
decks.forEach((d, i) => { d.wr = winrate(d.deck, built.filter((_, j) => j !== i), i * 131 + 7); });
decks.sort((a, b) => b.wr - a.wr);
const pct = (x) => (100 * x).toFixed(1) + '%';
console.log(`\n=== per-deck (vs meta field, MCTS r${ROLL}, ${GAMES} games/seat) ===`);
for (const d of decks) console.log(`  ${pct(d.wr).padStart(6)}  ${d.name}  [${d.legend}]`);
console.log(`\n=== per-LEGENDARY average (compare to real: Legion 54.3% / Pigs 53.1% / Van Helsing 52.2%) ===`);
const byLeg = {};
for (const d of decks) { (byLeg[d.legend] = byLeg[d.legend] || []).push(d.wr); }
Object.entries(byLeg).map(([l, a]) => [l, a.reduce((x, y) => x + y, 0) / a.length, a.length]).sort((a, b) => b[1] - a[1]).forEach(([l, avg, n]) => console.log(`  ${pct(avg).padStart(6)}  ${l}  (${n} deck${n > 1 ? 's' : ''})`));
