#!/usr/bin/env node
/*
 * Origins TCG — engine core (Phase 1).
 *
 * Runs full matches with VANILLA minions only (no abilities/keywords yet — Phase 2).
 * Two random agents. Purpose: validate the rules skeleton end-to-end (terminates,
 * ~balanced win rate in the mirror, sane game lengths), a base to graft abilities on.
 *
 * ── RULES: CONFIRMED vs ASSUMED ─────────────────────────────────────────────
 * CONFIRMED (from Steam/community): 3 lanes; each location holds 3 cards per player;
 *   deck 25 (2× of 12 non-legendary + 1 legendary); start 4, draw 1/round, 1 mulligan;
 *   mana starts 2, +1/round, cap 10; win by destroying 2 opponent barriers (same one
 *   counts twice); barrier HP 20, regen to 40 after destruction; simultaneous reveal;
 *   units fight ("Power is what you hit for, Health is what you take"); overdraw from an
 *   empty deck deals damage.
 * ASSUMED — TODO(verify) against the real game (watch a match / Discord / tutorial):
 *   [A1] Combat targeting: a minion in lane L slot i fights the enemy minion "across
 *        from" it (same slot i). (Strongly implied by cards "...the enemy across from me".)
 *   [A2] Minions PERSIST in their slot and fight EVERY round until they die (lane-combat,
 *        not Marvel-Snap power-totals). Implied by First Strike/Deathtouch/Health.
 *   [A3] An unblocked minion (no enemy across) deals its Power to the enemy barrier of
 *        that lane. This is how barriers take damage.
 *   [A4] Combat is simultaneous; both take damage; a unit at ≤0 health dies.
 *   [A5] Mana is a per-round pool that refreshes to the round's amount (not accumulated).
 *   [A6] Overdraw damage: NOT modeled in Phase 1 (no-op) — target unknown.
 *   [A7] Round cap 12 to guarantee termination; if reached, winner = fewer barrier
 *        destructions suffered, else most total barrier damage dealt, else draw.
 * Every [Ax] is localized below so correcting it is a one-spot edit.
 */
const fs = require('fs');
const path = require('path');

const LANES = 3, SLOTS = 3, BARRIER_HP = 20, BARRIER_REGEN = 40;
const MANA_START = 2, MANA_CAP = 10, DECK_SIZE = 25, START_HAND = 4, MAX_ROUNDS = 12;
const WIN_DESTRUCTIONS = 2;

// ── deterministic RNG (seedable, so runs are reproducible) ──
function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const randint = (rng, n) => Math.floor(rng() * n);
function shuffle(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = randint(rng, i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

// ── cards ──
function loadMinions() {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'cards.json'), 'utf8'));
  // Phase 1: only vanilla-usable minions (have power/health, not tokens).
  return all.filter((c) => c.type === 'Minion' && c.power != null && c.health != null && !c.isToken);
}

// Build a legal-ish random 25-card deck: 12 distinct non-legendary ×2 + 1 legendary.
function randomDeck(pool, rng) {
  const legends = pool.filter((c) => c.rarity === 'Legendary');
  const normals = pool.filter((c) => c.rarity !== 'Legendary');
  const pickDistinct = (arr, n) => shuffle(arr.slice(), rng).slice(0, n);
  const twelve = pickDistinct(normals, 12);
  const legend = legends.length ? legends[randint(rng, legends.length)] : pickDistinct(normals, 1)[0];
  const deck = [];
  for (const c of twelve) { deck.push(c, c); } // 2 copies
  deck.push(legend);
  return deck.map((c) => ({ ...c })); // card templates; instances made on play
}

// ── game state ──
function newGame(deckA, deckB, rng) {
  const mkPlayer = (deck) => ({
    deck: shuffle(deck.slice(), rng),
    hand: [],
    mana: 0,
    destructions: 0,          // barrier destructions SUFFERED (lose at WIN_DESTRUCTIONS)
    barriers: Array.from({ length: LANES }, () => BARRIER_HP),
    damageDealt: 0,           // tiebreak bookkeeping
  });
  const g = {
    rng,
    players: [mkPlayer(deckA), mkPlayer(deckB)],
    // board[lane][player] = array of SLOTS slots, each null or a minion instance
    board: Array.from({ length: LANES }, () => [newRow(), newRow()]),
    round: 0,
    winner: null,
  };
  for (const p of g.players) for (let i = 0; i < START_HAND; i++) draw(g, p);
  return g;
}
const newRow = () => Array.from({ length: SLOTS }, () => null);

function draw(g, p) {
  if (p.deck.length === 0) { /* [A6] overdraw damage — TODO(verify) */ return; }
  p.hand.push(p.deck.pop());
}

