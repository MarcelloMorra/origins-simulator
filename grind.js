/*
 * Origins TCG — the grind (for GitHub Actions). Time-boxed, resumable, commits results.
 *
 * Phase A (discovery): ISLAND-MODEL light-MCTS co-evolution — N independent populations (each its own seed +
 *   hall-of-fame, never sharing genomes) split the Phase-A budget and settle into DIFFERENT archetypes.
 * Phase B (judge): MCTS round-robin over (each island's champion + all meta decks) → ranking.
 * Phase C (school) + D (tournament): MCTS single-swap refine + final tournament → crowned champion.
 * Output: DECKS.md (verdict + per-island champions + card signal), data/discovered_decks.json, grind_state.json.
 *
 * Usage: node grind.js [budgetSeconds=1200] [rollouts=8] [islands=4]
 * Caveats baked into DECKS.md: agent is heuristic (MCTS≠perfect play), sample noise, patch drift.
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const { calibrate, hasDelta } = require('./calibrate'); // correct the agent's known per-archetype bias vs the real meta
const META = require('./data/meta_decks.json');

const BUDGET = (Number(process.argv[2]) || 1200) * 1000;
const ROLL = Number(process.argv[3]) || 8;   // MCTS rollouts for the JUDGE (higher = stronger, less noise)
const ISLANDS = Math.max(1, Number(process.argv[4]) || 4);   // independent co-evolution populations (island model)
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

let _s = 20260101 >>> 0;
const rng = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const reseed = (s) => { _s = (s >>> 0) || 1; };   // per-island RNG so each island explores a different trajectory
const pick = (a) => a[Math.floor(rng() * a.length)];

const metaGenome = (d) => ({ normals: d.cards.map((n) => byName.get(norm(n)).code), legend: byName.get(norm(d.legend)).code, name: d.name });
const META_G = META.map(metaGenome);
// Island ANCHORS: lock each island to a fixed legendary so islands can't all converge to the dominant one
// (Pigs) — guarantees distinct archetypes (best Pigs vs best Legion vs best Van Helsing vs best Robin Hood). null = free.
const ANCHOR_NAMES = ['Three Not So Little Pigs', 'Legion of the Dead', 'Van Helsing', 'Robin Hood'];
const ANCHORS = ANCHOR_NAMES.map((n) => { const c = byName.get(norm(n)); return c ? c.code : null; });
const anchorFor = (i) => ANCHORS[i] || null;
function randomGenome() { const s = new Set(), n = []; while (n.length < 12) { const c = pick(NORMALS).code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: pick(LEGENDS).code }; }
function mutate(g) { const x = { normals: g.normals.slice(), legend: g.legend }; if (rng() < 0.15) { let l; do { l = pick(LEGENDS).code; } while (l === x.legend); x.legend = l; } else { const i = Math.floor(rng() * 12), h = new Set(x.normals); let c; do { c = pick(NORMALS).code; } while (h.has(c)); x.normals[i] = c; } return x; }
function crossover(a, b) { const u = [...new Set([...a.normals, ...b.normals])]; for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } const n = [], s = new Set(); for (const c of u) { if (n.length >= 12) break; if (!s.has(c)) { s.add(c); n.push(c); } } while (n.length < 12) { const c = pick(NORMALS).code; if (!s.has(c)) { s.add(c); n.push(c); } } return { normals: n, legend: rng() < 0.5 ? a.legend : b.legend }; }
const toDeck = (g) => { const o = []; for (const c of g.normals) { const k = byCode.get(c); o.push({ ...k }, { ...k }); } o.push({ ...byCode.get(g.legend) }); return o; };
const key = (g) => g.normals.slice().sort().join(',') + '|' + g.legend;
// deck similarity in [0..1.2]: shared non-leg fraction + same-legendary bonus (for diversity pressure)
function sim(a, b) { const s = new Set(a.normals); let n = 0; for (const c of b.normals) if (s.has(c)) n++; return n / 12 + (a.legend === b.legend ? 0.2 : 0); }
const SAME_NICHE = 0.55;   // decks more similar than this share a niche
const DISTINCT = 0.6;      // discovered decks must be at least this different from each other

function winrate(me, field, agents, games, salt) { let w = 0, n = 0; for (let j = 0; j < field.length; j++) for (let k = 0; k < games; k++) { const s = (salt + j * 97 + k) * 2 + 1; if (E.runMatch(me, field[j], s, agents).winner === 0) w++; n++; if (E.runMatch(field[j], me, s + 1, agents).winner === 1) w++; n++; } return w / n; }

// ── Phase A discovery is piloted by a LIGHT MCTS agent (not greedy) so synergy/control decks are
//    evaluated by a pilot that can actually play them — greedy's one-ply blindness purged them and
//    biased the population toward raw tempo. MCTS is ~35× slower per match, so we SAMPLE opponents. ──
const discMcts = makeSearchAgent({ candidates: 2, rollouts: 3 });
const DISC_SAMPLE = 12;   // opponents sampled per generation (full field is too slow under MCTS)
function sampleDecks(arr, K, salt) { if (arr.length <= K) return arr; const idx = arr.map((_, i) => i); let s = (salt >>> 0) || 1; for (let i = idx.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, K).map((i) => arr[i]); }

// ── resumable state: N INDEPENDENT islands (each its own population + hall-of-fame + seed). Islands never
//    share genomes → they settle into DIFFERENT local optima (archetypes) — diversity you can't get from one
//    population that converges to a single niche. State accumulates across runs. ──
const STATE = path.join(__dirname, 'data', 'grind_state.json');
const HOF_CAP = 32, POP_SIZE = 30;
const ISLAND_SEED = (i) => (20260101 + i * 2654435761) >>> 0;
let prev = null;
try { prev = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { /* fresh start */ }
let totalGens = (prev && prev.totalGens) || 0;
let runs = ((prev && prev.runs) || 0) + 1;
const builtMeta = META_G.map(toDeck);
const metaKeys = new Set(META_G.map(key));

