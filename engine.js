#!/usr/bin/env node
/*
 * Origins TCG — engine core (Phase 1).
 *
 * Runs full matches with VANILLA minions only (no abilities/keywords yet — Phase 2).
 * Two random agents. Purpose: validate the rules skeleton end-to-end (terminates,
 * ~balanced win rate in the mirror, sane game lengths), a base to graft abilities on.
 *
 * ── RULES: CONFIRMED vs ASSUMED ─────────────────────────────────────────────
 * CONFIRMED (Steam/community + Marcello validated against the live game 2026-12-17):
 *   3 lanes; each location holds 3 cards per player; deck 25 (2× of 12 non-legendary
 *   + 1 legendary); start 4, draw 1/round, 1 mulligan; win by destroying 2 opponent
 *   barriers (same one counts twice); barrier HP 20, regen to 40; simultaneous reveal.
 *   [A1] ✅ a minion fights the enemy "across from" it (same lane+slot). Abilities can
 *        retarget this later (Phase 2).
 *   [A2] ✅ minions PERSIST and fight EVERY round while health > 0 (lane-combat).
 *   [A3] ✅ an unblocked minion (no enemy across) deals its Power to the enemy barrier.
 *   [A4] ✅ simultaneous mutual damage, Power→Health, die at ≤0, survivor keeps reduced
 *        health. Verified: 2/2 vs 3/3 → the 2/2 dies, the 3/3 becomes 3/1.
 *   [A5] ✅ mana is a per-round refreshing pool = round+1, cap 10 (round1=2 … round5=6).
 *        Fields/spells may raise it past 10 (Phase 2/3).
 * STILL ASSUMED — TODO(verify):
 *   [A6] Overdraw-from-empty-deck damage: NOT modeled (no-op) — target unknown.
 *   [A7] Round cap 12 + tiebreak (fewer destructions, else more damage) — is there a real
 *        turn limit? unknown; only affects games that never reach 2 destructions.
 *   [A8] ✅ a minion fights the SAME round it is revealed (confirmed by Marcello 2026-12-17).
 * COMBAT KEYWORDS — all CONFIRMED by Marcello 2026-12-17:
 *   [K1] ✅ First Strike: strikes before a non-FS foe; if the foe dies, it deals no riposte.
 *   [K2] ✅ Double Attack: attacks a SECOND time ONLY if it SURVIVED the first exchange.
 *        [K2a] if the across foe died, the 2nd swing hits the barrier.
 *   [K3] ✅ Deathtouch: any damage it deals is lethal to the struck minion.
 *   [K4] ✅ Trample: when it kills the across minion, excess damage carries to the barrier.
 *   [K5] ✅ Shield: negates the first damage instance taken, then is consumed.
 *   [K6] ✅ no First Strike either side → simultaneous; both sides' hits are committed.
 *   [K7] ✅ Snipe N: deals N directly to the enemy barrier in front (ranged, ignores the
 *        blocker), each round, in addition to normal combat. N parsed from ability text.
 */
const fs = require('fs');
const path = require('path');
const { ABILITIES } = require('./abilities');
const { LOCATIONS } = require('./locations');

const LANES = 3, SLOTS = 3, BARRIER_HP = 20, BARRIER_REGEN = 40;
const MANA_START = 2, MANA_CAP = 10, DECK_SIZE = 25, START_HAND = 4, MAX_HAND = 10;
const SAFETY_ROUNDS = 200; // no real round cap — FATIGUE always ends the game; this just guards against an infinite loop
const WIN_DESTRUCTIONS = 2;
// Generic combat keywords applied automatically from each card's `keywords` field.
// Semantics are ASSUMPTIONS [K1]–[K5] pending validation (see combat resolver below).
const COMBAT_KW = new Set(['First Strike', 'Double Attack', 'Deathtouch', 'Trample', 'Shield', 'Defender', 'Rebirth']);
// Keywords NOT captured by the scraper — parse from text when they appear as the card's OWN
// keyword token (line start / after "/" or ","), NOT inside a phrase ("...with Defender",
// "On Death and Rebirth abilities don't happen").
const isDefenderCard = (ability) => /(?:^|[\n/])\s*Defender\b/.test(ability || '');
const isRebirthCard = (ability) => /(?:^|[\n/,])\s*Rebirth\b/.test(ability || '');

// ── deterministic RNG (seedable, so runs are reproducible) ──
function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const randint = (rng, n) => Math.floor(rng() * n);
function shuffle(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = randint(rng, i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

// ── cards ──
// The 55 "hidden in game files" cards on originsvault are NOT in the live game —
// exclude them from the playable pool so decks/optimizer use only real cards.
let _hidden = null;
function hiddenCodes() {
  if (!_hidden) { try { _hidden = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'hidden_codes.json'), 'utf8'))); } catch (_) { _hidden = new Set(); } }
  return _hidden;
}

function loadMinions() {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'cards.json'), 'utf8'));
  const H = hiddenCodes();
  // Phase 1: only vanilla-usable minions (have power/health, not tokens, not hidden).
  return all.filter((c) => c.type === 'Minion' && c.power != null && c.health != null && !c.isToken && !H.has(c.code));
}

// Phase 3: full playable pool — minions AND spells (spells have mana, no power/health); real cards only.
function loadCards() {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'cards.json'), 'utf8'));
  const H = hiddenCodes();
  return all.filter((c) => (c.type === 'Minion' || c.type === 'Spell') && c.mana != null && !c.isToken && !H.has(c.code));
}
// code → card template (for return-to-hand); built once.
let _cardIndex = null;
function cardByCode(code) { if (!_cardIndex) { _cardIndex = {}; for (const c of loadCards()) _cardIndex[c.code] = c; } return _cardIndex[code]; }
let _nameIndex = null;
const _norm = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').toLowerCase().replace(/[^a-z0-9]/g, '');
function cardByName(name) { if (!_nameIndex) { _nameIndex = {}; for (const c of loadCards()) _nameIndex[_norm(c.name)] = c; } return _nameIndex[_norm(name)]; }

// Legendary Powers — fire at GAME START (your 1 legendary is your "champion": its power triggers even while the
// card itself sits in your deck). 13 add a card to hand (3 'cost 1 less'); 2 summon a token. [originsmeta, 2026-12-17]
const LEG_POWERS = {
  C00012_MC: { add: 'Defense Matrix', less: true },                                  // King Arthur
  C00042_SC: { summon: { code: 'ZOMBIE', name: 'Zombie', power: 2, health: 2 }, mode: 'random' }, // Legion of the Dead
  C00046_MC: { summon: { code: 'LITTLEPIG', name: 'Little Pig', power: 1, health: 1 }, mode: 'eachLane' }, // Three Not So Little Pigs
  C00063_MC: { add: 'Twister Toss', less: true },                                    // Dorothy (patched 2026-12-17: costs 1 less)
  C00065_MC: { add: 'Bullseye', less: true },                                        // Robin Hood
  C00075_MC: { add: "Merlin's Prophecy", less: true },                               // Merlin (patched 2026-12-17: costs 1 less)
  C00115_MC: { token: { code: 'REFLECTION', name: 'Reflection', mana: 1, type: 'Spell' } }, // Mulan
  C00116_MC: { add: 'Glass Slipper' },                                               // Cinderella
  C00175_MC: { add: 'Poison Apple', less: true },                                    // Wicked Stepmother
  C00176_MC: { token: { code: 'OFFWITHHEAD', name: 'Off With Your Head!', mana: 3, type: 'Spell' } }, // Queen of Hearts
  C00118_MC: { token: { code: 'BRIDES', name: 'Brides of Dracula', mana: 2, type: 'Minion', power: 2, health: 2 } }, // Dracula
  C00313_MC: { add: "It's Alive!" },                                                 // Dr. Frank
  C00314_MC: { token: { code: 'TOOLS', name: "Van Helsing's Tools", mana: 0, type: 'Spell' } }, // Van Helsing
  C00318_MC: { add: "Dragon's Breath" },                                             // Beowulf
  C00326_MC: { token: { code: 'PHANTOMMASK', name: "Phantom's Mask", mana: 1, type: 'Spell' } }, // Phantom of the Opera
};
function legendaryPower(g, pid, code) {
  const spec = LEG_POWERS[code];
  if (!spec) return;
  if (spec.add) { const c = cardByName(spec.add); if (c) { const card = { ...c, created: true }; if (spec.less) card.mana = Math.max(0, (card.mana || 0) - 1); addCardToHand(g, pid, card); } }
  else if (spec.token) { addCardToHand(g, pid, { ...spec.token, created: true }); }
  else if (spec.summon) {
    if (spec.mode === 'eachLane') { for (let l = 0; l < LANES; l++) { const em = []; for (let s = 0; s < SLOTS; s++) if (g.board[l][pid][s] === null) em.push([l, s]); if (em.length) placeTokens(g, pid, spec.summon, [em[0]], 1); } }
    else { const em = []; for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) if (g.board[l][pid][s] === null) em.push([l, s]); placeTokens(g, pid, spec.summon, em, 1); }
  }
}
let _realPool = null;
function realPool() { if (!_realPool) _realPool = loadCards(); return _realPool; }
let _locPool = null;
function locPool() { if (!_locPool) { try { _locPool = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'locations.json'), 'utf8')); } catch (_) { _locPool = []; } } return _locPool; }

