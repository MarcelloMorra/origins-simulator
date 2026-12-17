/*
 * Origins TCG — Phase 4a+ co-evolutionary deck optimiser (population + hall of fame).
 *
 * Instead of a FIXED random gauntlet (which overfits to "beats random decks"), the opponents
 * evolve WITH you: each genome's fitness = win-rate vs (the rest of the current population) + (a
 * hall of fame of recent generation champions). The bar rises over time → you converge on decks
 * that are strong against STRONG decks (a real meta), not against noise.
 *
 * Genome = {normals:[12 distinct non-legendary codes], legend: code}  → 25-card legal deck (×2 + 1 leg).
 * Hall of Fame = rolling window (FIFO) of past champions → forces beating strong past decks (anti-cycling).
 *
 * Checkpoint → coevolve_state.json (resumable; delete to restart).
 * Usage: node coevolve.js [generations=40] [pop=24] [hof=12] [gamesEach=1]
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');

const POOL = E.loadCards();                                  // 163 constructible = minions + spells
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const STATE_FILE = path.join(__dirname, 'coevolve_state.json');

function makeRng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
function shuffle(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function randomGenome(rng) {
  const normals = [], seen = new Set();
  while (normals.length < 12) { const c = pick(NORMALS, rng).code; if (!seen.has(c)) { seen.add(c); normals.push(c); } }
  return { normals, legend: pick(LEGENDS, rng).code };
}
function mutate(g, rng) {
  const n = { normals: g.normals.slice(), legend: g.legend };
  if (rng() < 0.15 && LEGENDS.length > 1) { let nl; do { nl = pick(LEGENDS, rng).code; } while (nl === n.legend); n.legend = nl; }
  else { const i = Math.floor(rng() * 12); const have = new Set(n.normals); let nc; do { nc = pick(NORMALS, rng).code; } while (have.has(nc)); n.normals[i] = nc; }
  return n;
}
function crossover(a, b, rng) {
  const union = shuffle([...new Set([...a.normals, ...b.normals])], rng);
  const normals = [], seen = new Set();
  for (const c of union) { if (normals.length >= 12) break; if (!seen.has(c)) { seen.add(c); normals.push(c); } }
  while (normals.length < 12) { const c = pick(NORMALS, rng).code; if (!seen.has(c)) { seen.add(c); normals.push(c); } }
  return { normals, legend: rng() < 0.5 ? a.legend : b.legend };
}
function genomeToDeck(g) { const d = []; for (const code of g.normals) { const c = byCode.get(code); d.push({ ...c }, { ...c }); } d.push({ ...byCode.get(g.legend) }); return d; }
function genomeKey(g) { return g.normals.slice().sort().join(',') + '|' + g.legend; }

// seed decks: real meta lists from originsmeta (data/meta_decks.json) → genomes (name→code, deEnt-normalised)
function loadMetaGenomes() {
  let decks; try { decks = require('./data/meta_decks.json'); } catch { return []; }
  const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const byName = new Map(POOL.map((c) => [norm(c.name), c]));
  const out = [];
  for (const d of decks) {
    const leg = byName.get(norm(d.legend));
    const normals = [...new Set(d.cards.map((n) => (byName.get(norm(n)) || {}).code).filter(Boolean))];
    if (leg && leg.rarity === 'Legendary' && normals.length === 12) out.push({ normals, legend: leg.code, name: d.name });
  }
  return out;
}

// win-rate of `g` vs a list of opponent genomes, both seats, greedy both sides, fixed seeds
function fitness(g, opponents, gamesEach) {
  if (!opponents.length) return 0.5;
  const me = genomeToDeck(g);
  let wins = 0, games = 0;
  for (let j = 0; j < opponents.length; j++) {
    const opp = genomeToDeck(opponents[j]);
    for (let k = 0; k < gamesEach; k++) {
      const seed = (j * 131 + k) * 2 + 1;
      if (E.runMatch(me, opp, seed, [E.greedyAgent, E.greedyAgent]).winner === 0) wins++; games++;
      if (E.runMatch(opp, me, seed + 1, [E.greedyAgent, E.greedyAgent]).winner === 1) wins++; games++;
    }
  }
  return wins / games;
}
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
function describe(g) { const name = (c) => deEnt((byCode.get(c) || {}).name || c); return { legend: name(g.legend), cards: g.normals.map(name).sort() }; }

function main() {
  const GENS = Number(process.argv[2]) || 40;
  const POP = Number(process.argv[3]) || 24;
  const HOF = Number(process.argv[4]) || 12;
  const GAMES = Number(process.argv[5]) || 1;
  const ELITE = Math.max(2, Math.floor(POP * 0.2));
  const rng = makeRng(2024);

  let population, hof, startGen = 0;
  if (fs.existsSync(STATE_FILE)) {
    const st = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    population = st.population; hof = st.hof; startGen = st.gen;
    console.log(`resuming from gen ${startGen} (hof ${hof.length})`);
  } else {
    const seeds = loadMetaGenomes().map((m) => ({ normals: m.normals, legend: m.legend }));
    population = seeds.slice(0, POP);
    while (population.length < POP) population.push(randomGenome(rng)); // fill remainder with random (discovery)
    hof = seeds.slice(0, HOF);                                         // benchmark includes the REAL meta from gen 0
    console.log(`co-evolving: pop ${POP} (${Math.min(seeds.length, POP)} meta-seeded + ${Math.max(0, POP - seeds.length)} random), hof ${hof.length} (meta), ${GENS} gens, ${GAMES} game(s)/opp/seat`);
  }

  let champion = population[0], championFit = 0;
  for (let gen = startGen; gen < GENS; gen++) {
    // fitness = vs population peers + hall of fame (the rising bar)
    const scored = population.map((g) => {
      const field = population.filter((o) => o !== g).concat(hof);
      return { g, f: fitness(g, field, GAMES) };
    }).sort((a, b) => b.f - a.f);

    champion = scored[0].g; championFit = scored[0].f;
    console.log(`gen ${gen}: best ${(championFit * 100).toFixed(1)}% | avg ${(100 * scored.reduce((s, x) => s + x.f, 0) / scored.length).toFixed(1)}% | ${describe(champion).legend}`);

    // hall of fame: rolling FIFO window of champions (keep distinct, anti-cycling)
    if (!hof.some((h) => genomeKey(h) === genomeKey(champion))) { hof.push(champion); if (hof.length > HOF) hof.shift(); }

    // next generation: elitism + tournament-bred children
    const next = scored.slice(0, ELITE).map((x) => x.g);
    const poolTop = scored.slice(0, Math.max(ELITE, Math.floor(POP / 2)));
    const tourn = () => { let best = null; for (let t = 0; t < 3; t++) { const c = pick(poolTop, rng); if (!best || c.f > best.f) best = c; } return best.g; };
    while (next.length < POP) {
      let child = crossover(tourn(), tourn(), rng);
      if (rng() < 0.7) child = mutate(child, rng);
      next.push(child);
    }
    population = next;
    fs.writeFileSync(STATE_FILE, JSON.stringify({ population, hof, gen: gen + 1 }));
  }

  // final answer: the deck that best beats the whole hall of fame (most robust)
  const finalField = hof.length ? hof : population;
  const ranked = population.concat(hof).map((g) => ({ g, f: fitness(g, finalField.filter((o) => o !== g), Math.max(2, GAMES)) })).sort((a, b) => b.f - a.f);
  const best = ranked[0];
  console.log(`\n=== BEST DECK (robust vs hall of fame) — ${(best.f * 100).toFixed(1)}% ===`);
  const d = describe(best.g);
  console.log('Legendary:', d.legend);
  console.log('Cards (×2 each):');
  for (const c of d.cards) console.log('  -', c);
  console.log(`\nHall of Fame legendaries (the meta): ${hof.map((h) => describe(h).legend).join(', ')}`);
}

main();
