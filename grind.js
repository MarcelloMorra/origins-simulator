/*
 * Origins TCG — the grind (for GitHub Actions). Time-boxed, resumable, commits results.
 *
 * Phase A (discovery): greedy co-evolution seeded with the meta decks → novel candidate decks (fast).
 * Phase B (judge): MCTS round-robin over (top discovered + all meta decks) → ranking.
 * Phase C (refine): MCTS single-swap refine of the top few — improve without changing archetype.
 * Output: DECKS.md (ranking + refinements + per-card strength signal), data/discovered_decks.json, grind_state.json.
 *
 * Usage: node grind.js [budgetSeconds=1200] [rollouts=3]
 * Caveats baked into DECKS.md: agent is heuristic (MCTS≠perfect play), sample noise, patch drift.
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const META = require('./data/meta_decks.json');

const BUDGET = (Number(process.argv[2]) || 1200) * 1000;
const ROLL = Number(process.argv[3]) || 8;   // MCTS rollouts for the JUDGE (higher = stronger, less noise)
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
const pick = (a) => a[Math.floor(rng() * a.length)];

const metaGenome = (d) => ({ normals: d.cards.map((n) => byName.get(norm(n)).code), legend: byName.get(norm(d.legend)).code, name: d.name });
const META_G = META.map(metaGenome);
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

// ── resumable state: population + a growing hall-of-fame of champions (accumulates across runs) ──
const STATE = path.join(__dirname, 'data', 'grind_state.json');
const HOF_CAP = 32, POP_SIZE = 30;
let prev = null;
try { prev = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { /* fresh start */ }
let pop = (prev && prev.population && prev.population.length) ? prev.population.slice(0, POP_SIZE) : META_G.map((g) => ({ normals: g.normals, legend: g.legend }));
while (pop.length < POP_SIZE) pop.push(randomGenome());
let hof = (prev && prev.hof) ? prev.hof : [];               // champions from ALL past runs — the rising bar + accumulation
let totalGens = (prev && prev.totalGens) || 0;
let runs = ((prev && prev.runs) || 0) + 1;
const builtMeta = META_G.map(toDeck);

// ── Phase A: greedy co-evolution vs (population peers + hall of fame + meta), time-boxed ──
console.log(`Phase A: discovery (LIGHT-MCTS co-evolution) — resuming at gen ${totalGens}, hof ${hof.length}…`);
let gen = 0;
while (left() > BUDGET * 0.50) {   // A takes 50% (was 55%) → more budget for the now-bigger-sample judging phases
  const hofMeta = hof.map(toDeck).concat(builtMeta);
  const fullField = pop.map(toDeck).concat(hofMeta);
  const samp = sampleDecks(fullField, DISC_SAMPLE, totalGens + gen);   // same opponent sample for every deck this gen (fair)
  const raw = pop.map((g) => ({ g, f: winrate(toDeck(g), samp, [discMcts, discMcts], 1, totalGens + gen) }));
  const champ = raw.slice().sort((a, b) => b.f - a.f)[0].g;         // hall-of-fame = the actually-best deck (raw fitness)
  if (!hof.some((h) => key(h) === key(champ))) { hof.push(champ); if (hof.length > HOF_CAP) hof.shift(); }
  // fitness sharing: divide each deck's score by how many population members crowd its niche → spreads archetypes
  const scored = raw.map((x) => { let niche = 0; for (const y of raw) if (sim(x.g, y.g) > SAME_NICHE) niche++; return { g: x.g, f: x.f / niche }; }).sort((a, b) => b.f - a.f);
  const elite = scored.slice(0, 6).map((x) => x.g);
  const top = scored.slice(0, 14);
  const tourn = () => { let b = null; for (let t = 0; t < 3; t++) { const c = pick(top); if (!b || c.f > b.f) b = c; } return b.g; };
  const next = elite.slice();
  while (next.length < pop.length) { let c = crossover(tourn(), tourn()); if (rng() < 0.7) c = mutate(c); next.push(c); }
  pop = next; gen++;
}
totalGens += gen;
console.log(`  +${gen} generations (total ${totalGens}, run #${runs}).`);
fs.writeFileSync(STATE, JSON.stringify({ population: pop, hof, totalGens, runs })); // checkpoint early (survive a later crash)

// discovered = best distinct decks (from population + hall of fame) that aren't a meta deck
const metaKeys = new Set(META_G.map(key));
const poolForDisc = pop.concat(hof);
const discScored = poolForDisc.map((g) => ({ g, f: winrate(toDeck(g), builtMeta, [E.greedyAgent, E.greedyAgent], 2, 777) })).sort((a, b) => b.f - a.f);
const discovered = [];
const seenK = new Set();
for (const x of discScored) {
  const k = key(x.g);
  if (metaKeys.has(k) || seenK.has(k)) continue;
  if (discovered.some((d) => sim(d, x.g) >= DISTINCT)) continue; // keep only DISTINCT archetypes (not near-clones)
  seenK.add(k); discovered.push(x.g);
  if (discovered.length >= 6) break;
}