// Build a legal-ish random 25-card deck: 12 distinct non-legendary ×2 + 1 legendary.
// Legal deck (confirmed Marcello 2026-12-17): EXACTLY 25 cards = 12 DISTINCT non-legendary cards each as 2 copies (24)
// + EXACTLY 1 legendary (single copy). No other shape is legal — this is the whole Phase-4 search space.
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
    manaBonusNext: 0,         // one-shot mana added next round (e.g. Rumple)
    manaPermanent: 0,         // permanent mana modifier (e.g. El Charro Negro), can exceed cap
    destructions: 0,          // barrier destructions SUFFERED (lose at WIN_DESTRUCTIONS)
    barriers: Array.from({ length: LANES }, () => BARRIER_HP),
    barriersMax: Array.from({ length: LANES }, () => BARRIER_HP), // heal cap per lane
    barrierShield: Array.from({ length: LANES }, () => false),    // Queen Guinevere: negate next hit
    barrierDestroyed: Array.from({ length: LANES }, () => 0),     // per-lane destruction count (for "losing here")
    graveyard: [],            // discarded / used cards
    damageDealt: 0,           // tiebreak bookkeeping
  });
  const g = {
    rng,
    players: [mkPlayer(deckA), mkPlayer(deckB)],
    // board[lane][player] = array of SLOTS slots, each null or a minion instance
    board: Array.from({ length: LANES }, () => [newRow(), newRow()]),
    items: Array.from({ length: LANES }, () => [newRow(), newRow()]), // space items (Food): item consumed when a character enters that space
    round: 0,
    winner: null,
    locations: [null, null, null], // one location per lane (assigned below)
    priority: Math.floor(rng() * 2),  // who reveals FIRST this round; random at game start, swaps each round
  };
  const lp = shuffle(locPool().slice(), rng);         // Phase 3: random location per lane
  for (let l = 0; l < LANES; l++) g.locations[l] = lp[l] ? { ...lp[l] } : null; // clone (per-game flags)
  for (const p of g.players) for (let i = 0; i < START_HAND; i++) draw(g, p);
  for (let pid = 0; pid < 2; pid++) { const leg = g.players[pid].deck.find((c) => c.rarity === 'Legendary'); if (leg) legendaryPower(g, pid, leg.code); } // GAME START legendary powers
  for (let l = 0; l < LANES; l++) fireLocation(g, l, 'init', {}); // one-time location effects (e.g. "add X to both hands")
  return g;
}
const newRow = () => Array.from({ length: SLOTS }, () => null);
// Food item on a space: a character entering that space eats it for +2/+2 (Gingerbread Grove, Fleet St, Witch's Oven)
function consumeItem(g, lane, pid, slot, m) {
  if (!g.items || !m) return;
  const it = g.items[lane][pid][slot];
  if (!it) return;
  if (it.type === 'Food') { m.power += 2; m.health += 2; m.maxHealth += 2; }           // +2/+2 (C00206)
  else if (it.type === 'Cookie') { m.power += 1; m.health += 1; m.maxHealth += 1; }     // +1/+1 (C00213)
  else if (it.type === 'GoldCoin') { g.players[pid].manaBonusNext = (g.players[pid].manaBonusNext || 0) + 1; } // +1 mana next round to the owner (C00177)
  g.items[lane][pid][slot] = null;
}

// add a card to a player's hand, enforcing the 10-card cap: a card that would overflow is discarded [Marcello 2026-12-17]
function addCardToHand(g, pid, card) {
  const p = g.players[pid];
  if (p.hand.length >= MAX_HAND) { p.graveyard.push(card); return false; }
  p.hand.push(card);
  return true;
}
function draw(g, p) {
  const pid = g.players.indexOf(p);
  // City of Thieves / Poltergeist Party: draw from the opponent's deck instead of your own
  const thief = g.locations && g.locations.some((l) => l && (l.slug === 'city-of-thieves' || l.slug === 'poltergeist-party'));
  const src = thief ? g.players[1 - pid] : p;
  if (src.deck.length === 0) { // FATIGUE: empty deck → each draw deals escalating damage (1,2,3,…) to ALL your barriers
    p._fatigue = (p._fatigue || 0) + 1;
    for (let l = 0; l < LANES; l++) damageBarrier(g, pid, l, p._fatigue, true); // raw: not a lane combat, no Bell Witch doubling
    return;
  }
  const c = src.deck.pop();
  if (c && c.code === 'PUMPKIN') { // burns on draw: 5 to a random own barrier, then draw again
    damageBarrier(g, pid, Math.floor(g.rng() * LANES), 5, false, null, true);
    draw(g, p);
    return;
  }
  if (addCardToHand(g, pid, c)) emit(g, 'onCardToHand', { pid }); // full hand → the excess draw is discarded
}

// Mulligan — ONCE at game start: discard any subset of the opening hand, draw that many
// replacements (the discarded cards are set ASIDE so they can't be redrawn now — copies still can),
// then shuffle the discarded cards back into the deck at random positions. [Marcello 2026-12-17]
function mulligan(g, pid, decide) {
  const p = g.players[pid];
  const toss = (decide ? decide(p.hand.slice(), g, pid) : []) || [];
  if (!toss.length) return;
  for (const c of toss) { const i = p.hand.indexOf(c); if (i >= 0) p.hand.splice(i, 1); } // set aside (out of hand AND deck)
  for (let k = 0; k < toss.length; k++) draw(g, p);                                         // redraw: can't hit the set-aside cards
  for (const c of toss) { const at = Math.floor(g.rng() * (p.deck.length + 1)); p.deck.splice(at, 0, c); } // back into deck, random slots
}
// default policy (placeholder — Phase 4 will optimise): pitch anything costing 5+ to keep an early curve
function defaultMulligan(hand) { return hand.filter((c) => c.mana > 4); }

// ── a round ──
function roundMana(g, p) { return Math.min(MANA_START + g.round - 1 + (p.manaBonusNext || 0), MANA_CAP) + (p.manaPermanent || 0) + (p._manaCarry || 0); } // [A5] (+Mana Battery carryover)

// PLAN (hidden/simultaneous): the agent selects this round's actions WITHOUT any effect firing and WITHOUT
// seeing the opponent's choices. Tentative minions mark own-side occupancy (so slots/narrow-corridor count),
// then are undone. Returns the ordered action list + leftover mana (for Mana Battery). No board/hand mutation persists.
function planActions(g, pid, agent, budget) {
  const p = g.players[pid];
  const savedMana = p.mana;   // restored at the end so a REENTRANT planActions (MCTS candidate gen) can't clobber the caller's budget
  p.mana = budget;
  const savedHand = p.hand.slice();
  const filled = [];
  const actions = [];
  let move;
  while ((move = agent(g, pid))) {
    const { handIndex, lane, slot } = move;
    const card = p.hand[handIndex];
    if (!card) break;
    const ec = effectiveCost(g, pid, card);
    if (ec > p.mana) break;
    if (card.type === 'Spell') { actions.push({ card, lane, slot, isSpell: true }); p.mana -= ec; p.hand.splice(handIndex, 1); continue; }
    if (g.board[lane][pid][slot] !== null) break;
    const ph = mkMinion(card); ph.playedRound = g.round; // tentative marker (occupancy + narrow-corridor)
    g.board[lane][pid][slot] = ph; filled.push([lane, slot]);
    actions.push({ card, lane, slot, isSpell: false }); p.mana -= ec; p.hand.splice(handIndex, 1);
  }
  const leftover = Math.max(0, p.mana);
  for (const [l, s] of filled) g.board[l][pid][s] = null; // undo tentative placements
  p.hand = savedHand;
  p.mana = savedMana;         // restore caller's mana (reentrancy-safe)
  return { actions, leftover };
}

// RESOLVE (in priority order): actually place minions / cast spells and fire onPlay + On Reveal NOW.
// The priority player resolves fully BEFORE the other → its reveals land before the other's cards exist.
function resolvePlayer(g, pid, actions) {
  const p = g.players[pid];
  for (const act of actions) {
    const hi = p.hand.indexOf(act.card);
    if (hi < 0) continue;
    p.hand.splice(hi, 1);
    if (act.isSpell) {
      castSpell(g, pid, act.card, act.lane, act.slot);
      emit(g, 'onPlay', { pid, isSpell: true, card: act.card, cost: act.card.mana });
    } else {
      const inst = mkMinion(act.card); inst.playedRound = g.round; inst._card = act.card;
      g.board[act.lane][pid][act.slot] = inst;
      consumeItem(g, act.lane, pid, act.slot, inst);
      emit(g, 'onPlay', { pid, lane: act.lane, slot: act.slot, played: inst, isSpell: false, cost: act.card.mana });
      inst.justRevealed = false; fire(g, pid, act.lane, act.slot, 'onReveal'); // reveal immediately, in priority order
    }
  }
}

// legacy immediate play (kept for tests); the round uses plan/resolve instead
function playPhase(g, pid, agent) {
  const p = g.players[pid];
  p.mana = roundMana(g, p);
  p.manaBonusNext = 0;
  const battery = g.locations && g.locations.some((l) => l && l.slug === 'mana-battery');
  let move;
  // greedily let the agent play cards until it passes or can't
  while ((move = agent(g, pid))) {
    const { handIndex, lane, slot } = move;
    const card = p.hand[handIndex];
    if (!card) break;
    const ec = effectiveCost(g, pid, card);
    if (ec > p.mana) break;
    if (card.type === 'Spell') {              // cast: resolve effect, not placed on board
      castSpell(g, pid, card, lane, slot);
      p.mana -= ec;
      p.hand.splice(handIndex, 1);
      emit(g, 'onPlay', { pid, isSpell: true, card, cost: card.mana });
      continue;
    }
    if (g.board[lane][pid][slot] !== null) break;
    const inst = mkMinion(card); inst.playedRound = g.round; inst._card = card; // keep origin card (The Mad Tea Party swaps it back into the deck)
    g.board[lane][pid][slot] = inst;
    consumeItem(g, lane, pid, slot, inst); // Food on this space
    p.mana -= ec;
    p.hand.splice(handIndex, 1);
    emit(g, 'onPlay', { pid, lane, slot, played: inst, isSpell: false, cost: card.mana });
  }
  p._manaCarry = battery ? Math.max(0, p.mana) : 0; // Mana Battery: unspent mana carries to next round
}

