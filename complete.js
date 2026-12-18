/*
 * Origins TCG — DECK COMPLETION. Lock a legendary + a core of non-legendary cards you trust; the optimiser
 * fills the remaining non-legendary slots to maximise win-rate vs the meta field. Combines your domain
 * intuition (the core) with the sim's search (the fill). Two-stage: fast greedy fill + hill-climb across many
 * random restarts → MCTS re-rank of the top distinct completions (trustworthy win-rates).
 *
 * Input:  data/partial_deck.json (or a file path as arg #4) = { "legend": "<name>", "core": ["<name>", ...] }
 * Usage:  node complete.js [budgetSeconds=240] [rollouts=6] [inputFile=data/partial_deck.json]
 * Output: prints best completion + alternatives; writes data/completed_deck.json.
 * Caveats: judged by a heuristic agent (MCTS≠perfect play) → combo/control fills may be under-valued; small-sample
 *          noise; optimises for the CURRENT meta field (meta_decks.json), which shifts each patch.
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const META = require('./data/meta_decks.json');

const BUDGET = (Number(process.argv[2]) || 240) * 1000;
const ROLL = Number(process.argv[3]) || 6;
const START = Date.now();
const left = () => BUDGET - (Date.now() - START);

const POOL = E.loadCards();
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));
const cardName = (code) => deEnt((byCode.get(code) || {}).name || code);

let _s = 20260618 >>> 0;
const rng = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const reseed = (s) => { _s = (s >>> 0) || 1; };
const pick = (a) => a[Math.floor(rng() * a.length)];

function toDeck(g) { const o = []; for (const c of g.normals) { const k = byCode.get(c); o.push({ ...k }, { ...k }); } o.push({ ...byCode.get(g.legend) }); return o; }
const key = (normals, legend) => normals.slice().sort().join(',') + '|' + legend;
function winrate(me, field, agents, games, salt) { let w = 0, n = 0; for (let j = 0; j < field.length; j++) for (let k = 0; k < games; k++) { const s = (salt + j * 97 + k) * 2 + 1; if (E.runMatch(me, field[j], s, agents).winner === 0) w++; n++; if (E.runMatch(field[j], me, s + 1, agents).winner === 1) w++; n++; } return w / n; }

const META_G = META.map((d) => ({ normals: d.cards.map((n) => byName.get(norm(n)).code), legend: byName.get(norm(d.legend)).code }));
const builtMeta = META_G.map(toDeck);

// ── resolve the partial deck ──
const INPUT = process.argv[4] ? path.resolve(process.argv[4]) : path.join(__dirname, 'data', 'partial_deck.json');
let spec;
try { spec = JSON.parse(fs.readFileSync(INPUT, 'utf8')); }
catch { console.error('Missing input file:', INPUT, ' — { "legend": "...", "core": ["...", ...] }'); process.exit(1); }
const resolve = (name) => byName.get(norm(name)) || null;
const legCard = resolve(spec.legend);
if (!legCard || legCard.rarity !== 'Legendary') { console.error('Bad legendary:', spec.legend, '(not found or not legendary / not constructible)'); process.exit(1); }
const coreCodes = [];
const problems = [];
for (const n of (spec.core || [])) {
  const c = resolve(n);
  if (!c) { problems.push(`NOT a constructible card (token or misspelled?): "${n}"`); continue; }
  if (c.rarity === 'Legendary') { problems.push(`is a LEGENDARY (only one allowed): "${n}"`); continue; }
  if (!coreCodes.includes(c.code)) coreCodes.push(c.code);
}
if (problems.length) console.error('⚠️  PROBLEMS (dropped from core):\n  ' + problems.join('\n  ') + '\n');
if (coreCodes.length > 12) { console.error('Core has >12 distinct non-legendary cards; a legal deck is 12.'); process.exit(1); }
const need = 12 - coreCodes.length;
console.log(`Legendary: ${cardName(legCard.code)}`);
console.log(`Core (${coreCodes.length}): ${coreCodes.map(cardName).join(', ')}`);
console.log(`Filling ${need} slot(s)…\n`);

const candidates = NORMALS.map((c) => c.code).filter((c) => !coreCodes.includes(c));
const toG = (fill) => ({ normals: coreCodes.concat(fill), legend: legCard.code });
const fitGreedy = (fill, salt) => winrate(toDeck(toG(fill)), builtMeta, [E.greedyAgent, E.greedyAgent], 1, salt);

// ── Stage 1: greedy forward-fill + hill-climb, many random restarts → distinct candidate completions ──
function buildCompletion(seed) {
  reseed(seed);
  const fill = [];
  while (fill.length < need) {                       // forward-select the best addition (sampled subset for speed)
    const avail = candidates.filter((c) => !fill.includes(c));
    const subset = [...new Set(avail.length > 25 ? Array.from({ length: 25 }, () => pick(avail)) : avail)];
    let best = subset[0], bf = -1;
    for (const c of subset) { const f = fitGreedy(fill.concat(c), seed); if (f > bf) { bf = f; best = c; } }
    fill.push(best);
  }
  let cf = fitGreedy(fill, seed);                    // hill-climb: swap a filled slot if it improves
  for (let it = 0; it < 10 && fill.length; it++) {
    const i = Math.floor(rng() * fill.length);
    const avail = candidates.filter((c) => !fill.includes(c));
    let bestC = null, bf = cf;
    for (let t = 0; t < 8; t++) { const c = pick(avail); const trial = fill.slice(); trial[i] = c; const f = fitGreedy(trial, seed); if (f > bf) { bf = f; bestC = c; } }
    if (bestC) { fill[i] = bestC; cf = bf; }
  }
  return fill;
}

const found = new Map();
let restart = 0;
if (need > 0) {
  while (left() > BUDGET * 0.45 && restart < 60) {
    const fill = buildCompletion(1000 + restart * 7);
    const k = key(coreCodes.concat(fill), legCard.code);
    if (!found.has(k)) found.set(k, { fill, gf: fitGreedy(fill, 424242) });
    restart++;
  }
} else { found.set('complete', { fill: [], gf: fitGreedy([], 424242) }); }
const top = [...found.values()].sort((a, b) => b.gf - a.gf).slice(0, 4);
console.log(`Stage 1: ${found.size} distinct completions over ${restart} restarts → top ${top.length} to MCTS.\n`);

// ── Stage 2: MCTS re-rank the top completions vs the meta field (trustworthy win-rates) ──
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });
for (const t of top) { if (left() < BUDGET * 0.04) { t.wr = null; continue; } t.wr = winrate(toDeck(toG(t.fill)), builtMeta, [mcts, mcts], 2, 55); }
const ranked = top.filter((t) => t.wr != null).sort((a, b) => b.wr - a.wr);

// ── output ──
const pct = (x) => (100 * x).toFixed(0) + '%';
if (!ranked.length) { console.error('No completion evaluated (budget too small for MCTS). Try a bigger budget.'); process.exit(1); }
const b = ranked[0];
console.log('=== BEST COMPLETION ===');
console.log(`${pct(b.wr)} win-rate vs the meta field  ·  ${cardName(legCard.code)}`);
console.log('ADD:  ' + (b.fill.length ? b.fill.map(cardName).join(', ') : '(already complete)'));
console.log('FULL: ' + coreCodes.concat(b.fill).map(cardName).sort().join(', ') + '  + ' + cardName(legCard.code));
if (ranked.length > 1) { console.log('\n=== ALTERNATIVES ==='); for (const t of ranked.slice(1)) console.log(`${pct(t.wr)} — add: ${t.fill.map(cardName).join(', ')}`); }
fs.writeFileSync(path.join(__dirname, 'data', 'completed_deck.json'), JSON.stringify({
  legend: cardName(legCard.code), core: coreCodes.map(cardName),
  best_add: b.fill.map(cardName), full: coreCodes.concat(b.fill).map(cardName).sort(), wr_vs_meta: b.wr,
  alternatives: ranked.slice(1).map((t) => ({ add: t.fill.map(cardName), wr: t.wr })),
}, null, 2));
console.log('\nwrote data/completed_deck.json');