// ── a round ──
function playPhase(g, pid, agent) {
  const p = g.players[pid];
  p.mana = Math.min(MANA_START + g.round - 1, MANA_CAP); // [A5] per-round pool, round starts at 1
  let move;
  // greedily let the agent play cards until it passes or can't
  while ((move = agent(g, pid))) {
    const { handIndex, lane, slot } = move;
    const card = p.hand[handIndex];
    if (!card || card.mana > p.mana) break;
    if (g.board[lane][pid][slot] !== null) break;
    g.board[lane][pid][slot] = { code: card.code, name: card.name, power: card.power, health: card.health };
    p.mana -= card.mana;
    p.hand.splice(handIndex, 1);
  }
}

// [A1][A2][A3][A4] combat resolution
function combatPhase(g) {
  for (let lane = 0; lane < LANES; lane++) {
    for (let slot = 0; slot < SLOTS; slot++) {
      const a = g.board[lane][0][slot], b = g.board[lane][1][slot];
      if (a && b) {                     // [A1] fight the unit across from me
        const ap = a.power, bp = b.power; // [A4] simultaneous
        a.health -= bp; b.health -= ap;
      } else if (a && !b) {             // [A3] unblocked → hit enemy barrier
        damageBarrier(g, 1, lane, a.power);
      } else if (b && !a) {
        damageBarrier(g, 0, lane, b.power);
      }
    }
  }
  // remove the dead (On Death = Phase 2)
  for (let lane = 0; lane < LANES; lane++)
    for (let pid = 0; pid < 2; pid++)
      for (let slot = 0; slot < SLOTS; slot++) {
        const m = g.board[lane][pid][slot];
        if (m && m.health <= 0) g.board[lane][pid][slot] = null;
      }
}

function damageBarrier(g, ownerPid, lane, dmg) {
  const p = g.players[ownerPid];
  g.players[1 - ownerPid].damageDealt += dmg;
  p.barriers[lane] -= dmg;
  if (p.barriers[lane] <= 0) {
    p.destructions += 1;
    p.barriers[lane] = BARRIER_REGEN; // regen tougher
    if (p.destructions >= WIN_DESTRUCTIONS && g.winner === null) g.winner = 1 - ownerPid;
  }
}

function runMatch(deckA, deckB, seed) {
  const rng = makeRng(seed);
  const g = newGame(deckA, deckB, rng);
  for (g.round = 1; g.round <= MAX_ROUNDS && g.winner === null; g.round++) {
    for (const p of g.players) draw(g, p);
    playPhase(g, 0, randomAgent);
    playPhase(g, 1, randomAgent);
    combatPhase(g);
  }
  if (g.winner === null) { // [A7] tiebreak
    const [x, y] = g.players;
    if (x.destructions !== y.destructions) g.winner = x.destructions < y.destructions ? 0 : 1;
    else if (x.damageDealt !== y.damageDealt) g.winner = x.damageDealt > y.damageDealt ? 0 : 1;
    else g.winner = -1; // draw
  }
  return { winner: g.winner, rounds: g.round - 1 };
}

// ── random agent: returns one legal play or null to stop ──
function randomAgent(g, pid) {
  const p = g.players[pid];
  const plays = [];
  for (let h = 0; h < p.hand.length; h++) {
    if (p.hand[h].mana > p.mana) continue;
    for (let lane = 0; lane < LANES; lane++)
      for (let slot = 0; slot < SLOTS; slot++)
        if (g.board[lane][pid][slot] === null) plays.push({ handIndex: h, lane, slot });
  }
  if (!plays.length) return null;
  if (g.rng() < 0.25) return null; // sometimes hold mana
  return plays[randint(g.rng, plays.length)];
}

// ── CLI: run N matches, report ──
if (require.main === module) {
  const N = Number(process.argv[2]) || 2000;
  const pool = loadMinions();
  let wins = [0, 0], draws = 0, roundSum = 0;
  for (let i = 0; i < N; i++) {
    const rng = makeRng(i + 1);
    const a = randomDeck(pool, rng), b = randomDeck(pool, rng);
    const r = runMatch(a, b, i * 7919 + 1);
    if (r.winner === -1) draws++; else wins[r.winner]++;
    roundSum += r.rounds;
  }
  console.log(`pool: ${pool.length} minion vanilla-giocabili`);
  console.log(`${N} partite random-vs-random:`);
  console.log(`  P0 ${wins[0]} (${(100 * wins[0] / N).toFixed(1)}%) · P1 ${wins[1]} (${(100 * wins[1] / N).toFixed(1)}%) · patta ${draws}`);
  console.log(`  durata media: ${(roundSum / N).toFixed(1)} round`);
  console.log(`  (atteso: ~50/50, nessun crash, durate plausibili ≤ ${MAX_ROUNDS})`);
}

module.exports = { runMatch, newGame, loadMinions, randomDeck, makeRng };