function castSpell(g, pid, card, lane, slot) {
  const ab = ABILITIES[card.code];
  const ctx = { g, pid, lane, slot, self: null, api, rng: g.rng };
  if (ab && ab.cast) ab.cast(ctx);
  const pl = g.players[pid];
  pl.spellsThisRound = (pl.spellsThisRound || 0) + 1;
  // Merlin: repeat the FIRST spell you play each round (one-level guard vs recursion)
  if (!g._repeating && pl.spellsThisRound === 1 && allyHasCode(g, pid, 'C00075_MC') && ab && ab.cast) {
    g._repeating = true;
    try { ab.cast(ctx); } finally { g._repeating = false; }
  }
  // Merlin's Prophecy: repeat the NEXT spell you play this round
  if (!g._repeating && pl._repeatNext && card.code !== 'C00306_SB' && ab && ab.cast) {
    pl._repeatNext = false;
    g._repeating = true;
    try { ab.cast(ctx); } finally { g._repeating = false; }
  }
}

function countCode(g, pid, code) { let n = 0; for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][pid][s]; if (m && m.code === code) n++; } return n; }
// Effective play cost after ongoing cost-auras: Sandman (your spells −1, min 1),
// Bass Reeves (opponent's spells +2), Geppetto (your created cards −2).
function effectiveCost(g, pid, card) {
  let c = card.mana;
  if (card.type === 'Spell') { c = Math.max(1, c - countCode(g, pid, 'C00275_MB')); c += 2 * countCode(g, 1 - pid, 'C00354_MB'); }
  if (card.created) c = Math.max(0, c - 2 * countCode(g, pid, 'C00105_MB'));
  if (g.locations) for (const loc of g.locations) { // location cost auras
    if (!loc) continue;
    if (loc.slug === 'goblin-market' && g.round === 4) return 5;              // all cards cost 5
    if (loc.slug === 'drury-lane') c -= 1;                                     // all cards -1
    else if (loc.slug === 'gold-spinning-wheel' && card.type === 'Spell') c -= 1; // spells -1
    else if (loc.slug === 'castle-in-the-clouds' && card.mana >= 7) c -= 1;    // 7+ cards -1
    else if (loc.slug === 'treasurers-office') c += 1;                         // all cards +1
  }
  return Math.max(0, c);
}

const parseSnipe = (ability) => { const m = /Snipe\s+(\d+)/i.exec(ability || ''); return m ? Number(m[1]) : 0; };

function mkMinion(card) {
  const kw = (card.keywords || []).filter((k) => COMBAT_KW.has(k));
  if (isDefenderCard(card.ability)) kw.push('Defender'); // not in scraped keywords; parse from text
  if (isRebirthCard(card.ability)) kw.push('Rebirth');
  return {
    code: card.code, name: card.name, power: card.power, health: card.health, maxHealth: card.health,
    alignment: card.alignment || null,
    kw: new Set(kw), shield: kw.includes('Shield'), snipe: parseSnipe(card.ability), stunned: 0, movedRound: -1, justRevealed: true,
  };
}