// load or initialise islands (migrate an old single-population state into island 0)
let islands = (prev && prev.islands) ? prev.islands.slice(0, ISLANDS) : [];
while (islands.length < ISLANDS) islands.push({ pop: null, hof: [], seed: ISLAND_SEED(islands.length) });
if (!(prev && prev.islands) && prev && prev.population) { islands[0].pop = prev.population.slice(0, POP_SIZE); islands[0].hof = prev.hof || []; }
const META_PER = Math.max(2, Math.floor(META_G.length / ISLANDS));
islands.forEach((isl, i) => {
  if (!isl.seed) isl.seed = ISLAND_SEED(i);
  isl.anchor = anchorFor(i);                          // lock this island's legendary (null = free)
  if (!Array.isArray(isl.hof)) isl.hof = [];
  if (!isl.pop || !isl.pop.length) {                 // seed each island from a DIFFERENT slice of the meta + random → distinct basins
    reseed(isl.seed);
    const p = [];
    for (let k = 0; k < META_PER; k++) { const g = META_G[(i * META_PER + k) % META_G.length]; p.push({ normals: g.normals, legend: g.legend }); }
    while (p.length < POP_SIZE) p.push(randomGenome());
    isl.pop = p;
  } else {
    isl.pop = isl.pop.slice(0, POP_SIZE);
    reseed(isl.seed + isl.pop.length);
    while (isl.pop.length < POP_SIZE) isl.pop.push(randomGenome());
  }
  if (isl.anchor) {                                   // enforce the anchor: force every genome's legendary (re-aligns a pre-anchor converged pop) + drop off-archetype hof champs
    isl.pop.forEach((g) => { g.legend = isl.anchor; });
    isl.hof = isl.hof.filter((h) => h.legend === isl.anchor);
  }
});

