/*
 * Origins TCG — CONQUEST LINEUP optimiser. A tournament lineup is N decks whose cards are all DISJOINT (no card
 * appears in two decks of the lineup — legendaries included). That's a different problem from a single ladder deck
 * (complete.js / the grind): the staples must be SHARED OUT across the decks, so each is a constrained compromise.
 * Searches disjoint lineups (hill-climb + random restarts) maximising a Conquest-flavoured fitness = a blend of the
 * decks' average win-rate and the WORST deck's win-rate (the floor matters — a weak deck gets banned/targeted).
 *
 * Usage: node lineup.js [N=2] [budgetSeconds=300] [rollouts=4]
 * Output: prints the best lineup (each deck + win-rate) + writes data/lineup.json. Caveats: heuristic agent, noisy.
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const META = require('./data/meta_decks.json');

const N = Math.max(2, Number(process.argv[2]) || 2);
const BUDGET = (Number(process.argv[3]) || 300) * 1000;
const ROLL = Number(process.argv[4]) || 4;
const START = Date.now();
const left = () => BUDGET - (Date.now() - START);

const POOL = E.loadCards();
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary').map((c) => c.code);
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary').map((c) => c.code);
const byCode = new Map(POOL.map((c) => [c.code, c]));
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));
const cardName = (code) => deEnt((byCode.get(code) || {}).name || code);

let _s = 20260620 >>> 0;
const rng = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const pick = (a) => a[Math.floor(rng() * a.length)];
const ri = (n) => Math.floor(rng() * n);

const toDeck = (g) => { const o = []; for (const c of g.normals) { const k = byCode.get(c); o.push({ ...k }, { ...k }); } o.push({ ...byCode.get(g.legend) }); return o; };
const field = META.map((d) => { const o = []; for (const n of d.cards) { const k = byName.get(norm(n)); if (k) o.push({ ...k }, { ...k }); } const L = byName.get(norm(d.legend)); if (L) o.push({ ...L }); return o; });
function winrate(me, fld, agents, games, salt) { let w = 0, n = 0; for (let j = 0; j < fld.length; j++) for (let k = 0; k < games; k++) { const s = (salt + j * 97 + k) * 2 + 1; if (E.runMatch(me, fld[j], s, agents).winner === 0) w++; n++; if (E.runMatch(fld[j], me, s + 1, agents).winner === 1) w++; n++; } return w / n; }
const discMcts = makeSearchAgent({ candidates: 2, rollouts: 2 });   // light MCTS pilots the SEARCH (control/combo-aware), not just greedy
function sampleField(K, salt) { if (field.length <= K) return field; const idx = field.map((_, i) => i); let s = (salt >>> 0) || 1; for (let i = idx.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, K).map((i) => field[i]); }

const usedSet = (lineup) => { const u = new Set(); for (const d of lineup) { u.add(d.legend); for (const c of d.normals) u.add(c); } return u; };
function randomLineup() {
  const used = new Set(); const decks = [];
  for (let d = 0; d < N; d++) {
    let L, t = 0; do { L = pick(LEGENDS); } while (used.has(L) && ++t < 99); used.add(L);
    const normals = [], s = new Set();
    while (normals.length < 12) { const c = pick(NORMALS); if (!s.has(c) && !used.has(c)) { s.add(c); normals.push(c); } }
    normals.forEach((c) => used.add(c));
    decks.push({ normals, legend: L });
  }
  return decks;
}
const clone = (lineup) => lineup.map((d) => ({ normals: d.normals.slice(), legend: d.legend }));
function mutate(lineup) {
  const used = usedSet(lineup);
  const nl = clone(lineup); const di = ri(N);
  if (rng() < 0.12) { let L, t = 0; do { L = pick(LEGENDS); } while (used.has(L) && ++t < 60); if (used.has(L)) return nl; nl[di].legend = L; }
  else { const si = ri(12); let c, t = 0; do { c = pick(NORMALS); } while (used.has(c) && ++t < 60); if (used.has(c)) return nl; nl[di].normals[si] = c; }
  return nl;
}
// Conquest fitness: blend of average deck win-rate and the WORST deck's (the floor the opponent targets/bans).
function fitness(lineup, fld, agents, games, salt) {
  const wrs = lineup.map((d, i) => winrate(toDeck(d), fld, agents, games, salt + i * 1000));
  const avg = wrs.reduce((a, b) => a + b, 0) / wrs.length;
  return { score: 0.6 * avg + 0.4 * Math.min(...wrs), avg, wrs };
}

// ── seeds: strong real decks repaired to be disjoint (a MUCH better start than random — the meta decks are
//    already strong, we just need a good split of the shared staples). Plus some random for exploration. ──
const metaGen = (d) => ({ normals: d.cards.map((n) => byName.get(norm(n)).code).filter(Boolean), legend: byName.get(norm(d.legend)).code });
const METAG = META.map(metaGen);
function repairDisjoint(decks) { // keep the first deck; strip shared cards from later decks + greedily refill
  const used = new Set(); const out = [];
  for (const d of decks) {
    let legend = d.legend, t = 0; while (used.has(legend) && t++ < 60) legend = pick(LEGENDS); used.add(legend);
    const normals = [], s = new Set();
    for (const c of d.normals) { if (normals.length < 12 && !used.has(c) && !s.has(c)) { s.add(c); normals.push(c); used.add(c); } }
    let g = 0; while (normals.length < 12 && g++ < 300) { const c = pick(NORMALS); if (!used.has(c) && !s.has(c)) { s.add(c); normals.push(c); used.add(c); } }
    out.push({ normals, legend });
  }
  return out;
}
const seeds = [];
for (let i = 0; i < METAG.length; i++) for (let j = i + 1; j < METAG.length; j++) if (METAG[i].legend !== METAG[j].legend) seeds.push([METAG[i], METAG[j]].slice(0, N).concat(Array.from({ length: Math.max(0, N - 2) }, () => metaGen(pick(META)))));
for (let i = 0; i < seeds.length; i++) { const j = ri(seeds.length); [seeds[i], seeds[j]] = [seeds[j], seeds[i]]; } // shuffle

// ── search: hill-climb each seed (+ random restarts), greedy fitness. Keep the best few for MCTS re-rank. ──
// search agent (arg #5 or env SEARCH): 'greedy' (default — more exploration, best value) or 'mcts' (control-aware
// per-eval but ~35× slower → explores far less at a given budget; only worth it with a big/cloud budget).
const SEARCH = (process.argv[5] || process.env.SEARCH || 'greedy').toLowerCase();
const useMcts = SEARCH === 'mcts';
const sAgents = useMcts ? [discMcts, discMcts] : [E.greedyAgent, E.greedyAgent];
const sGames = useMcts ? 1 : 2, sSteps = useMcts ? 12 : 40;
const sField = (r) => (useMcts ? sampleField(6, r) : field);   // MCTS samples the field; greedy plays all of it
console.log(`Conquest lineup: ${N} disjoint decks vs ${META.length} meta decks · ${seeds.length} strong seeds (hill-climb under ${useMcts ? 'LIGHT MCTS, sampled field' : 'greedy'})…`);
let best = null, bestScore = -1; const pool = [];
let restart = 0;
while (left() > BUDGET * 0.35 && restart < 400) {   // reserve 35% for the final full-field MCTS re-rank
  const fld = sField(restart);
  let cur = restart < seeds.length ? repairDisjoint(seeds[restart]) : randomLineup();
  let cf = fitness(cur, fld, sAgents, sGames, 100 + restart).score;
  for (let it = 0; it < sSteps && left() > BUDGET * 0.35; it++) {
    const cand = mutate(cur); const f = fitness(cand, fld, sAgents, sGames, 100 + restart).score;
    if (f > cf) { cur = cand; cf = f; }
  }
  pool.push({ lineup: cur, gf: cf });
  if (cf > bestScore) { bestScore = cf; best = cur; }
  restart++;
}
pool.sort((a, b) => b.gf - a.gf);
const top = pool.slice(0, 5);
console.log(`  ${restart} restarts → MCTS re-rank of top ${top.length}…`);

// ── MCTS re-rank the top lineups ──
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });
for (const t of top) { if (left() < BUDGET * 0.05) { t.mcts = null; continue; } t.mcts = fitness(t.lineup, field, [mcts, mcts], 2, 55); }
const ranked = top.filter((t) => t.mcts).sort((a, b) => b.mcts.score - a.mcts.score);
const win = ranked[0] || { lineup: best, mcts: fitness(best, field, [mcts, mcts], 2, 55) };

// ── output ──
const pct = (x) => (100 * x).toFixed(0) + '%';
console.log(`\n=== BEST ${N}-DECK CONQUEST LINEUP ===`);
console.log(`avg ${pct(win.mcts.avg)} · floor ${pct(Math.min(...win.mcts.wrs))} (vs the meta, MCTS)\n`);
win.lineup.forEach((d, i) => {
  console.log(`DECK ${i + 1} — ${cardName(d.legend)}  (${pct(win.mcts.wrs[i])})`);
  console.log('  ' + d.normals.map(cardName).sort().join(', ') + '\n');
});
fs.writeFileSync(path.join(__dirname, 'data', 'lineup.json'), JSON.stringify({ n: N, avg: win.mcts.avg, floor: Math.min(...win.mcts.wrs), decks: win.lineup.map((d, i) => ({ legend: cardName(d.legend), wr: win.mcts.wrs[i], cards: d.normals.map(cardName).sort() })) }, null, 2));
console.log('wrote data/lineup.json');