// ── ability triggers ──────────────────────────────────────────────────────
// ctx + api passed to ability handlers (abilities.js). api never imports engine.
function mkToken(tok) {
  const kw = (tok.keywords || []).filter((k) => COMBAT_KW.has(k));
  return { code: tok.code || 'TOKEN', name: tok.name, power: tok.power, health: tok.health, maxHealth: tok.health, alignment: tok.alignment || null, kw: new Set(kw), shield: kw.includes('Shield'), snipe: parseSnipe(tok.ability), stunned: 0, movedRound: -1, justRevealed: false, playedRound: -1 };
}
function placeTokens(g, ownerPid, tok, cells, count) {
  shuffle(cells, g.rng);
  for (const [l, s] of cells.slice(0, count)) { const inst = mkToken(tok); g.board[l][ownerPid][s] = inst; consumeItem(g, l, ownerPid, s, inst); }
}
const api = {
  across: (ctx) => ctx.g.board[ctx.lane][1 - ctx.pid][ctx.slot],
  acrossOf: (ctx, lane, slot, ownerPid) => ctx.g.board[lane][1 - ownerPid][slot],
  deal: (ctx, target, dmg) => { if (!target) return; if (target.shield) { target.shield = false; return; } const pos = findPos(ctx.g, target); target.health -= dmg * (pos ? laneDamageMult(ctx.g, pos.lane) : 1); },
  enemies: (ctx) => collectMinions(ctx.g, 1 - ctx.pid),
  allies: (ctx) => collectMinions(ctx.g, ctx.pid),
  draw: (ctx, pid) => draw(ctx.g, ctx.g.players[pid]),
  // positioned cells (alive minions) for targeting/destruction
  enemyCells: (ctx) => cellsOf(ctx.g, 1 - ctx.pid),
  allyCells: (ctx) => cellsOf(ctx.g, ctx.pid),
  laneEnemies: (ctx) => cellsOf(ctx.g, 1 - ctx.pid).filter((c) => c.lane === ctx.lane),
  laneAllies: (ctx) => cellsOf(ctx.g, ctx.pid).filter((c) => c.lane === ctx.lane && c.m !== ctx.self),
  pick: (ctx, arr) => (arr && arr.length ? arr[Math.floor(ctx.rng() * arr.length)] : null),
  enemyPlayedInLaneThisRound: (ctx) => cellsOf(ctx.g, 1 - ctx.pid).some((c) => c.lane === ctx.lane && c.m.playedRound === ctx.g.round),
  destroyAt: (ctx, cell) => { const m = ctx.g.board[cell.lane][cell.pid][cell.slot]; if (!m) return; fire(ctx.g, cell.pid, cell.lane, cell.slot, 'onDeath'); if (ctx.g.board[cell.lane][cell.pid][cell.slot] === m) ctx.g.board[cell.lane][cell.pid][cell.slot] = null; },
  swap: (ctx, c1, c2) => { const b = ctx.g.board; const t = b[c1.lane][c1.pid][c1.slot]; b[c1.lane][c1.pid][c1.slot] = b[c2.lane][c2.pid][c2.slot]; b[c2.lane][c2.pid][c2.slot] = t; },
  addManaNext: (ctx, pid) => { ctx.g.players[pid].manaBonusNext = (ctx.g.players[pid].manaBonusNext || 0) + 1; },
  damageEnemyBarrier: (ctx, lane, dmg) => damageBarrier(ctx.g, 1 - ctx.pid, lane, dmg, false, null, true),
  summonRandom: (ctx, ownerPid, tok, count) => {
    const empties = [];
    for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) if (ctx.g.board[l][ownerPid][s] === null) empties.push([l, s]);
    placeTokens(ctx.g, ownerPid, tok, empties, count);
  },
  summonElsewhere: (ctx, ownerPid, tok, excludeLane) => {
    const empties = [];
    for (let l = 0; l < LANES; l++) if (l !== excludeLane) for (let s = 0; s < SLOTS; s++) if (ctx.g.board[l][ownerPid][s] === null) empties.push([l, s]);
    placeTokens(ctx.g, ownerPid, tok, empties, 1);
  },
  summonAt: (ctx, ownerPid, tok, lane, slot) => { const inst = mkToken(tok); ctx.g.board[lane][ownerPid][slot] = inst; consumeItem(ctx.g, lane, ownerPid, slot, inst); },
  // Food item placement (location producers)
  putFoodAt: (ctx, pid, lane, slot) => { if (ctx.g.items && !ctx.g.items[lane][pid][slot]) ctx.g.items[lane][pid][slot] = { type: 'Food' }; }, // placed on a dying/empty space; consumed by the NEXT character to enter
  putFoodRandomInLane: (ctx, pid, lane) => { const em = []; for (let s = 0; s < SLOTS; s++) if (ctx.g.board[lane][pid][s] === null && !(ctx.g.items && ctx.g.items[lane][pid][s])) em.push(s); if (em.length) ctx.g.items[lane][pid][em[Math.floor(ctx.g.rng() * em.length)]] = { type: 'Food' }; },
  putItemRandomInLane: (ctx, pid, lane, type) => { const em = []; for (let s = 0; s < SLOTS; s++) if (ctx.g.board[lane][pid][s] === null && !(ctx.g.items && ctx.g.items[lane][pid][s])) em.push(s); if (em.length) ctx.g.items[lane][pid][em[Math.floor(ctx.g.rng() * em.length)]] = { type }; }, // Food/Cookie/GoldCoin item onto an empty space (Treasure Trove)
  summonAtRandomInLane: (ctx, ownerPid, tok, lane) => { const empties = []; for (let s = 0; s < SLOTS; s++) if (ctx.g.board[lane][ownerPid][s] === null) empties.push([lane, s]); placeTokens(ctx.g, ownerPid, tok, empties, 1); },
  baseStats: (ctx, code) => { const c = cardByCode(code); return c ? { code, name: c.name, power: c.power, health: c.health, keywords: c.keywords } : null; }, // printed (un-buffed) stats
  // a taught spell→minion target (data/synergies.json spellOnto): the own-side cell holding the preferred target, if present
  pickSynergyTarget: (ctx, spellCode) => { const want = synergy().spellOnto[spellCode]; if (!want) return null; for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = ctx.g.board[l][ctx.pid][s]; if (m && want.has(m.code)) return { lane: l, slot: s, pid: ctx.pid, m }; } return null; },
  anyOtherCells: (ctx) => cellsOf(ctx.g, 0).concat(cellsOf(ctx.g, 1)).filter((c) => c.m !== ctx.self),
  posOf: (ctx, m) => findPos(ctx.g, m),
  addManaPermanent: (ctx, pid, delta) => { ctx.g.players[pid].manaPermanent = (ctx.g.players[pid].manaPermanent || 0) + delta; },
  stun: (ctx, m) => { if (m) m.stunned = Math.max(m.stunned || 0, 1); }, // doesn't attack for 1 round
  // ── spell helpers (targets can be a cell {lane,slot,pid,m} or a barrier {barrier,pid,lane}) ──
  allCells: (ctx) => cellsOf(ctx.g, 0).concat(cellsOf(ctx.g, 1)),
  allBarriers: (ctx) => { const o = []; for (let p = 0; p < 2; p++) for (let l = 0; l < LANES; l++) o.push({ barrier: true, pid: p, lane: l }); return o; },
  dealTo: (ctx, t, dmg, src) => { if (!t) return; if (t.barrier) damageBarrier(ctx.g, t.pid, t.lane, dmg, false, null, true); else if (t.m) { if (t.m.shield) { t.m.shield = false; return; } if (src && hasKw(src, 'Deathtouch')) dmg = Math.max(dmg, t.m.health); /* Deathtouch source → ability damage is lethal (Poison Apple + Grendel/Gargoyle) */ const ln = t.lane != null ? t.lane : (findPos(ctx.g, t.m) || {}).lane; t.m.health -= dmg * laneDamageMult(ctx.g, ln); if (t.m.health > 0) { fireOn(ctx.g, t.m, 'onSurvive', {}); emit(ctx.g, 'onSurviveAny', { minion: t.m }); } } },
  buff: (ctx, m, pw, h) => { if (!m) return; let k = 1; const p = findPos(ctx.g, m); if (p && ctx.g.locations && ctx.g.locations[p.lane] && ctx.g.locations[p.lane].slug === 'the-honey-tree') k = 2; m.power += pw * k; m.health += h * k; m.maxHealth += h * k; }, // buffs raise max too; The Honey Tree doubles buffs to characters there
  giveKeyword: (ctx, m, kw) => { if (m) { m.kw.add(kw); if (kw === 'Shield') m.shield = true; } },
  destroyAll: (ctx) => { for (let p = 0; p < 2; p++) for (const c of cellsOf(ctx.g, p)) { fire(ctx.g, p, c.lane, c.slot, 'onDeath'); if (ctx.g.board[c.lane][p][c.slot] === c.m) ctx.g.board[c.lane][p][c.slot] = null; } },
  fillOwnBoard: (ctx, tok) => { const cells = []; for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) if (ctx.g.board[l][ctx.pid][s] === null) cells.push([l, s]); placeTokens(ctx.g, ctx.pid, tok, cells, cells.length); },
  // heal a minion (up to its maxHealth) or a barrier (up to its max)
  heal: (ctx, t, amt) => {
    if (!t) return;
    // Puck: when an enemy character / opponent barrier is healed, deal that much damage to it instead
    const owner = t.barrier ? t.pid : (findPos(ctx.g, t.m) || {}).pid;
    if (owner != null && anyAlivePid(ctx.g, 1 - owner, 'C00231_MB')) {
      if (t.barrier) damageBarrier(ctx.g, t.pid, t.lane, amt, false, null, true);
      else if (t.m) { if (t.m.shield) { t.m.shield = false; return; } const ln = (findPos(ctx.g, t.m) || {}).lane; t.m.health -= amt * laneDamageMult(ctx.g, ln); }
      return;
    }
    if (t.barrier) { const pl = ctx.g.players[t.pid]; pl.barriers[t.lane] = Math.min(pl.barriers[t.lane] + amt, pl.barriersMax[t.lane]); }
    else if (t.m) t.m.health = Math.min(t.m.health + amt, t.m.maxHealth);
    emit(ctx.g, 'onHeal', { target: t });
  },
  // move a minion to (toLane,toSlot) on its OWN side; swaps if the destination is occupied
  moveTo: (ctx, fromCell, toLane, toSlot) => {
    const b = ctx.g.board, pid = fromCell.pid, mover = b[fromCell.lane][pid][fromCell.slot];
    if (!mover) return;
    const dest = b[toLane][pid][toSlot];
    b[toLane][pid][toSlot] = mover; b[fromCell.lane][pid][fromCell.slot] = dest;
    mover.movedRound = ctx.g.round; ctx.g.movedThisRound = true;
    fireOn(ctx.g, mover, 'onMove', { from: { lane: fromCell.lane, slot: fromCell.slot } });
    emit(ctx.g, 'onMoved', { mover }); // broadcast (e.g. Balor reacts to enemy moves)
  },
  ownSpaces: (ctx, pid) => { const o = []; for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) o.push([l, s]); return o; },
  laneSpaces: (ctx, lane) => { const o = []; for (let s = 0; s < SLOTS; s++) o.push(s); return o; },
  // return a character to its owner's hand (rebuild the base card; tokens just vanish)
  returnToHand: (ctx, cell) => {
    const { lane, slot, pid, m } = cell;
    if (ctx.g.board[lane][pid][slot] !== m) return;
    ctx.g.board[lane][pid][slot] = null;
    emit(ctx.g, 'onReturn', { pid, lane, slot, m });   // Little Miss Muffet / Cinderella react
    const tmpl = cardByCode(m.code);
    if (tmpl && addCardToHand(ctx.g, pid, { ...tmpl })) emit(ctx.g, 'onCardToHand', { pid });
  },
  // return to hand with overridden stats baked into the card (Tigger doubles ⚔, Koschei grows +2/+2)
  returnToHandAs: (ctx, cell, power, health) => {
    const { lane, slot, pid, m } = cell;
    if (ctx.g.board[lane][pid][slot] !== m) return;
    ctx.g.board[lane][pid][slot] = null;
    emit(ctx.g, 'onReturn', { pid, lane, slot, m });
    const tmpl = cardByCode(m.code) || { code: m.code, name: m.name, type: 'Minion', mana: m.mana || 0 };
    if (addCardToHand(ctx.g, pid, { ...tmpl, power, health })) emit(ctx.g, 'onCardToHand', { pid });
  },
  // add a specific real card (by code) or a random real card to a player's hand
  addToHand: (ctx, pid, code) => { const c = cardByCode(code); if (c && addCardToHand(ctx.g, pid, { ...c, created: true })) emit(ctx.g, 'onCardToHand', { pid }); },
  addCustomCard: (ctx, pid, cardObj) => { if (addCardToHand(ctx.g, pid, { ...cardObj, created: true })) emit(ctx.g, 'onCardToHand', { pid }); }, // non-pool generated tokens (Little Lamb, Zombie, Billy Goat Gruffs)
  addRandomCard: (ctx, pid, type) => { const pool = realPool().filter((c) => (!type || c.type === type) && !(c.type === 'Spell' && c.rarity === 'Legendary')); if (!pool.length) return; if (addCardToHand(ctx.g, pid, { ...pool[Math.floor(ctx.rng() * pool.length)], created: true })) emit(ctx.g, 'onCardToHand', { pid }); }, // random generation never makes LEGENDARY spells
  toHand: (ctx, pid, card) => addCardToHand(ctx.g, pid, card), // cap-aware push for ability handlers (Koschei)
  randomMinionOfCost: (ctx, cost) => { const pool = realPool().filter((c) => c.type === 'Minion' && c.mana === cost && c.power != null); return pool.length ? pool[Math.floor(ctx.rng() * pool.length)] : null; }, // Magic Mushroom
  // transform a minion in place into another card/stats (base stats, new abilities via code)
  transform: (ctx, m, src) => {
    if (!m || !src) return;
    m.name = src.name; m.power = src.power; m.health = src.health; m.maxHealth = src.health; m.code = src.code || 'TOKEN';
    const kw = (src.keywords || []).filter((k) => COMBAT_KW.has(k));
    if (isDefenderCard(src.ability)) kw.push('Defender');
    if (isRebirthCard(src.ability)) kw.push('Rebirth');
    m.kw = new Set(kw); m.shield = kw.includes('Shield'); m.snipe = parseSnipe(src.ability);
  },
  shieldBarriers: (ctx, pid) => { ctx.g.players[pid].barrierShield = [true, true, true]; },
  // "losing here": more barrier destructions suffered in this lane, or (tie) lower barrier HP
  losingHere: (ctx) => {
    const me = ctx.g.players[ctx.pid], opp = ctx.g.players[1 - ctx.pid], l = ctx.lane;
    if (me.barrierDestroyed[l] !== opp.barrierDestroyed[l]) return me.barrierDestroyed[l] > opp.barrierDestroyed[l];
    return me.barriers[l] < opp.barriers[l];
  },
  // ── discard / graveyard ──
  discard: (ctx, pid, c) => {
    const h = ctx.g.players[pid].hand, i = h.indexOf(c);
    if (i < 0) return;
    h.splice(i, 1);
    ctx.g.players[pid].graveyard.push(c);
    const ab = ABILITIES[c.code];
    if (ab && ab.whenDiscarded) ab.whenDiscarded({ g: ctx.g, pid, api, rng: ctx.g.rng, ev: { card: c } });
    emit(ctx.g, 'onDiscard', { pid, card: c });
    // cards that pull themselves back from the graveyard when their owner discards (Dracula)
    const gy = ctx.g.players[pid].graveyard;
    for (let k = gy.length - 1; k >= 0; k--) { const gab = ABILITIES[gy[k].code]; if (gab && gab.returnFromGraveyardOnDiscard) { if (addCardToHand(ctx.g, pid, gy.splice(k, 1)[0])) emit(ctx.g, 'onCardToHand', { pid }); } }
  },
  handLowest: (ctx, pid) => ctx.g.players[pid].hand.slice().sort((a, b) => a.mana - b.mana)[0] || null,
  handHighest: (ctx, pid) => ctx.g.players[pid].hand.slice().sort((a, b) => b.mana - a.mana)[0] || null,
  handRightmost: (ctx, pid) => { const h = ctx.g.players[pid].hand; return h[h.length - 1] || null; },
  handRandom: (ctx, pid, filter) => { const h = ctx.g.players[pid].hand.filter(filter || (() => true)); return h.length ? h[Math.floor(ctx.rng() * h.length)] : null; },
  // summon a random Minion card from your graveyard onto a random empty own space
  summonFromGraveyard: (ctx, pid) => {
    const gy = ctx.g.players[pid].graveyard.filter((c) => c.type === 'Minion' && c.power != null);
    if (!gy.length) return;
    const c = gy[Math.floor(ctx.rng() * gy.length)];
    const empties = [];
    for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) if (ctx.g.board[l][pid][s] === null) empties.push([l, s]);
    const sp = empties.length ? empties[Math.floor(ctx.rng() * empties.length)] : null;
    if (sp) { ctx.g.board[sp[0]][pid][sp[1]] = mkToken({ code: c.code, name: c.name, power: c.power, health: c.health, keywords: c.keywords, ability: c.ability }); fireOn(ctx.g, ctx.g.board[sp[0]][pid][sp[1]], 'fromGraveyard', {}); }
  },
  silence: (ctx, m) => { if (m) { m.silenced = true; m.kw = new Set(); m.shield = false; m.snipe = 0; } },
  // Van Helsing's Tools (Choose One): pick the tool AND target by 1-ply-through-combat lookahead instead of
  // at random — stun/silence only pay off AFTER combat, so static boardValue can't see them; simulate combat.
  bestToolPlay: (ctx) => _bestToolPlay(ctx),
  // Generic lookahead target-picker for any targeted effect (replaces random api.pick): see _chooseAndApply.
  chooseAndApply: (ctx, candidates, effect, opts) => _chooseAndApply(ctx, candidates, effect, opts),
  // Choose-One MODE picker (no target, just which effect): see _chooseMode.
  chooseMode: (ctx, applyFns) => _chooseMode(ctx, applyFns),
  summonFromHand: (ctx, pid, lane) => {
    const h = ctx.g.players[pid].hand, mins = h.map((c, i) => [c, i]).filter(([c]) => c.type === 'Minion' && c.power != null);
    if (!mins.length) return;
    let slot = -1; for (let s = 0; s < SLOTS; s++) if (ctx.g.board[lane][pid][s] === null) { slot = s; break; }
    if (slot < 0) return;
    const [c, i] = mins[Math.floor(ctx.rng() * mins.length)];
    h.splice(i, 1);
    const inst = mkMinion(c); inst.playedRound = ctx.g.round;
    ctx.g.board[lane][pid][slot] = inst;
  },
  // summon a random Minion from the opponent's deck onto your side in this lane
  summonFromEnemyDeck: (ctx) => {
    const opp = ctx.g.players[1 - ctx.pid];
    const idxs = opp.deck.map((c, i) => [c, i]).filter(([c]) => c.type === 'Minion' && c.power != null);
    if (!idxs.length) return;
    const [c, i] = idxs[Math.floor(ctx.rng() * idxs.length)];
    opp.deck.splice(i, 1);
    const empties = []; for (let s = 0; s < SLOTS; s++) if (ctx.g.board[ctx.lane][ctx.pid][s] === null) empties.push(s);
    const s = empties.length ? empties[Math.floor(ctx.rng() * empties.length)] : null;
    if (s != null) ctx.g.board[ctx.lane][ctx.pid][s] = mkToken({ code: c.code, name: c.name, power: c.power, health: c.health, keywords: c.keywords, ability: c.ability });
  },
};
function collectMinions(g, pid) {
  const out = [];
  for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][pid][s]; if (m) out.push(m); }
  return out;
}
// positioned, alive minions: [{lane, slot, pid, m}]
function cellsOf(g, pid) {
  const out = [];
  for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][pid][s]; if (m && m.health > 0) out.push({ lane: l, slot: s, pid, m }); }
  return out;
}
function allyHasCode(g, pid, code) { for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][pid][s]; if (m && m.health > 0 && !m.silenced && m.code === code) return true; } return false; }
function anyAlive(g, code) { for (let l = 0; l < LANES; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][p][s]; if (m && m.health > 0 && !m.silenced && m.code === code) return true; } return false; }
function anyAlivePid(g, pid, code) { for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const m = g.board[l][pid][s]; if (m && m.health > 0 && !m.silenced && m.code === code) return true; } return false; }
function laneHasCode(g, lane, code) { for (let p = 0; p < 2; p++) for (let s = 0; s < SLOTS; s++) { const m = g.board[lane][p][s]; if (m && m.health > 0 && !m.silenced && m.code === code) return true; } return false; }
function laneHasCodePid(g, lane, pid, code) { for (let s = 0; s < SLOTS; s++) { const m = g.board[lane][pid][s]; if (m && m.health > 0 && !m.silenced && m.code === code) return true; } return false; }

