// Re-validate real meta decks under the MCTS agent vs random decks (greedy-piloted).
// Greedy-piloted baseline was ~49% (greedy pilots synergy/control badly).
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const decks = require('./data/meta_decks.json');

const pool = E.loadCards();
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(pool.map((c) => [norm(c.name), c]));
function toDeck(d) {
  const out = [];
  for (const n of d.cards) { const c = byName.get(norm(n)); out.push({ ...c }, { ...c }); }
  out.push({ ...byName.get(norm(d.legend)) });
  return out;
}

const OPPS = Number(process.argv[2]) || 8;
const ROLL = Number(process.argv[3]) || 5;
const mcts = makeSearchAgent({ candidates: 4, rollouts: ROLL });

console.log(`--- real meta deck (MCTS rollouts=${ROLL}) vs RANDOM deck (greedy), ${OPPS} opps/seat ---`);
let TW = 0, TG = 0;
for (let i = 0; i < decks.length; i++) {
  const md = toDeck(decks[i]);
  let w = 0, g = 0;
  for (let j = 0; j < OPPS; j++) {
    const rnd = E.randomDeck(pool, E.makeRng(i * 997 + j * 7 + 1));
    if (E.runMatch(md, rnd, j * 4 + 1, [mcts, E.greedyAgent]).winner === 0) w++; g++;
    if (E.runMatch(rnd, md, j * 4 + 3, [E.greedyAgent, mcts]).winner === 1) w++; g++;
  }
  TW += w; TG += g;
  console.log('  ' + (100 * w / g).toFixed(0).padStart(3) + '%  ' + decks[i].name);
}
console.log('  OVERALL meta(MCTS) vs random(greedy): ' + (100 * TW / TG).toFixed(1) + '%   (greedy-piloted baseline ~49%)');
