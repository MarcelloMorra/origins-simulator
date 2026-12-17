/*
 * Origins TCG — "refine" mode: improve an EXISTING deck without changing its identity.
 *
 * Local search (single-card-swap hill-climb) around a seed deck, judged under the MCTS agent (both
 * sides) vs a field of the other meta decks. Each iteration tries a few candidate swaps for one slot
 * and keeps the best one that raises the win-rate. Keeps the deck's archetype — it only tunes it.
 *
 * Usage: node refine.js "<deck name substring>" [iterations=12] [candidatesPerSlot=4] [rollouts=3] [gamesPerOpp=1]
 *        node refine.js all ...   (refine every meta deck)
 */
const E = require('./engine');
const { makeSearchAgent } = require('./mcts');
const DECKS = require('./data/meta_decks.json');

const POOL = E.loadCards();
const NORMALS = POOL.filter((c) => c.rarity !== 'Legendary');
const LEGENDS = POOL.filter((c) => c.rarity === 'Legendary');
const byCode = new Map(POOL.map((c) => [c.code, c]));
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const norm = (s) => deEnt(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map(POOL.map((c) => [norm(c.name), c]));

function deckToGenome(d) { return { normals: d.cards.map((n) => byName.get(norm(n)).code), legend: byName.get(norm(d.legend)).code }; }
function genomeToDeck(g) { const o = []; for (const code of g.normals) { const c = byCode.get(code); o.push({ ...c }, { ...c }); } o.push({ ...byCode.get(g.legend) }); return o; }
const cardName = (code) => deEnt((byCode.get(code) || {}).name || code);

function makeRng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const pick = (a, rng) => a[Math.floor(rng() * a.length)];

function main() {
  const which = process.argv[2] || 'all';
  const ITERS = Number(process.argv[3]) || 12;
  const CAND = Number(process.argv[4]) || 4;
  const ROLL = Number(process.argv[5]) || 3;
  const GPO = Number(process.argv[6]) || 1;
  const agent = makeSearchAgent({ candidates: 4, rollouts: ROLL });
  const rng = makeRng(777);

  const targets = which === 'all' ? DECKS : DECKS.filter((d) => norm(d.name).includes(norm(which)));
  if (!targets.length) { console.log('no deck matches', which); return; }

  for (const target of targets) {
    const fieldGenomes = DECKS.filter((d) => d !== target).map(deckToGenome).map(genomeToDeck);
    const fitness = (genome) => {
      const me = genomeToDeck(genome);
      let w = 0, g = 0;
      for (let j = 0; j < fieldGenomes.length; j++) {
        for (let k = 0; k < GPO; k++) {
          const s = (j * 97 + k) * 2 + 1;
          if (E.runMatch(me, fieldGenomes[j], s, [agent, agent]).winner === 0) w++; g++;
          if (E.runMatch(fieldGenomes[j], me, s + 1, [agent, agent]).winner === 1) w++; g++;
        }
      }
      return w / g;
    };

    let cur = deckToGenome(target);
    let curFit = fitness(cur);
    const startFit = curFit;
    const swaps = [];
    for (let it = 0; it < ITERS; it++) {
      const slot = Math.floor(rng() * 13); // 0..11 = non-leg, 12 = legendary
      const have = new Set(cur.normals);
      let best = null, bestFit = curFit, bestDesc = null;
      for (let c = 0; c < CAND; c++) {
        const cand = { normals: cur.normals.slice(), legend: cur.legend };
        let outName, inName;
        if (slot === 12) {
          let nl; do { nl = pick(LEGENDS, rng).code; } while (nl === cur.legend);
          outName = cardName(cur.legend); inName = cardName(nl); cand.legend = nl;
        } else {
          let nc; do { nc = pick(NORMALS, rng).code; } while (have.has(nc));
          outName = cardName(cur.normals[slot]); inName = cardName(nc); cand.normals[slot] = nc;
        }
        const f = fitness(cand);
        if (f > bestFit) { bestFit = f; best = cand; bestDesc = `${outName} → ${inName}`; }
      }
      if (best) { cur = best; curFit = bestFit; swaps.push(`${bestDesc}  (+${((bestFit - startFit) * 100).toFixed(0)}pp cumul.)`); }
    }

    console.log(`\n=== ${target.name} ===`);
    console.log(`win-rate vs field: ${(startFit * 100).toFixed(0)}%  →  ${(curFit * 100).toFixed(0)}%`);
    if (!swaps.length) console.log('  (no improving single-card swap found — already locally optimal for this field/budget)');
    else { console.log('  swaps:'); for (const s of swaps) console.log('    - ' + s); }
    console.log('  legendary:', cardName(cur.legend));
    console.log('  cards:', cur.normals.map(cardName).sort().join(', '));
  }
}

main();