function fire(g, pid, lane, slot, trigger) {
  const m = g.board[lane][pid][slot];
  if (!m || m.silenced) return;              // Prince Charming removes abilities
  if (trigger === 'onDeath') {
    if (m._deathFired) return;               // On Death fires at most ONCE per minion (prevents Cockatrice-vs-Cockatrice recursion)
    m._deathFired = true;
    if (anyAlive(g, 'C00262_MB')) return;    // Count Orlok suppresses On Death
  }
  if (trigger === 'onReveal' && laneHasCode(g, lane, 'C00144_MB')) return; // Morgiana suppresses On Reveal here
  const ab = ABILITIES[m.code];
  if (!ab || !ab[trigger]) return;
  const ctx = { g, pid, lane, slot, self: m, api, rng: g.rng };
  ab[trigger](ctx);
  // meta-repeat: Mulan repeats an ally's On Reveal, Queen of Hearts an ally's On Death.
  // One-level guard (g._repeating) prevents the repeat from recursing forever.
  if (!g._repeating) {
    const rep = trigger === 'onReveal' ? 'C00115_MC' : trigger === 'onDeath' ? 'C00176_MC' : null;
    const reflect = trigger === 'onReveal' && g.players[pid]._reflectRound === g.round; // Reflection spell: repeat ally On Reveals this round
    if ((rep && m.code !== rep && allyHasCode(g, pid, rep)) || reflect) {
      g._repeating = true;
      try { ab[trigger](ctx); } finally { g._repeating = false; }
    } else {
      // location-scoped repeat: Mirror Dimension (On Reveal), Burial Grounds (On Death)
      const ls = g.locations && g.locations[lane] && g.locations[lane].slug;
      if ((trigger === 'onReveal' && ls === 'mirror-dimension') || (trigger === 'onDeath' && ls === 'burial-grounds')) {
        g._repeating = true;
        try { ab[trigger](ctx); } finally { g._repeating = false; }
      }
    }
  }
}

// ── reactive event system ──────────────────────────────────────────────────
// Listeners are minions in play whose ability defines a handler for the event
// type (onPlay/beforeCombat/afterCombat/onSurvive/onKill/onMove/onHeal/onBarrierHit…).
function findPos(g, m) {
  for (let l = 0; l < LANES; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < SLOTS; s++) if (g.board[l][p][s] === m) return { lane: l, slot: s, pid: p };
  return null;
}
function fireOn(g, m, type, ev) {            // trigger ONE minion's reactive handler
  if (!m || m.health <= 0 || m.silenced) return;
  const ab = ABILITIES[m.code];
  if (!ab || !ab[type]) return;
  const pos = findPos(g, m);
  if (!pos) return;
  ab[type]({ g, pid: pos.pid, lane: pos.lane, slot: pos.slot, self: m, api, rng: g.rng, ev: ev || {} });
}
function fireLocation(g, lane, type, ev) {   // a lane's location reacting to an event
  const loc = g.locations && g.locations[lane];
  if (!loc) return;
  const h = LOCATIONS[loc.slug];
  if (h && h[type]) h[type]({ g, lane, loc, api, rng: g.rng, ev: ev || {} });
}
function emit(g, type, ev) {                 // broadcast to every listener in play + lane locations
  const ls = [];
  for (let l = 0; l < LANES; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < SLOTS; s++) {
    const m = g.board[l][p][s];
    if (m && ABILITIES[m.code] && ABILITIES[m.code][type]) ls.push(m);
  }
  for (const m of ls) fireOn(g, m, type, ev);
  if (ev && ev.lane != null) fireLocation(g, ev.lane, type, ev);    // lane-scoped event
  else for (let l = 0; l < LANES; l++) fireLocation(g, l, type, ev); // global event → every lane's location
}
// Fire On Reveal for all freshly-played minions (player 0 then 1 — [order assumption]).
function revealPhase(g) {
  for (let pid = 0; pid < 2; pid++)
    for (let lane = 0; lane < LANES; lane++)
      for (let slot = 0; slot < SLOTS; slot++) {
        const m = g.board[lane][pid][slot];
        if (m && m.justRevealed) { m.justRevealed = false; fire(g, pid, lane, slot, 'onReveal'); }
      }
}