// ── Phase A: evolve each island INDEPENDENTLY under light-MCTS, splitting the Phase-A budget evenly ──
console.log(`Phase A: ${ISLANDS}-island co-evolution (light-MCTS) — resuming at gen ${totalGens}…`);
const PHASE_A_END = BUDGET * 0.55;                 // Phase A stops at 45% spent → 55% for judging (so the final tournament gets several schooled decks, not 1)
const sliceMs = (BUDGET - PHASE_A_END) / ISLANDS;  // even time slice per island
function evolveIsland(isl, deadlineLeft) {
  reseed((isl.seed ^ (totalGens * 2654435761)) >>> 0);   // distinct, evolving-but-deterministic trajectory per island
  const anchor = isl.anchor;
  let pop = isl.pop, hof = isl.hof, g = 0;
  while (left() > deadlineLeft) {
    const field = pop.map(toDeck).concat(hof.map(toDeck)).concat(builtMeta);   // vs OWN peers + OWN hof + shared meta benchmark
    const samp = sampleDecks(field, DISC_SAMPLE, totalGens + g + isl.seed);
    const raw = pop.map((gm) => ({ g: gm, f: winrate(toDeck(gm), samp, [discMcts, discMcts], 1, totalGens + g + isl.seed) }));
    const champ = raw.slice().sort((a, b) => b.f - a.f)[0].g;
    if (!hof.some((h) => key(h) === key(champ))) { hof.push(champ); if (hof.length > HOF_CAP) hof.shift(); }
    const scored = raw.map((x) => { let niche = 0; for (const y of raw) if (sim(x.g, y.g) > SAME_NICHE) niche++; return { g: x.g, f: x.f / niche }; }).sort((a, b) => b.f - a.f);   // fitness-sharing within the island
    const elite = scored.slice(0, 6).map((x) => x.g);
    const top = scored.slice(0, 14);
    const tourn = () => { let b = null; for (let t = 0; t < 3; t++) { const c = pick(top); if (!b || c.f > b.f) b = c; } return b.g; };
    const next = elite.slice();
    while (next.length < pop.length) { let c = crossover(tourn(), tourn()); if (rng() < 0.7) c = mutate(c); next.push(c); }
    if (anchor) for (const gm of next) gm.legend = anchor;   // lock the legendary → the island stays its archetype
    pop = next; g++;
  }
  isl.pop = pop; isl.hof = hof;
  return g;
}
let gensThisRun = 0;
for (let i = 0; i < ISLANDS; i++) {
  const g = evolveIsland(islands[i], PHASE_A_END + (ISLANDS - 1 - i) * sliceMs);
  gensThisRun += g;
  console.log(`  island ${i + 1}/${ISLANDS}: +${g} gens (seed ${islands[i].seed})`);
}
totalGens += gensThisRun;
console.log(`  +${gensThisRun} generations total (cumulative ${totalGens}, run #${runs}).`);
fs.writeFileSync(STATE, JSON.stringify({ islands, totalGens, runs }));   // checkpoint

// each island's champion = its best non-meta deck (greedy quick-rank vs the meta field)
const discovered = islands.map((isl, i) => {
  const poolI = isl.pop.concat(isl.hof);
  const scored = poolI.map((g) => ({ g, f: winrate(toDeck(g), builtMeta, [E.greedyAgent, E.greedyAgent], 2, 777 + isl.seed) })).sort((a, b) => b.f - a.f);
  const champ = (scored.find((x) => !metaKeys.has(key(x.g))) || scored[0]).g;
  return { island: i, g: champ };
});

// ── Phase B: MCTS judge — round-robin over (discovered + meta) ──
console.log('Phase B: MCTS ranking…');
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });
// Islands FIRST, then meta: Phase B's budget guard (below) drops any trailing entry it can't score, so the
// islands — the whole point of the grind (discovery) — must be scored before the already-known meta benchmark.
const entries = discovered.map((d) => ({ name: 'Island ' + (d.island + 1), g: d.g })).concat(META_G.map((g) => ({ name: g.name, g })));
const field = entries.map((e) => toDeck(e.g));
for (const e of entries) { if (left() < BUDGET * 0.35) break; e.wr = winrate(toDeck(e.g), field.filter((_, i) => entries[i] !== e), [mcts, mcts], 2, 11); } // 2 games/pairing (steadier ranking); reserve 35% for school+tournament
const ranked = entries.filter((e) => e.wr != null).sort((a, b) => b.wr - a.wr);

// ── Phase C: the MCTS SCHOOL — take the top candidates and EVOLVE them under MCTS (mutate + keep if the
//    MCTS win-rate vs the field improves). This is discovery piloted by the smart agent, on a small set. ──
console.log('Phase C: MCTS school (evolve top candidates under MCTS)…');
const SCHOOL_N = 8, PASSES = 8;   // school the top 8 (buffer above the top-6 tournament) — fills the budget instead of wasting it
const refinements = [];
for (const e of ranked.slice(0, SCHOOL_N)) {
  if (left() < BUDGET * 0.10) break;   // reserve only ~10% for Phase D (the top-6 tournament is cheap) — was 22%, which wasted ~17% idle at the end
  let cur = { normals: e.g.normals.slice(), legend: e.g.legend };
  const fieldG = ranked.slice(0, 8).filter((o) => o !== e).map((o) => toDeck(o.g)); // school vs the strongest 8 (cheaper + more relevant)
  const fit = (g) => winrate(toDeck(g), fieldG, [mcts, mcts], 2, 5);   // 2 games → school keeps real improvements, not 1-game luck
  let cf = fit(cur); const sf = cf; const swaps = [];
  for (let it = 0; it < PASSES && left() > BUDGET * 0.10; it++) {
    const slot = Math.floor(rng() * 13); const have = new Set(cur.normals); let best = null, bf = cf, desc = null;
    for (let c = 0; c < 5; c++) { const cand = { normals: cur.normals.slice(), legend: cur.legend }; let o, i2; if (slot === 12) { let l; do { l = pick(LEGENDS).code; } while (l === cur.legend); o = cardName(cur.legend); i2 = cardName(l); cand.legend = l; } else { let nc; do { nc = pick(NORMALS).code; } while (have.has(nc)); o = cardName(cur.normals[slot]); i2 = cardName(nc); cand.normals[slot] = nc; } const f = fit(cand); if (f > bf) { bf = f; best = cand; desc = `${o} → ${i2}`; } }
    if (best) { cur = best; cf = bf; swaps.push(desc); }
  }
  refinements.push({ name: e.name, from: sf, to: cf, swaps, g: cur });
}

