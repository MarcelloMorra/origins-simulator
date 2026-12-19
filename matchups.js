/*
 * Origins TCG — MATCHUP MATRIX. Round-robin of the meta decks + the island champions: for each ordered pair,
 * deck A's win-rate vs deck B under the MCTS agent (both seats). Reveals rock-paper-scissors (who beats whom),
 * not just win-rate vs the field. Writes MATCHUPS.md (matrix + per-deck average + each deck's best/worst matchup).
 *
 * Usage: node matchups.js [budgetSeconds=360] [rollouts=4] [gamesPerPairing=3]
 * Caveats: heuristic MCTS agent (not perfect play), small-sample noise; it ranks a FIXED deck set, not the whole pool.
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const META = require('./data/meta_decks.json');
let DISC = []; try { DISC = require('./data/discovered_decks.json'); } catch { /* none yet */ }

const BUDGET = (Number(process.argv[2]) || 360) * 1000;
const ROLL = Number(process.argv[3]) || 4;
const GAMES = Number(process.argv[4]) || 3;
const START = Date.now();
const left = () => BUDGET - (Date.now() - START);

const POOL = E.loadCards();
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });

function toDeck(cards, legend) { const o = []; for (const n of cards) { const k = byName.get(norm(n)); if (k) o.push({ ...k }, { ...k }); } const L = byName.get(norm(legend)); if (L) o.push({ ...L }); return o; }
function winrate(me, opp, salt) { let w = 0, n = 0; for (let k = 0; k < GAMES; k++) { const s = (salt + k) * 2 + 1; if (E.runMatch(me, opp, s, [mcts, mcts]).winner === 0) w++; n++; if (E.runMatch(opp, me, s + 1, [mcts, mcts]).winner === 1) w++; n++; } return w / n; }

// deck set = meta decks + island champions (deduped by a short label)
const decks = [];
for (const d of META) decks.push({ name: deEnt(d.name), deck: toDeck(d.cards, d.legend) });
for (const d of DISC) decks.push({ name: deEnt(d.name) + ' [' + deEnt(d.legend) + ']', deck: toDeck(d.cards, d.legend) });
const N = decks.length;
console.log(`${N} decks → ${N * (N - 1)} ordered matchups · ${GAMES} games/seat · rollouts ${ROLL}`);

// M[i][j] = deck i's win-rate vs deck j
const M = Array.from({ length: N }, () => new Array(N).fill(null));
let done = 0, total = N * (N - 1), stopped = false;
for (let i = 0; i < N && !stopped; i++) for (let j = 0; j < N; j++) {
  if (i === j) continue;
  if (left() < BUDGET * 0.03) { stopped = true; console.log(`(budget hit — ${done}/${total} matchups done)`); break; }
  M[i][j] = winrate(decks[i].deck, decks[j].deck, i * 1000 + j * 10); done++;
}

// per-deck average vs the rest (only over computed cells)
const avg = decks.map((_, i) => { let s = 0, c = 0; for (let j = 0; j < N; j++) if (i !== j && M[i][j] != null) { s += M[i][j]; c++; } return c ? s / c : null; });
const order = decks.map((_, i) => i).filter((i) => avg[i] != null).sort((a, b) => avg[b] - avg[a]);

// ── write MATCHUPS.md ──
const pct = (x) => (x == null ? ' · ' : Math.round(100 * x).toString());
let md = `# Origins TCG — matchup matrix\n\n`;
md += `_${order.length} decks · ${GAMES} games/pairing/seat · MCTS rollouts ${ROLL}${stopped ? ' · PARTIAL (budget hit)' : ''}. Cell = ROW deck's win% vs COLUMN deck. Caveats: heuristic agent, small-sample noise._\n\n`;
md += `## Decks (by average win-rate vs this field)\n\n`;
order.forEach((i, r) => { md += `${r + 1}. **${pct(avg[i])}%** — ${decks[i].name}\n`; });
md += `\n## Matrix (row's win% vs column)\n\n`;
md += `| # vs → | ${order.map((_, c) => c + 1).join(' | ')} |\n`;
md += `|${'---|'.repeat(order.length + 1)}\n`;
for (const i of order) { md += `| **${order.indexOf(i) + 1}** ${decks[i].name.slice(0, 22)} | ${order.map((j) => i === j ? '—' : pct(M[i][j])).join(' | ')} |\n`; }
md += `\n## Best / worst matchup per deck\n\n`;
for (const i of order) {
  const rows = order.filter((j) => j !== i && M[i][j] != null).map((j) => ({ j, w: M[i][j] }));
  if (!rows.length) continue;
  const best = rows.slice().sort((a, b) => b.w - a.w)[0], worst = rows.slice().sort((a, b) => a.w - b.w)[0];
  md += `- **${decks[i].name}** — best vs ${decks[best.j].name} (${pct(best.w)}%), worst vs ${decks[worst.j].name} (${pct(worst.w)}%)\n`;
}
fs.writeFileSync(path.join(__dirname, 'MATCHUPS.md'), md);
console.log('\nwrote MATCHUPS.md');
if (order.length) console.log('strongest vs field:', decks[order[0]].name, pct(avg[order[0]]) + '%');