// [A1][A2][A3][A4] combat + combat keywords [K1]-[K5].
const hasKw = (m, k) => m.kw && m.kw.has(k);
// Bell Witch (C00345_MB): while alive in a lane, ALL damage in that lane is doubled (both sides).
const BELL_WITCH = 'C00345_MB';
function laneDamageMult(g, lane) {
  if (lane == null || !g.board[lane]) return 1;
  let mult = 1;
  for (let p = 0; p < 2; p++) for (let s = 0; s < SLOTS; s++) { const m = g.board[lane][p][s]; if (m && m.health > 0 && m.code === BELL_WITCH) { mult = 2; break; } }
  const loc = g.locations && g.locations[lane]; // e.g. Amplifying Amphitheatre
  if (loc && LOCATIONS[loc.slug] && LOCATIONS[loc.slug].damageMult) mult = Math.max(mult, LOCATIONS[loc.slug].damageMult);
  return mult;
}

// One strike instance attacker→defender. [K5] Shield absorbs one instance;
// [K3] Deathtouch makes it lethal; [K4] Trample sends overflow to the barrier behind.
function strikeMinion(g, attacker, defender, defenderPid, lane) {
  fireOn(g, attacker, 'onAttack', { defender, lane }); // "when I attack" (Grendel, Impundulu)
  if (hasKw(attacker, 'Defender') && (defender.code === 'C00170_MB' || defender.code === 'BIGBILLY')) return; // Billy Goat Gruffs: can't be damaged by enemies with Defender
  if (defender.shield) { defender.shield = false; return; }
  let dmg = attacker.power;
  if (hasKw(attacker, 'Deathtouch')) dmg = Math.max(dmg, defender.health);
  dmg *= laneDamageMult(g, lane); // Bell Witch
  defender.health -= dmg;
  if (hasKw(attacker, 'Trample') && defender.health < 0) damageBarrier(g, defenderPid, lane, -defender.health, true, attacker); // overflow already doubled → raw
  if (defender.health > 0) { fireOn(g, defender, 'onSurvive', { by: attacker }); emit(g, 'onSurviveAny', { minion: defender }); } // survived
  else { fireOn(g, attacker, 'onKill', { victim: defender }); fireLocation(g, lane, 'onKill', { killer: attacker, victim: defender }); } // attacker killed it (cards + location, e.g. Hunting Grounds)
}

// A living Defender in (pid, lane), if any — it parries "free" attacks aimed at the barrier.
function livingDefender(g, pid, lane) {
  for (let s = 0; s < SLOTS; s++) { const m = g.board[lane][pid][s]; if (m && m.health > 0 && hasKw(m, 'Defender')) return m; }
  return null;
}
// A free (unblocked) attacker's hit goes to the defending side's Defender if one lives, else barrier.
function hitBarrierOrDefender(g, attacker, defenderPid, lane) {
  const d = livingDefender(g, defenderPid, lane);
  if (d) { strikeMinion(g, attacker, d, defenderPid, lane); return; } // parry: Defender soaks, no riposte (onAttack fired inside)
  fireOn(g, attacker, 'onAttack', { lane, barrier: true }); // "when I attack" also fires on a barrier hit (Impundulu, Grendel)
  if (attacker.health <= 0) return; // onAttack may have killed/removed the attacker
  damageBarrier(g, defenderPid, lane, attacker.power, false, attacker);
}
// Second Double-Attack swing: hit the across minion if still alive, else barrier/Defender. [K2a]
function secondSwing(g, attacker, defenderPid, lane, slot) {
  const def = g.board[lane][defenderPid][slot];
  if (def && def.health > 0) strikeMinion(g, attacker, def, defenderPid, lane);
  else hitBarrierOrDefender(g, attacker, defenderPid, lane);
}

// Mutual combat for a slot where BOTH sides have a minion (across-combat). [K1][K2][K6]
function resolveMutual(g, lane, slot) {
  const a = g.board[lane][0][slot], b = g.board[lane][1][slot];
  if (!a || !b) return;
  const dbl = (m) => hasKw(m, 'Double Attack');
  const aAtk = !a.stunned, bAtk = !b.stunned; // stunned → deals no damage (still receives) [Stun]
  const aFirst = aAtk && hasKw(a, 'First Strike') && !hasKw(b, 'First Strike');
  const bFirst = bAtk && hasKw(b, 'First Strike') && !hasKw(a, 'First Strike');
  if (aFirst) { strikeMinion(g, a, b, 1, lane); if (b.health > 0 && bAtk) strikeMinion(g, b, a, 0, lane); }
  else if (bFirst) { strikeMinion(g, b, a, 0, lane); if (a.health > 0 && aAtk) strikeMinion(g, a, b, 1, lane); }
  else { if (aAtk) strikeMinion(g, a, b, 1, lane); if (bAtk) strikeMinion(g, b, a, 0, lane); }
  if (dbl(a) && a.health > 0 && aAtk) secondSwing(g, a, 1, lane, slot);
  if (dbl(b) && b.health > 0 && bAtk) secondSwing(g, b, 0, lane, slot);
}

// remove minions at <=0 health (fire On Death + Rebirth). Runs before AND after combat so a minion
// killed pre-combat (e.g. Dragon's Breath during reveal) is gone before it can fight.
function deathSweep(g) {
  for (let lane = 0; lane < LANES; lane++)
    for (let pid = 0; pid < 2; pid++)
      for (let slot = 0; slot < SLOTS; slot++) {
        const m = g.board[lane][pid][slot];
        if (m && m.health <= 0) {
          if (hasKw(m, 'Rebirth') && !anyAlive(g, 'C00262_MB')) { m.kw.delete('Rebirth'); m.health = 1; continue; } // Count Orlok suppresses Rebirth
          fire(g, pid, lane, slot, 'onDeath');
          emit(g, 'onCharDeath', { lane, pid, slot, m });
          if (g.board[lane][pid][slot] === m) g.board[lane][pid][slot] = null;
        }
      }
}
function combatPhase(g) {
  deathSweep(g);              // clear anything killed before combat (spell snipes etc.) so it can't fight
  emit(g, 'beforeCombat', {});
  // Snipe N: each minion deals N directly to the enemy barrier of its lane (ranged,
  // ignores blocker AND Defender). Fires for minions present at combat start. [K7]
  for (let lane = 0; lane < LANES; lane++)
    for (let pid = 0; pid < 2; pid++)
      for (let slot = 0; slot < SLOTS; slot++) {
        const mm = g.board[lane][pid][slot];
        if (mm && mm.snipe && !mm.stunned) damageBarrier(g, 1 - pid, lane, mm.snipe, false, mm);
      }
  // Combat is NOT simultaneous: each lane resolves slot by slot, LEFT→RIGHT (slot 0, then 1, then 2).
  // Turning Point reverses that lane's order (2→1→0). Per slot: both occupy → mutual; else the lone side free-attacks.
  for (let lane = 0; lane < LANES; lane++) {
    const rev = g.locations && g.locations[lane] && g.locations[lane].slug === 'turning-point';
    const order = rev ? [2, 1, 0] : [0, 1, 2];
    for (const slot of order) {
      if (g.board[lane][0][slot] && g.board[lane][1][slot]) { resolveMutual(g, lane, slot); continue; }
      for (let attackerPid = 0; attackerPid < 2; attackerPid++) {
        const defenderPid = 1 - attackerPid;
        const att = g.board[lane][attackerPid][slot];
        if (att && att.health > 0 && !att.stunned && !g.board[lane][defenderPid][slot]) {
          const n = hasKw(att, 'Double Attack') ? 2 : 1;
          for (let i = 0; i < n; i++) if (att.health > 0) hitBarrierOrDefender(g, att, defenderPid, lane);
        }
      }
    }
  }
  deathSweep(g); // fire On Death + remove the fallen
  // stun lasts one round — clear it after this combat (survivors act normally next round) [Stun]
  for (let lane = 0; lane < LANES; lane++)
    for (let pid = 0; pid < 2; pid++)
      for (let slot = 0; slot < SLOTS; slot++) { const m = g.board[lane][pid][slot]; if (m && m.stunned) m.stunned -= 1; }
  emit(g, 'afterCombat', {});
  // cards that flip while sitting unplayed in hand after combat (Jekyll <-> Hyde)
  for (const pl of g.players) for (let i = 0; i < pl.hand.length; i++) { const ab = ABILITIES[pl.hand[i].code]; if (ab && ab.transformInHandAfterCombat) pl.hand[i] = ab.transformInHandAfterCombat(pl.hand[i]); }
}