// ── Phase D: FINAL MCTS tournament over the TOP-N of the broad ranking — ALWAYS multi-deck, decoupled from the
//    school budget (school is just a bonus). Uses a deck's schooled version if Phase C improved it, else its ranked form. ──
console.log('Phase D: final MCTS tournament (top of the broad ranking)…');
const TOURNEY_N = 6;
const schooledByName = new Map(refinements.map((r) => [r.name, r]));
const contenders = ranked.slice(0, TOURNEY_N).map((e) => { const s = schooledByName.get(e.name); return { name: e.name, g: s ? s.g : e.g, from: s ? s.from : null, to: s ? s.to : null, swaps: s ? s.swaps : [] }; });
let finalRank = [];
if (contenders.length && left() > BUDGET * 0.03) {
  const decks = contenders.map((c) => toDeck(c.g));
  for (let i = 0; i < contenders.length; i++) {
    if (left() < BUDGET * 0.01) break;
    const opp = decks.filter((_, j) => j !== i);
    const w = opp.length ? winrate(decks[i], opp, [mcts, mcts], 8, 313) : (contenders[i].to || 0); // 8 games/pairing/seat (more matches → less noise on the headline verdict)
    finalRank.push({ ...contenders[i], champWr: w });
  }
  finalRank.sort((a, b) => b.champWr - a.champWr);
}

// ── per-card strength signal: frequency in the top half of the MCTS ranking ──
const topHalf = ranked.slice(0, Math.ceil(ranked.length / 2));
const freq = new Map();
for (const e of topHalf) for (const c of e.g.normals) freq.set(c, (freq.get(c) || 0) + 1);
const cardSignal = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([c, n]) => `${cardName(c)} (${n})`);

// ── write outputs ──
const pct = (x) => (100 * x).toFixed(0) + '%';
let md = `# Origins TCG — deck grind results\n\n`;
md += `_Run #${runs} · ${totalGens} cumulative generations across ${ISLANDS} independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=${ROLL}). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._\n\n`;
if (finalRank.length) {
  md += `## 🏆 Final MCTS verdict (${finalRank.length}-deck tournament of the top ranked decks, 8 games/pairing/seat)\n\n`;
  for (const r of finalRank) {
    md += `### ${pct(r.champWr)} — ${cardName(r.g.legend)}  _(${r.name}${r.swaps.length ? `, schooled ${pct(r.from)}→${pct(r.to)}` : ''})_\n`;
    md += `${r.g.normals.map(cardName).sort().join(', ')}\n`;
    if (r.swaps.length) md += `_school swaps: ${r.swaps.join('; ')}_\n`;
    md += `\n`;
  }
}
md += `## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)\n\n`;
const calibrated = ranked.map((e) => { const leg = cardName(e.g.legend); return { e, leg, cal: calibrate(leg, e.wr) }; }).sort((a, b) => b.cal - a.cal);
for (const r of calibrated) md += `- **${pct(r.cal)}**${hasDelta(r.leg) ? ` _(sim ${pct(r.e.wr)})_` : ' _(raw — no cal data)_'} — ${r.e.name}\n`;
md += `\n_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._\n`;
md += `\n## Island champions (each island evolves independently → a distinct strain)\n\n`;
for (const d of discovered) { const g = d.g; md += `### Island ${d.island + 1} — ${cardName(g.legend)}\n${g.normals.map(cardName).sort().join(', ')}\n\n`; }
md += `## Card strength signal (appearances in the top-half decks)\n\n${cardSignal.join(', ')}\n`;
fs.writeFileSync(path.join(__dirname, 'DECKS.md'), md);
fs.writeFileSync(path.join(__dirname, 'data', 'discovered_decks.json'), JSON.stringify(discovered.map((d) => ({ name: 'Island ' + (d.island + 1), legend: cardName(d.g.legend), cards: d.g.normals.map(cardName).sort() })), null, 2));
console.log('\nwrote DECKS.md + data/discovered_decks.json');
if (finalRank.length) console.log('champion:', cardName(finalRank[0].g.legend), pct(finalRank[0].champWr));
