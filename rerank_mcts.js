// Round-robin re-rank of the meta decks, piloted by the MCTS agent (both sides).
// Each deck's score = win-rate vs all OTHER meta decks, both seats. Usage: node rerank_mcts.js [games=1] [rollouts=4]
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const decks = require('./data/meta_decks.json');

const pool = E.loadCards();
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(pool.map((c) => [norm(c.name), c]));
const toDeck = (d) => { const o = []; for (const n of d.cards) { const c = byName.get(norm(n)); o.push({ ...c }, { ...c }); } o.push({ ...byName.get(norm(d.legend)) }); return o; };

const G = Number(process.argv[2]) || 1;
const ROLL = Number(process.argv[3]) || 4;
const agent = makeSearchAgent({ candidates: 4, rollouts: ROLL });
const built = decks.map(toDeck);
const wins = decks.map(() => 0), games = decks.map(() => 0);

for (let i = 0; i < decks.length; i++) {
  for (let j = i + 1; j < decks.length; j++) {
    for (let k = 0; k < G; k++) {
      const s = (i * 101 + j * 7 + k) * 2 + 1;
      let r = E.runMatch(built[i], built[j], s, [agent, agent]);       // i = P0
      if (r.winner === 0) wins[i]++; else if (r.winner === 1) wins[j]++;
      games[i]++; games[j]++;
      r = E.runMatch(built[j], built[i], s + 1, [agent, agent]);       // i = P1
      if (r.winner === 1) wins[i]++; else if (r.winner === 0) wins[j]++;
      games[i]++; games[j]++;
    }
  }
}

const ranked = decks.map((d, i) => ({ name: d.name, wr: wins[i] / games[i], g: games[i] })).sort((a, b) => b.wr - a.wr);
console.log(`MCTS round-robin (rollouts=${ROLL}, ${G} game(s)/pairing/seat) — win-rate vs the field:`);
for (const r of ranked) console.log('  ' + (100 * r.wr).toFixed(0).padStart(3) + '%  ' + r.name);