function damageBarrier(g, ownerPid, lane, dmg, raw, attacker, viaAbility) {
  // Boitata: spell/ability damage to my barrier here → redirect to the opponent's barrier here
  if (viaAbility && laneHasCodePid(g, lane, ownerPid, 'C00180_MB')) { damageBarrier(g, 1 - ownerPid, lane, dmg, raw, attacker, false); return; }
  const p = g.players[ownerPid];
  if (p.barrierShield && p.barrierShield[lane]) { p.barrierShield[lane] = false; return; } // Queen Guinevere
  if (!raw) dmg *= laneDamageMult(g, lane); // Bell Witch (raw = already-doubled Trample overflow)
  g.players[1 - ownerPid].damageDealt += dmg;
  p.barriers[lane] -= dmg;
  if (p.barriers[lane] <= 0) {
    p.destructions += 1;
    p.barrierDestroyed[lane] += 1;
    const regen = (g.locations && g.locations[lane] && g.locations[lane].slug === 'broken-gate') ? 10 : BARRIER_REGEN;
    p.barriers[lane] = regen; // regen tougher (or 10 at Broken Gate)
    p.barriersMax[lane] = regen;
    emit(g, 'onBarrierDestroyed', { ownerPid, lane });
    if (p.destructions >= WIN_DESTRUCTIONS && g.winner === null) g.winner = 1 - ownerPid;
  }
  emit(g, 'onBarrierHit', { ownerPid, lane, dmg, attacker });
}

// one full round in place (draw → simultaneous hidden plan → resolve in priority order → combat → swap priority)
function playRound(g, agents) {
  const ag = [(agents && agents[0]) || randomAgent, (agents && agents[1]) || randomAgent];
  g.movedThisRound = false;
  for (const pl of g.players) { pl.spellsThisRound = 0; pl._repeatNext = false; }
  emit(g, 'onRoundStart', {});
  for (let pi = 0; pi < 2; pi++) if (g.players[pi]._spellbook) { const sp = realPool().filter((c) => c.type === 'Spell' && c.rarity !== 'Legendary'); if (sp.length) addCardToHand(g, pi, { ...sp[Math.floor(g.rng() * sp.length)], created: true }); } // Spellbook: random spell, never legendary
  for (const p of g.players) draw(g, p);
  const budget = [roundMana(g, g.players[0]), roundMana(g, g.players[1])];
  g.players[0].manaBonusNext = 0; g.players[1].manaBonusNext = 0;
  const plan = [planActions(g, 0, ag[0], budget[0]), planActions(g, 1, ag[1], budget[1])];
  const prio = g.priority;
  resolvePlayer(g, prio, plan[prio].actions);          // priority player reveals first
  resolvePlayer(g, 1 - prio, plan[1 - prio].actions);  // then the other
  const battery = g.locations && g.locations.some((l) => l && l.slug === 'mana-battery');
  g.players[0]._manaCarry = battery ? plan[0].leftover : 0;
  g.players[1]._manaCarry = battery ? plan[1].leftover : 0;
  combatPhase(g);
  g.priority = 1 - g.priority; // priority swaps each round
}

// deep clone a game state (for MCTS rollouts). Minions carry a Set (kw) → cloned explicitly; rng is NOT
// copied (caller re-seeds each rollout so the stochastic future varies).
function cloneMinion(m) { return m ? { ...m, kw: new Set(m.kw), _card: null } : null; }
function cloneGame(g) {
  return {
    rng: g.rng,
    round: g.round,
    winner: g.winner,
    priority: g.priority,
    movedThisRound: g.movedThisRound,
    players: g.players.map((p) => ({ ...p, deck: p.deck.map((c) => ({ ...c })), hand: p.hand.map((c) => ({ ...c })), graveyard: p.graveyard.map((c) => ({ ...c })), barriers: p.barriers.slice(), barriersMax: p.barriersMax.slice(), barrierShield: p.barrierShield.slice(), barrierDestroyed: p.barrierDestroyed.slice() })),
    board: g.board.map((lane) => [lane[0].map(cloneMinion), lane[1].map(cloneMinion)]),
    items: g.items.map((lane) => lane.map((side) => side.map((it) => (it ? { ...it } : null)))),
    locations: g.locations.map((l) => (l ? JSON.parse(JSON.stringify(l)) : null)),
  };
}

function runMatch(deckA, deckB, seed, agents) {
  const rng = makeRng(seed);
  const g = newGame(deckA, deckB, rng);
  mulligan(g, 0, defaultMulligan);
  mulligan(g, 1, defaultMulligan);
  for (g.round = 1; g.round <= SAFETY_ROUNDS && g.winner === null; g.round++) playRound(g, agents);
  if (g.winner === null) { // [A7] tiebreak
    const [x, y] = g.players;
    if (x.destructions !== y.destructions) g.winner = x.destructions < y.destructions ? 0 : 1;
    else if (x.damageDealt !== y.damageDealt) g.winner = x.damageDealt > y.damageDealt ? 0 : 1;
    else g.winner = -1; // draw
  }
  return { winner: g.winner, rounds: g.round - 1 };
}

// ── random agent: returns one legal play or null to stop ──
// Location play-restrictions: can this player place a character in this lane right now?
function laneBlocksPlay(g, pid, lane) {
  const loc = g.locations && g.locations[lane];
  if (!loc) return false;
  if (loc.slug === 'isochronal-equilibrium' && g.round % 2 !== 0) return true; // only on even rounds
  if (loc.slug === 'narrow-corridor') { for (let s = 0; s < SLOTS; s++) { const mm = g.board[lane][pid][s]; if (mm && mm.playedRound === g.round) return true; } } // one char here per round
  return false;
}
function randomAgent(g, pid) {
  const p = g.players[pid];
  const plays = [];
  for (let h = 0; h < p.hand.length; h++) {
    const c = p.hand[h];
    if (effectiveCost(g, pid, c) > p.mana) continue;
    if (c.type === 'Spell') { plays.push({ handIndex: h, lane: 0, slot: 0 }); continue; } // spell picks its own target
    for (let lane = 0; lane < LANES; lane++) {
      if (laneBlocksPlay(g, pid, lane)) continue; // Isochronal Equilibrium / Narrow Corridor
      for (let slot = 0; slot < SLOTS; slot++)
        if (g.board[lane][pid][slot] === null) plays.push({ handIndex: h, lane, slot });
    }
  }
  if (!plays.length) return null;
  if (g.rng() < 0.25) return null; // sometimes hold mana
  return plays[randint(g.rng, plays.length)];
}

// ── greedy heuristic agent (Phase 4a): one-ply, no lookahead ──
// Scores a minion placement by board value + the across matchup (clean kill > trade > chip) + unblocked
// barrier pressure, concentrating on lanes whose enemy barrier is already low (you only need 2 destructions).
// static board evaluation from pid's view: own bodies − enemy bodies + barrier progress + card advantage
function boardValue(g, pid) {
  let v = 0;
  for (let l = 0; l < LANES; l++) for (let s = 0; s < SLOTS; s++) { const a = g.board[l][pid][s], b = g.board[l][1 - pid][s]; if (a) v += a.power + a.health * 0.4; if (b) v -= b.power + b.health * 0.4; }
  for (let l = 0; l < LANES; l++) { v += (40 - g.players[1 - pid].barriers[l]) * 0.1; v -= (40 - g.players[pid].barriers[l]) * 0.1; }
  v -= g.players[pid].destructions * 8; v += g.players[1 - pid].destructions * 8;
  v += g.players[pid].hand.length * 0.6; v -= g.players[1 - pid].hand.length * 0.6; // card advantage (so draw spells have value)
  return v;
}
const codeNum = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