// ── Phase B: MCTS judge — round-robin over (discovered + meta) ──
console.log('Phase B: MCTS ranking…');
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });
const entries = META_G.map((g, i) => ({ name: g.name, g })).concat(discovered.map((g, i) => ({ name: 'Discovered #' + (i + 1), g })));
const field = entries.map((e) => toDeck(e.g));
for (const e of entries) { if (left() < BUDGET * 0.35) break; e.wr = winrate(toDeck(e.g), field.filter((_, i) => entries[i] !== e), [mcts, mcts], 2, 11); } // 2 games/pairing (steadier ranking); reserve 35% for school+tournament
const ranked = entries.filter((e) => e.wr != null).sort((a, b) => b.wr - a.wr);

// ── Phase C: the MCTS SCHOOL — take the top candidates and EVOLVE them under MCTS (mutate + keep if the
//    MCTS win-rate vs the field improves). This is discovery piloted by the smart agent, on a small set. ──
console.log('Phase C: MCTS school (evolve top candidates under MCTS)…');
const SCHOOL_N = 6, PASSES = 12;
const refinements = [];
for (const e of ranked.slice(0, SCHOOL_N)) {
  if (left() < BUDGET * 0.22) break;   // reserve ~22% of the budget for the (now 6-game) Phase D final tournament
  let cur = { normals: e.g.normals.slice(), legend: e.g.legend };
  const fieldG = ranked.slice(0, 8).filter((o) => o !== e).map((o) => toDeck(o.g)); // school vs the strongest 8 (cheaper + more relevant)
  const fit = (g) => winrate(toDeck(g), fieldG, [mcts, mcts], 2, 5);   // 2 games → school keeps real improvements, not 1-game luck
  let cf = fit(cur); const sf = cf; const swaps = [];
  for (let it = 0; it < PASSES && left() > BUDGET * 0.22; it++) {
    const slot = Math.floor(rng() * 13); const have = new Set(cur.normals); let best = null, bf = cf, desc = null;
    for (let c = 0; c < 5; c++) { const cand = { normals: cur.normals.slice(), legend: cur.legend }; let o, i2; if (slot === 12) { let l; do { l = pick(LEGENDS).code; } while (l === cur.legend); o = cardName(cur.legend); i2 = cardName(l); cand.legend = l; } else { let nc; do { nc = pick(NORMALS).code; } while (have.has(nc)); o = cardName(cur.normals[slot]); i2 = cardName(nc); cand.normals[slot] = nc; } const f = fit(cand); if (f > bf) { bf = f; best = cand; desc = `${o} → ${i2}`; } }
    if (best) { cur = best; cf = bf; swaps.push(desc); }
  }
  refinements.push({ name: e.name, from: sf, to: cf, swaps, g: cur });
}

// ── Phase D: FINAL MCTS tournament among the schooled decks (bigger sample) → crown the champion ──
console.log('Phase D: final MCTS tournament…');
let finalRank = [];
if (refinements.length && left() > BUDGET * 0.03) {
  const decks = refinements.map((r) => toDeck(r.g));
  for (let i = 0; i < refinements.length; i++) {
    if (left() < BUDGET * 0.01) break;
    const opp = decks.filter((_, j) => j !== i);
    const w = opp.length ? winrate(decks[i], opp, [mcts, mcts], 6, 313) : refinements[i].to; // 6 games/pairing/seat → the headline verdict is now trustworthy (was 3, too noisy: 100%-school→40%-tourney swings)
    finalRank.push({ ...refinements[i], champWr: w });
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
md += `_Run #${runs} · ${totalGens} cumulative co-evolution generations · hall-of-fame ${hof.length}. Judged under the MCTS agent (rollouts=${ROLL}). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._\n\n`;
if (finalRank.length) {
  md += `## 🏆 Final MCTS verdict (schooled champions, ${finalRank.length}-deck tournament, 6 games/pairing/seat)\n\n`;
  for (const r of finalRank) {
    md += `### ${pct(r.champWr)} — ${cardName(r.g.legend)}  _(from ${r.name}, ${pct(r.from)}→${pct(r.to)} in school)_\n`;
    md += `${r.g.normals.map(cardName).sort().join(', ')}\n`;
    if (r.swaps.length) md += `_school swaps: ${r.swaps.join('; ')}_\n`;
    md += `\n`;
  }
}
md += `## Broad ranking (win-rate vs the whole field)\n\n`;
for (const e of ranked) md += `- **${pct(e.wr)}** — ${e.name}\n`;
md += `\n## Discovered decks (new, not in the meta seed set)\n\n`;
for (let i = 0; i < discovered.length; i++) { const g = discovered[i]; md += `### Discovered #${i + 1} — ${cardName(g.legend)}\n${g.normals.map(cardName).sort().join(', ')}\n\n`; }
md += `## Card strength signal (appearances in the top-half decks)\n\n${cardSignal.join(', ')}\n`;
fs.writeFileSync(path.join(__dirname, 'DECKS.md'), md);
fs.writeFileSync(path.join(__dirname, 'data', 'discovered_decks.json'), JSON.stringify(discovered.map((g, i) => ({ name: 'Discovered #' + (i + 1), legend: cardName(g.legend), cards: g.normals.map(cardName).sort() })), null, 2));
console.log('\nwrote DECKS.md + data/discovered_decks.json');
if (finalRank.length) console.log('champion:', cardName(finalRank[0].g.legend), pct(finalRank[0].champWr));
