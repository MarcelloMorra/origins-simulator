/*
 * Origins TCG — Phase 4b search agent (flat Monte Carlo rollout agent, "MCTS-lite").
 *
 * The greedy agent is one-ply and pilots synergy/control decks badly. This agent looks ahead by
 * SIMULATION: for the player's turn it generates several candidate full-turn plans (the greedy plan
 * + randomised plans), and scores each by R rollouts to the end of the game — clone the state, re-seed
 * the RNG (so the stochastic future varies), apply the candidate for us + greedy for the opponent, then
 * play greedy-vs-greedy to a result. It plays the plan with the best expected win-rate.
 *
 * Stateful: computes one plan per (round,pid) and dispenses it move-by-move to planActions.
 * Perfect-information rollouts (uses the real decks/hands) — a v1 simplification; symmetric, and far
 * better than greedy at valuing sequencing/synergy. Slow by design → used to re-evaluate top decks.
 *
 * makeSearchAgent({candidates=6, rollouts=8}) → an agent(g,pid) usable anywhere greedyAgent is.
 */
const E = require('./engine');

const SAFETY = 200;
const planToMoves = (actions) => actions.map((a) => ({ code: a.card.code, lane: a.lane, slot: a.slot, isSpell: a.isSpell }));

// map a cached plan (codes) to resolvePlayer-style actions against a specific game's hand
function movesToActions(g, pid, moves) {
  const used = new Set();
  const out = [];
  for (const mv of moves) {
    const hand = g.players[pid].hand;
    let idx = -1;
    for (let i = 0; i < hand.length; i++) { if (hand[i].code === mv.code && !used.has(i)) { idx = i; break; } }
    if (idx < 0) continue;
    used.add(idx);
    out.push({ card: hand[idx], lane: mv.lane, slot: mv.slot, isSpell: mv.isSpell });
  }
  return out;
}

// play the current round on a clone with (my plan, opponent greedy), then greedy-vs-greedy to the end
function rollout(g, pid, moves, seed) {
  const c = E.cloneGame(g);
  c.rng = E.makeRng(seed);
  const opp = 1 - pid;
  const oppActions = E.planActions(c, opp, E.greedyAgent, E.roundMana(c, c.players[opp])).actions;
  const myActions = movesToActions(c, pid, moves);
  const byPid = { [pid]: myActions, [opp]: oppActions };
  const prio = c.priority;
  E.resolvePlayer(c, prio, byPid[prio]);
  E.resolvePlayer(c, 1 - prio, byPid[1 - prio]);
  const battery = c.locations && c.locations.some((l) => l && l.slug === 'mana-battery');
  // leftover mana for carry isn't tracked here (minor); reset to 0
  c.players[0]._manaCarry = 0; c.players[1]._manaCarry = 0; void battery;
  E.combatPhase(c);
  c.priority = 1 - c.priority;
  for (c.round = c.round + 1; c.round <= SAFETY && c.winner === null; c.round++) E.playRound(c, [E.greedyAgent, E.greedyAgent]);
  if (c.winner === -1 || c.winner == null) return 0.5;
  return c.winner === pid ? 1 : 0;
}

function candidatePlans(g, pid, n) {
  const budget = E.roundMana(g, g.players[pid]);
  const seen = new Set();
  const plans = [];
  const add = (actions) => { const mv = planToMoves(actions); const key = mv.map((m) => m.code + m.lane + m.slot).join('|'); if (!seen.has(key)) { seen.add(key); plans.push(mv); } };
  add(E.planActions(g, pid, E.greedyAgent, budget).actions);   // the greedy line
  for (let i = 0; i < n && plans.length < n + 1; i++) add(E.planActions(g, pid, E.randomAgent, budget).actions); // alternatives
  return plans;
}

function makeSearchAgent(opts = {}) {
  const CAND = opts.candidates ?? 6;   // number of RANDOM alternative plans (the greedy plan is always included)
  const ROLL = opts.rollouts ?? 8;     // rollouts per candidate
  let cache = { round: -1, pid: -1, moves: [], salt: 0 };

  return function searchAgent(g, pid) {
    if (cache.round !== g.round || cache.pid !== pid) {
      const plans = candidatePlans(g, pid, CAND);
      let best = plans[0], bestScore = -1;
      for (let pi = 0; pi < plans.length; pi++) {
        let wins = 0;
        for (let r = 0; r < ROLL; r++) wins += rollout(g, pid, plans[pi], (g.round * 2654435761 + pid * 40503 + pi * 2246822519 + r * 3266489917) >>> 0);
        const score = wins / ROLL;
        if (score > bestScore) { bestScore = score; best = plans[pi]; }
      }
      cache = { round: g.round, pid, moves: best.slice(), salt: 0 };
    }
    // dispense the cached plan move-by-move against the CURRENT hand
    const hand = g.players[pid].hand;
    while (cache.moves.length) {
      const mv = cache.moves[0];
      const idx = hand.findIndex((c) => c.code === mv.code);
      cache.moves.shift();
      if (idx >= 0) return { handIndex: idx, lane: mv.lane, slot: mv.slot };
    }
    return null;
  };
}

module.exports = { makeSearchAgent };

// CLI: MCTS vs greedy head-to-head on random decks (both seats) — proves the search agent is stronger
if (require.main === module) {
  const N = Number(process.argv[2]) || 40;
  const ROLL = Number(process.argv[3]) || 8;
  const pool = E.loadCards();
  const mcts = makeSearchAgent({ candidates: 6, rollouts: ROLL });
  let mctsWins = 0, games = 0;
  for (let i = 0; i < N; i++) {
    const dM = E.randomDeck(pool, E.makeRng(i * 131 + 7)), dG = E.randomDeck(pool, E.makeRng(i * 131 + 19));
    if (E.runMatch(dM, dG, i * 31 + 1, [mcts, E.greedyAgent]).winner === 0) mctsWins++; games++;
    if (E.runMatch(dG, dM, i * 31 + 2, [E.greedyAgent, mcts]).winner === 1) mctsWins++; games++;
  }
  console.log(`MCTS (rollouts=${ROLL}) vs greedy: ${(100 * mctsWins / games).toFixed(1)}% over ${games} games`);
}