// Van Helsing toolkit chooser. Each tool+target is scored by: clone → apply → simulate THIS round's combat →
// boardValue from our side. Garlic (stun) and Holy Water (silence) only matter once combat happens, which is
// exactly what the lookahead captures, so the agent picks the situationally-right tool instead of a dice roll.
function _applyTool(cg, pid, o) {
  const cctx = { g: cg, pid, api, rng: cg.rng, lane: o.lane, slot: o.slot };
  if (o.barrier) { api.dealTo(cctx, { barrier: true, pid: o.tpid, lane: o.lane }, 1); return; }
  const m = cg.board[o.lane][o.tpid][o.slot];
  if (!m) return;
  if (o.tool === 'GARLIC') api.stun(cctx, m);
  else if (o.tool === 'HOLYWATER') api.silence(cctx, m);
  else if (o.tool === 'SILVERBULLET') api.dealTo(cctx, { lane: o.lane, slot: o.slot, pid: o.tpid, m }, 1);
  else if (o.tool === 'WOODENSTAKE') api.destroyAt(cctx, { lane: o.lane, slot: o.slot, pid: o.tpid });
}
function _bestToolPlay(ctx) {
  const g = ctx.g, pid = ctx.pid;
  const opts = [];
  // "ANY character" — enemy AND own: the lookahead rejects bad self-targets, but keeps the real lines
  // (e.g. Wooden Stake your own damaged body to trigger its On Death; silence a hexed ally).
  for (const tpid of [1 - pid, pid]) {
    for (const c of cellsOf(g, tpid)) {
      opts.push({ tool: 'GARLIC', tpid, lane: c.lane, slot: c.slot });       // stun: deny a swing
      opts.push({ tool: 'HOLYWATER', tpid, lane: c.lane, slot: c.slot });    // silence: kill an ability/aura
      opts.push({ tool: 'SILVERBULLET', tpid, lane: c.lane, slot: c.slot }); // 1 dmg: finish a 1-health / soften / pop a shield
      if (c.m.health < c.m.maxHealth) opts.push({ tool: 'WOODENSTAKE', tpid, lane: c.lane, slot: c.slot }); // destroy a damaged body
    }
  }
  for (let l = 0; l < LANES; l++) opts.push({ tool: 'SILVERBULLET', barrier: true, tpid: 1 - pid, lane: l }); // chip/finish an enemy barrier
  if (!opts.length) return null;
  let best = opts[0], bestV = -Infinity;
  for (const o of opts) {
    const cg = cloneGame(g);
    _applyTool(cg, pid, o);
    try { combatPhase(cg); } catch { /* ignore — scoring only */ }
    const v = boardValue(cg, pid);
    if (v > bestV) { bestV = v; best = o; }
  }
  _applyTool(g, pid, best); // commit the winner to the real game
  return best;
}
// Generic lookahead target-picker. For a targeted effect, score EVERY candidate by clone → apply →
// [optional combat] → boardValue, then apply the winner to the real game. Replaces random api.pick targeting
// (deal/destroy/debuff spells were thrown at a RANDOM character — frequently your OWN). Candidates are the
// position-carrying cells/barriers from allCells/enemyCells/allBarriers; `effect(ctx2, target)` runs the
// actual primitive on a target already re-resolved against ctx2's board (clone-safe). throughCombat:true for
// effects invisible to a static board (stun/silence) — they only pay off once combat is simulated.
function _chooseAndApply(ctx, candidates, effect, opts) {
  const list = (candidates || []).filter(Boolean);
  if (!list.length) return null;
  const pid = ctx.pid, sim = opts && opts.throughCombat;
  const resolve = (g2, t) => { if (t.barrier) return { barrier: true, pid: t.pid, lane: t.lane }; const mm = g2.board[t.lane][t.pid][t.slot]; return mm ? { lane: t.lane, slot: t.slot, pid: t.pid, m: mm } : null; };
  let best = null, bestV = -Infinity;
  for (const cand of list) {
    const cg = cloneGame(ctx.g);
    const rt = resolve(cg, cand);
    if (!rt) continue;
    const cctx = { g: cg, pid, api, rng: cg.rng, self: ctx.self, lane: cand.lane, slot: cand.slot };
    try { effect(cctx, rt); if (sim) combatPhase(cg); } catch { continue; }
    const v = boardValue(cg, pid);
    if (v > bestV) { bestV = v; best = cand; }
  }
  if (!best) best = list[0];
  const rt = resolve(ctx.g, best);
  if (rt) effect({ ...ctx, lane: best.lane, slot: best.slot }, rt);
  return best;
}
// Choose-One MODE picker (no target choice, just which effect): score each mode by clone → apply → combat →
// boardValue, apply the best. `applyFns` = [(ctx2)=>void]; each runs against a clone whose `self` is re-resolved
// to the clone's minion at ctx's position (so self-buffs stay isolated). Used by Frog Prince (+3⚔ vs +3♥) etc.
function _chooseMode(ctx, applyFns) {
  if (!applyFns || !applyFns.length) return;
  const pid = ctx.pid;
  let best = applyFns[0], bestV = -Infinity;
  for (const fn of applyFns) {
    const cg = cloneGame(ctx.g);
    const cself = (cg.board[ctx.lane] && cg.board[ctx.lane][pid]) ? cg.board[ctx.lane][pid][ctx.slot] : null;
    try { fn({ g: cg, pid, api, rng: cg.rng, self: cself, lane: ctx.lane, slot: ctx.slot }); combatPhase(cg); } catch { continue; }
    const v = boardValue(cg, pid);
    if (v > bestV) { bestV = v; best = fn; }
  }
  best(ctx);
}
// human-taught synergies (data/synergies.json): pairs that want the SAME lane → greedy gets a co-location bonus,
// so the combo actually fires in simulation and the optimiser learns to value it (fixes greedy's synergy-blindness)
let _synergy = null;
function synergy() {
  if (_synergy) return _synergy;
  const coLane = {}, spellOnto = {}, frontSlot = new Set();
  let list = [];
  try { list = require('./data/synergies.json'); } catch { list = []; }
  const resolve = (n) => { if (!n) return null; if (n[0] === '#') return n.slice(1); const c = cardByName(n); return c ? c.code : null; }; // "#BILLY" = token code; else card name
  for (const s of list) {
    if (s.sameLane && s.cards) { const cs = s.cards.map(resolve).filter(Boolean); for (const a of cs) for (const b of cs) if (a !== b) { (coLane[a] = coLane[a] || new Set()).add(b); } }
    if (s.spellOnto) { const sp = resolve(s.spellOnto[0]), tg = resolve(s.spellOnto[1]); if (sp && tg) (spellOnto[sp] = spellOnto[sp] || new Set()).add(tg); } // cast this spell onto that minion
    if (s.frontSlot) { const c = resolve(s.frontSlot); if (c) frontSlot.add(c); } // this minion wants the front slot (slot 0)
  }
  _synergy = { coLane, spellOnto, frontSlot };
  return _synergy;
}
// value a spell by its ACTUAL effect: cast it on a clone (fresh rng → doesn't touch the real game) and measure the board delta
function spellValue(g, pid, card) {
  // Van Helsing's Tools: its value to the PLAY decision must also be judged THROUGH combat — otherwise a
  // stun/silence pick looks worthless to greedy (static boardValue is blind to it) and the agent never plays
  // Tools in exactly the situations the toolkit is for. Marginal value = best-tool-through-combat vs no-tool.
  if (card.code === 'TOOLS') {
    const base = cloneGame(g); try { combatPhase(base); } catch { /* scoring only */ }
    const withT = cloneGame(g); try { _bestToolPlay({ g: withT, pid, api, rng: withT.rng }); combatPhase(withT); } catch { /* scoring only */ }
    return boardValue(withT, pid) - boardValue(base, pid);
  }
  const before = boardValue(g, pid);
  const c = cloneGame(g);
  c.rng = makeRng(((g.round * 131 + pid * 7 + (card.mana || 0) * 17 + codeNum(card.code)) >>> 0) || 1);
  try { castSpell(c, pid, card, 0, 0); } catch { return 0; }
  return boardValue(c, pid) - before;
}
function scoreMinionPlay(g, pid, c, lane, slot) {
  const enemy = g.board[lane][1 - pid][slot];
  let s = c.power + c.health * 0.4;
  if (enemy) {
    const kills = c.power >= enemy.health, survives = enemy.power < c.health;
    if (kills && survives) s += enemy.power + enemy.health; // clean kill
    else if (kills) s += enemy.health;                      // trade
    else s -= enemy.power * 0.3;                             // chip (may die)
  } else {
    s += c.power * 1.2; // unblocked → hits the barrier
  }
  s += Math.max(0, 40 - g.players[1 - pid].barriers[lane]) * 0.05; // finish an already-damaged barrier
  const syn = synergy();
  const partners = syn.coLane[c.code]; // co-locate a taught synergy partner already in this lane
  if (partners) for (let sl = 0; sl < SLOTS; sl++) { const m = g.board[lane][pid][sl]; if (m && partners.has(m.code)) { s += 5; break; } }
  if (syn.frontSlot.has(c.code) && slot === 0) s += 3; // taught 'wants the front slot' (e.g. Grendel wipes first)
  return s;
}
// Returns the single best affordable play (or null to stop). Called repeatedly by planActions.
function greedyAgent(g, pid) {
  const p = g.players[pid];
  let best = null, bestScore = 0;
  for (let h = 0; h < p.hand.length; h++) {
    const c = p.hand[h];
    if (effectiveCost(g, pid, c) > p.mana) continue;
    if (c.type === 'Spell') { const s = spellValue(g, pid, c); if (s > bestScore) { bestScore = s; best = { handIndex: h, lane: 0, slot: 0 }; } continue; } // real 1-ply spell evaluation (not a flat guess)
    for (let lane = 0; lane < LANES; lane++) {
      if (laneBlocksPlay(g, pid, lane)) continue;
      for (let slot = 0; slot < SLOTS; slot++) {
        if (g.board[lane][pid][slot] !== null) continue;
        const s = scoreMinionPlay(g, pid, c, lane, slot);
        if (s > bestScore) { bestScore = s; best = { handIndex: h, lane, slot }; }
      }
    }
  }
  return best; // null → pass (no positive-value play / out of mana)
}

// ── CLI: run N matches, report ──
if (require.main === module) {
  const N = Number(process.argv[2]) || 2000;
  const pool = loadCards(); // minions + spells
  let wins = [0, 0], draws = 0, roundSum = 0;
  for (let i = 0; i < N; i++) {
    const rng = makeRng(i + 1);
    const a = randomDeck(pool, rng), b = randomDeck(pool, rng);
    const r = runMatch(a, b, i * 7919 + 1);
    if (r.winner === -1) draws++; else wins[r.winner]++;
    roundSum += r.rounds;
  }
  console.log(`pool: ${pool.length} carte giocabili (minion + spell)`);
  console.log(`${N} partite random-vs-random:`);
  console.log(`  P0 ${wins[0]} (${(100 * wins[0] / N).toFixed(1)}%) · P1 ${wins[1]} (${(100 * wins[1] / N).toFixed(1)}%) · patta ${draws}`);
  console.log(`  durata media: ${(roundSum / N).toFixed(1)} round`);
  console.log(`  (atteso: ~50/50, nessun crash, niente patte — la fatigue chiude sempre)`);
}

module.exports = { runMatch, newGame, loadMinions, loadCards, randomDeck, makeRng, mkMinion, combatPhase, revealPhase, castSpell, emit, effectiveCost, collectMinions, draw, api, playPhase, planActions, resolvePlayer, mulligan, laneBlocksPlay, randomAgent, greedyAgent, playRound, cloneGame, roundMana, LANES, SLOTS };
