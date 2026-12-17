/*
 * Origins TCG — Phase 4a deck optimiser (hill-climbing).
 *
 * Search space (confirmed legal): a deck = 12 DISTINCT non-legendary cards (each ×2) + 1 legendary.
 * We represent it as a genome {normals:[12 codes], legend: code} and expand to the 25-card deck.
 *
 * Fitness = win-rate of the genome vs a FIXED gauntlet of random legal decks, playing BOTH seats
 * (P0 and P1) to neutralise the priority/tempo edge, with the greedy agent on both sides. Seeds are
 * fixed per opponent so a candidate and the incumbent are compared on identical games (stable hill-climb).
 *
 * Checkpointed to optimize_state.json → resumable (re-run to continue; delete the file to restart).
 *
 * Usage: node optimize.js [iterations=300] [gauntlet=24] [gamesEach=2]
 */
const fs = require('fs');
const path = require('path');
const E = require('./engine');

const POOL = E.loadCards();                          // ALL 163 constructible cards = minions + spells (matches originsmeta deck-builder; no tokens/hidden)
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const STATE_FILE = path.join(__dirname, 'optimize_state.json');

// deterministic RNG stream for the optimiser's own random choices (deck gen / mutation)
function makeOptRng(seed) { let s = seed >>> 0; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

function randomGenome(rng) {
  const normals = [];
  const seen = new Set();
  while (normals.length < 12) { const c = pick(NORMALS, rng); if (!seen.has(c.code)) { seen.add(c.code); normals.push(c.code); } }
  return { normals, legend: pick(LEGENDS, rng).code };
}

// one legal mutation: swap a random non-legendary for another not already present, OR swap the legendary
function mutate(genome, rng) {
  const g = { normals: genome.normals.slice(), legend: genome.legend };
  if (rng() < 0.15 && LEGENDS.length > 1) {
    let nl; do { nl = pick(LEGENDS, rng).code; } while (nl === g.legend);
    g.legend = nl;
  } else {
    const i = Math.floor(rng() * 12);
    const have = new Set(g.normals);
    let nc; do { nc = pick(NORMALS, rng).code; } while (have.has(nc));
    g.normals[i] = nc;
  }
  return g;
}

function genomeToDeck(genome) {
  const deck = [];
  for (const code of genome.normals) { const c = byCode.get(code); deck.push({ ...c }, { ...c }); }
  deck.push({ ...byCode.get(genome.legend) });
  return deck;
}

// win-rate of `genome` vs the gauntlet, both seats, greedy on both sides. Fixed seeds → stable comparison.
function fitness(genome, gauntlet, gamesEach) {
  const me = genomeToDeck(genome);
  let wins = 0, games = 0;
  for (let gi = 0; gi < gauntlet.length; gi++) {
    const opp = genomeToDeck(gauntlet[gi]);
    for (let k = 0; k < gamesEach; k++) {
      const seed = (gi * 1000 + k) * 2 + 1;
      let r = E.runMatch(me, opp, seed, [E.greedyAgent, E.greedyAgent]);     // me = P0
      if (r.winner === 0) wins++; games++;
      r = E.runMatch(opp, me, seed + 1, [E.greedyAgent, E.greedyAgent]);     // me = P1
      if (r.winner === 1) wins++; games++;
    }
  }
  return wins / games;
}

function genomeKey(g) { return g.normals.slice().sort().join(',') + '|' + g.legend; }
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
function describe(genome) {
  const name = (code) => deEnt((byCode.get(code) || {}).name || code);
  return { legend: name(genome.legend), cards: genome.normals.map(name).sort() };
}

function main() {
  const iterations = Number(process.argv[2]) || 300;
  const gauntletSize = Number(process.argv[3]) || 24;
  const gamesEach = Number(process.argv[4]) || 2;
  const rng = makeOptRng(12345);

  // fixed gauntlet (same every run so fitness is comparable across sessions)
  const grng = makeOptRng(999);
  const gauntlet = Array.from({ length: gauntletSize }, () => randomGenome(grng));

  let current, currentFit, best, bestFit, startIter = 0, evals = 0;
  if (fs.existsSync(STATE_FILE)) {
    const st = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    current = st.current; currentFit = st.currentFit; best = st.best; bestFit = st.bestFit; startIter = st.iter; evals = st.evals || 0;
    console.log(`resuming from iter ${startIter} (best ${(bestFit * 100).toFixed(1)}%)`);
  } else {
    current = randomGenome(rng); currentFit = fitness(current, gauntlet, gamesEach); evals++;
    best = current; bestFit = currentFit;
    console.log(`start: ${(currentFit * 100).toFixed(1)}%`);
  }

  for (let it = startIter; it < iterations; it++) {
    const cand = mutate(current, rng);
    const candFit = fitness(cand, gauntlet, gamesEach); evals++;
    if (candFit >= currentFit) { current = cand; currentFit = candFit; }  // accept equal-or-better (plateau walk)
    if (candFit > bestFit) { best = cand; bestFit = candFit; console.log(`  iter ${it}: new best ${(bestFit * 100).toFixed(1)}%`); }
    if (it % 20 === 0) fs.writeFileSync(STATE_FILE, JSON.stringify({ current, currentFit, best, bestFit, iter: it + 1, evals }));
  }
  fs.writeFileSync(STATE_FILE, JSON.stringify({ current, currentFit, best, bestFit, iter: iterations, evals }));

  console.log(`\n=== BEST after ${iterations} iters (${evals} evals) — ${(bestFit * 100).toFixed(1)}% vs gauntlet ===`);
  const d = describe(best);
  console.log('Legendary:', d.legend);
  console.log('Cards (×2 each):');
  for (const c of d.cards) console.log('  -', c);
}

main();
