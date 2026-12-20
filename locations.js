/*
 * Origins TCG — location effects (Phase 3).
 *
 * One location is assigned per lane at game start (engine newGame). Effects react to
 * events via the same bus as cards: handlers keyed by slug, called with
 *   ctx = { g, lane, api, rng, ev }
 * (lane = this location's lane; NO pid — locations are neutral, use ev.pid when needed).
 * `damageMult` is a passive read by engine laneDamageMult. Grow batch by batch (135 total).
 */
// "first character you play here" — true once per player per game (loc is per-game cloned)
function firstHere(loc, pid) { if (!loc._first) loc._first = {}; if (loc._first[pid]) return false; loc._first[pid] = true; return true; }
const here = (ctx, e) => !e.isSpell && e.played && e.lane === ctx.lane;       // a character entered this location
const laneMinions = (ctx) => { const o = []; for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) { const m = ctx.g.board[ctx.lane][p][s]; if (m) o.push({ lane: ctx.lane, slot: s, pid: p, m }); } return o; };
// random empty slot in another lane on pid's side, as [lane, slot]
const otherLaneDest = (ctx, pid) => { const d = []; for (let l = 0; l < 3; l++) if (l !== ctx.lane) for (let s = 0; s < 3; s++) if (ctx.g.board[l][pid][s] === null) d.push([l, s]); return ctx.api.pick(ctx, d); };

const LOCATIONS = {
  // Amplifying Amphitheatre — "ALL damage here is doubled."
  'amplifying-amphitheatre': { damageMult: 2 },

  // Ante Up — "After an ally enters play here, deal 1 damage to your barrier."
  'ante-up': {
    onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.played && e.lane === ctx.lane) ctx.api.dealTo(ctx, { barrier: true, pid: e.pid, lane: ctx.lane }, 1); },
  },

  // Anti-Magic Vault — "Characters here lose all abilities."
  'anti-magic-vault': {
    onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.played && e.lane === ctx.lane) ctx.api.silence(ctx, e.played); },
    beforeCombat(ctx) { for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) { const m = ctx.g.board[ctx.lane][p][s]; if (m) ctx.api.silence(ctx, m); } },
  },

  // Blessed Grounds — "When a Good character is played here, give it Shield."
  'blessed-grounds': {
    onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.played && e.lane === ctx.lane && e.played.alignment === 'Good') ctx.api.giveKeyword(ctx, e.played, 'Shield'); },
  },

  // Berserker's Ring — "When a character here survives damage, it gets +2 power."
  'berserkers-ring': {
    onSurviveAny(ctx) { const m = ctx.ev.minion; if (!m) return; const p = ctx.api.posOf(ctx, m); if (p && p.lane === ctx.lane) ctx.api.buff(ctx, m, 2, 0); },
  },

  // ── Batch L2 ──
  // Camelot Courtyard — "When a character enters play here, +1 power/+1 health."
  'camelot-courtyard': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.buff(ctx, ctx.ev.played, 1, 1); } },
  // Opposite Day — "When you play a character here, swap its power and health."
  'opposite-day': { onPlay(ctx) { if (here(ctx, ctx.ev)) { const m = ctx.ev.played, t = m.power; m.power = m.health; m.health = t; m.maxHealth = m.health; } } },
  // Field of Mice — "After a character enters play here, stun it."
  'field-of-mice': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.stun(ctx, ctx.ev.played); } },
  // Human Cannon — "When you play a character here, destroy it. It deals its power to the opponent's barrier."
  'human-cannon': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; ctx.api.dealTo(ctx, { barrier: true, pid: 1 - e.pid, lane: ctx.lane }, e.played.power); const p = ctx.api.posOf(ctx, e.played); if (p) ctx.api.destroyAt(ctx, { ...p, m: e.played }); } },
  // Bull's China Shop — "After an ally is played here, it deals its power to other allies here."
  'bulls-china-shop': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; for (let s = 0; s < 3; s++) { const o = ctx.g.board[ctx.lane][e.pid][s]; if (o && o !== e.played) ctx.api.dealTo(ctx, { m: o, lane: ctx.lane }, e.played.power); } } },
  // Cloning Lab — "After you play a character here, fill your spaces here with copies of it."
  'cloning-lab': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; for (let s = 0; s < 3; s++) if (ctx.g.board[ctx.lane][e.pid][s] === null) ctx.api.summonAt(ctx, e.pid, { name: e.played.name, power: e.played.power, health: e.played.health }, ctx.lane, s); } },
  // Humpty Dumpty's Wall — "After a character reveals here it has a 25% chance to be destroyed."
  'humpty-dumptys-wall': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; if (ctx.rng() < 0.25) { const p = ctx.api.posOf(ctx, e.played); if (p) ctx.api.destroyAt(ctx, { ...p, m: e.played }); } } },

  // First-character-here grants:
  'godmothers-cottage': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.buff(ctx, ctx.ev.played, 3, 3); } },
  'breadcrumb-trail': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Double Attack'); } },
  'castle-frankenstein': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Rebirth'); } },
  'lake-sanctuary': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Shield'); } },
  'musketeer-manor': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'First Strike'); } },
  'nottingham-battlements': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.ev.played.snipe = Math.max(ctx.ev.played.snipe || 0, 2); } },
  'geppettos-workshop': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid) && ctx.ev.played.code) ctx.api.addToHand(ctx, ctx.ev.pid, ctx.ev.played.code); } },
  'echo-cavern': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e) && firstHere(ctx.loc, e.pid)) ctx.api.summonElsewhere(ctx, e.pid, { name: e.played.name, power: e.played.power, health: e.played.health }, ctx.lane); } },

  // Survive-here:
  'briar-patch': { onSurviveAny(ctx) { const m = ctx.ev.minion; const p = ctx.api.posOf(ctx, m); if (p && p.lane === ctx.lane) ctx.api.returnToHand(ctx, { ...p, m }); } },
  'hamelin-sewers': { onSurviveAny(ctx) { const m = ctx.ev.minion; const p = ctx.api.posOf(ctx, m); if (p && p.lane === ctx.lane) for (let s = 0; s < 3; s++) if (ctx.g.board[ctx.lane][p.pid][s] === null) { ctx.api.summonAt(ctx, p.pid, { name: 'Mouse', power: 1, health: 1 }, ctx.lane, s); break; } } },

  // After-combat (this lane):
  'burnturn-arena': { afterCombat(ctx) { for (const c of laneMinions(ctx)) ctx.api.dealTo(ctx, { m: c.m, lane: ctx.lane }, 1); } },
  'london-bridge': { afterCombat(ctx) { ctx.api.dealTo(ctx, { barrier: true, pid: 0, lane: ctx.lane }, 1); ctx.api.dealTo(ctx, { barrier: true, pid: 1, lane: ctx.lane }, 1); } },
  'ballroom': { afterCombat(ctx) { for (let p = 0; p < 2; p++) { const cs = laneMinions(ctx).filter((c) => c.pid === p); const c = cs.length ? cs[Math.floor(ctx.rng() * cs.length)] : null; if (c) ctx.api.returnToHand(ctx, c); } } },
  'grendels-mere': { afterCombat(ctx) { for (let p = 0; p < 2; p++) if (laneMinions(ctx).some((c) => c.pid === p && c.m.health < c.m.maxHealth)) ctx.api.draw(ctx, p); } },
  'house-of-cards': { afterCombat(ctx) { if (ctx.g.round === 3) for (const c of laneMinions(ctx)) ctx.api.destroyAt(ctx, c); } },

  // Before-combat:
  'foot-race': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) c.m.power = c.m.health; } },

  // Round-start:
  'arcane-leyline': { onRoundStart(ctx) { for (let p = 0; p < 2; p++) ctx.g.players[p].manaBonusNext = (ctx.g.players[p].manaBonusNext || 0) + 2; } },
  'midnight-belltower': { onRoundStart(ctx) { if (ctx.g.round === 5) for (const c of laneMinions(ctx)) ctx.api.returnToHand(ctx, c); } },
  'nostradamus-call': { onRoundStart(ctx) { if (ctx.g.round === 6) { ctx.g.players[0].deck = []; ctx.g.players[1].deck = []; } } },
  'merlins-archive': { onRoundStart(ctx) { if (ctx.g.round === 5) for (let p = 0; p < 2; p++) { ctx.api.addRandomCard(ctx, p, 'Spell'); ctx.api.addRandomCard(ctx, p, 'Spell'); } } },
  'dr-franks-vats': { onRoundStart(ctx) { if (ctx.g.round === 4) { ctx.api.summonFromGraveyard(ctx, 0); ctx.api.summonFromGraveyard(ctx, 1); } } },

  // ── Batch L3 ──
  // Keyword auras (idempotent each combat):
  'stomping-grounds': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) c.m.kw.add('Trample'); } },
  'the-colosseum': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) c.m.kw.add('Double Attack'); } },
  'windmill-ridge': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) c.m.kw.add('Defender'); } },
  'poison-grounds': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) if (c.m.alignment === 'Evil') c.m.kw.add('Deathtouch'); } },

  // Stat auras (applied on entry to avoid stacking):
  'vacant-armory': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.ev.played.power += 1; } },
  'the-nursery': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.buff(ctx, ctx.ev.played, 0, 1); } },
  'sapping-tree': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.buff(ctx, ctx.ev.played, -1, -1); } },
  'round-table': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e) && e.played.alignment === 'Good') e.played.power += 2; } },
  'stepmothers-court': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e) && e.played.alignment === 'Evil') ctx.api.buff(ctx, e.played, 0, 2); } },
  'the-old-womans-shoe': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e) && e.played.kw.size === 0) e.played.power += 3; } },

  // First-here grants:
  'poison-apple-orchard': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Deathtouch'); } },
  'troll-bridge': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Defender'); } },
  'wild-boar-woods': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Trample'); } },
  'wall-of-dumpty': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) { const p = ctx.api.posOf(ctx, ctx.ev.played); if (p) ctx.api.destroyAt(ctx, { ...p, m: ctx.ev.played }); } } },

  // On-play effects:
  'ashen-grove': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; const r = ctx.api.handRightmost(ctx, e.pid); if (r) ctx.api.discard(ctx, e.pid, r); ctx.api.draw(ctx, e.pid); } },
  'broom-closet': { onPlay(ctx) { if (ctx.ev.isSpell && ctx.ev.pid != null) for (const c of laneMinions(ctx)) if (c.pid === ctx.ev.pid) ctx.api.buff(ctx, c.m, 1, 1); } },
  'spikestone-ridge': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.dealTo(ctx, { m: ctx.ev.played, lane: ctx.lane }, 1); } },
  'the-well': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.heal(ctx, { barrier: true, pid: ctx.ev.pid, lane: ctx.lane }, 1); } },
  'the-gallows': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; const t = ctx.api.pick(ctx, laneMinions(ctx).filter((c) => c.pid !== e.pid)); if (t) ctx.api.destroyAt(ctx, t); } },
  'dwarven-mine': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.addManaNext(ctx, ctx.ev.pid); } },
  'royal-rose-garden': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.buff(ctx, ctx.ev.played, 2, 2); } },
  'star-blazing-realm': { onPlay(ctx) { if (ctx.ev.isSpell && ctx.ev.pid != null) ctx.api.dealTo(ctx, { barrier: true, pid: 1 - ctx.ev.pid, lane: ctx.lane }, 1); } },
  'giants-keep': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e) || (e.cost || 0) < 6) return; const t = ctx.api.pick(ctx, laneMinions(ctx).filter((c) => c.pid !== e.pid)); if (t) ctx.api.dealTo(ctx, t, 3); } },
  // Chicken Coop — "First char you play here each round → draw. If BOTH players played chars here this round, destroy all chars here."
  'chicken-coop': {
    onPlay(ctx) {
      const e = ctx.ev; if (!here(ctx, e)) return;
      if (!ctx.loc._drew) ctx.loc._drew = {};
      if (ctx.loc._drew[e.pid] !== ctx.g.round) { ctx.loc._drew[e.pid] = ctx.g.round; ctx.api.draw(ctx, e.pid); }
      if (!ctx.loc._played) ctx.loc._played = {};
      ctx.loc._played[e.pid] = ctx.g.round;
      if (ctx.loc._played[0] === ctx.g.round && ctx.loc._played[1] === ctx.g.round) for (const c of laneMinions(ctx)) ctx.api.destroyAt(ctx, c);
    },
  },

  // After-combat:
  'training-dojo': { afterCombat(ctx) { for (const c of laneMinions(ctx)) c.m.power += 1; } },
  'tidal-pools': { afterCombat(ctx) { const ms = laneMinions(ctx); if (!ms.length) return; const lo = Math.min(...ms.map((c) => c.m.power)); for (const c of ms) if (c.m.power === lo) c.m.power += 2; } },
  'the-hill': { afterCombat(ctx) { const ms = laneMinions(ctx); if (!ms.length) return; const hi = Math.max(...ms.map((c) => c.m.power)); for (const c of ms) if (c.m.power < hi) ctx.api.destroyAt(ctx, c); } },
  'wolfs-doorstep': { afterCombat(ctx) { for (let p = 0; p < 2; p++) { let pl = false; for (let s = 0; s < 3; s++) { const m = ctx.g.board[ctx.lane][p][s]; if (m && m.playedRound === ctx.g.round) pl = true; } if (!pl) ctx.api.dealTo(ctx, { barrier: true, pid: p, lane: ctx.lane }, 1); } } },

  // Death-here:
  'retribution-grounds': { onCharDeath(ctx) { ctx.api.dealTo(ctx, { barrier: true, pid: 1 - ctx.ev.pid, lane: ctx.lane }, 1); } },
  'soul-artillery': { onCharDeath(ctx) { ctx.api.dealTo(ctx, { barrier: true, pid: 0, lane: ctx.lane }, 1); ctx.api.dealTo(ctx, { barrier: true, pid: 1, lane: ctx.lane }, 1); } },
  'yagas-bonefire': { onCharDeath(ctx) { const a = ctx.api.pick(ctx, laneMinions(ctx).filter((c) => c.pid === ctx.ev.pid)); if (a) a.m.power += 1; } },
  'the-crucible': { onCharDeath(ctx) { const a = ctx.api.pick(ctx, laneMinions(ctx).filter((c) => c.pid === ctx.ev.pid)); if (a) ctx.api.buff(ctx, a.m, 1, 1); } },
  'seance-parlor': { onCharDeath(ctx) { ctx.api.addRandomCard(ctx, ctx.ev.pid, 'Spell'); } },

  // Barrier-destroyed-here:
  'veterans-monument': { onBarrierDestroyed(ctx) { for (let l = 0; l < 3; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) { const m = ctx.g.board[l][p][s]; if (m) ctx.api.buff(ctx, m, 1, 1); } } },
  'library-of-alexandria': { onBarrierDestroyed(ctx) { if (ctx.loc._done) return; ctx.loc._done = true; for (let p = 0; p < 2; p++) for (let i = 0; i < 4; i++) ctx.api.draw(ctx, p); } },

  // Moved-here:
  'emerald-city': { onMoved(ctx) { const m = ctx.ev.mover; const p = ctx.api.posOf(ctx, m); if (p && p.lane === ctx.lane) ctx.api.buff(ctx, m, 2, 2); } },

  // Game-start (add to both hands):
  'morgans-sanctum': { init(ctx) { ctx.api.addRandomCard(ctx, 0, 'Spell'); ctx.api.addRandomCard(ctx, 1, 'Spell'); } },
  'frying-pan': { init(ctx) { ctx.api.addRandomCard(ctx, 0); ctx.api.addRandomCard(ctx, 1); } },
  'snow-queens-palace': { init(ctx) { ctx.api.addToHand(ctx, 0, 'C00124_SB'); ctx.api.addToHand(ctx, 1, 'C00124_SB'); } },
  'poohs-pantry': { init(ctx) { ctx.api.addToHand(ctx, 0, 'C00085_SB'); ctx.api.addToHand(ctx, 1, 'C00085_SB'); } },
  'tornado-alley': { init(ctx) { ctx.api.addToHand(ctx, 0, 'C00061_SB'); ctx.api.addToHand(ctx, 1, 'C00061_SB'); } },
  // ── locations completed from the game's own LocationData (2026-12-20) ──
  'junkyard': { init(ctx) { for (let p = 0; p < 2; p++) { const c = ctx.api.handRandom(ctx, p); if (c) ctx.api.discard(ctx, p, c); } } }, // both players discard a random card
  'hamelin': { onRoundStart(ctx) { if (ctx.g.round === 5) for (let p = 0; p < 2; p++) ctx.api.summonFromHand(ctx, p, ctx.lane); } }, // round 5: each player summons a random minion from hand here
  'treasure-trove': { onRoundStart(ctx) { for (let p = 0; p < 2; p++) ctx.api.putItemRandomInLane(ctx, p, ctx.lane, 'GoldCoin'); } }, // each round: a Gold Coin on an empty space per player here
  'bakery': { onBarrierDestroyed(ctx) { if (ctx.loc._done) return; ctx.loc._done = true; let i = 0; for (let l = 0; l < 3; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) if (ctx.g.board[l][p][s] === null && !(ctx.g.items && ctx.g.items[l][p][s])) ctx.g.items[l][p][s] = { type: (i++ % 2 ? 'Cookie' : 'Food') }; } }, // first barrier destroyed here → fill empty spaces with Cookies (+1/+1) and Cakes (+2/+2)

  // Mirror Dimension (On Reveal ×2) & Burial Grounds (On Death ×2) handled in engine fire() — no entry.
  // treasurers-office (cost +1), drury-lane etc. handled in engine effectiveCost — no entry.

  // ── Batch L4 ──
  // Junkyard — "Both players discard a random card."
  junkyard: { init(ctx) { for (let p = 0; p < 2; p++) { const c = ctx.api.handRandom(ctx, p); if (c) ctx.api.discard(ctx, p, c); } } },
  // Crystal Sanctum — "Add Merlin's Prophecy to both players' hands."
  'crystal-sanctum': { init(ctx) { ctx.api.addToHand(ctx, 0, 'C00306_SB'); ctx.api.addToHand(ctx, 1, 'C00306_SB'); } },
  // Reflecting Pool — "After you play a character here, copy it in another location."
  'reflecting-pool': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e)) ctx.api.summonElsewhere(ctx, e.pid, { name: e.played.name, power: e.played.power, health: e.played.health }, ctx.lane); } },
  // Sherwood Outpost — "The first time an ally is summoned here each round, draw a card."
  'sherwood-outpost': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; if (!ctx.loc._r) ctx.loc._r = {}; if (ctx.loc._r[e.pid] === ctx.g.round) return; ctx.loc._r[e.pid] = ctx.g.round; ctx.api.draw(ctx, e.pid); } },
  // Knowledge Vault — "The first player to fill this location draws a card."
  'knowledge-vault': {
    onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e) || ctx.loc._done) return; let full = true; for (let s = 0; s < 3; s++) if (ctx.g.board[ctx.lane][e.pid][s] === null) full = false; if (full) { ctx.loc._done = true; ctx.api.draw(ctx, e.pid); } },
  },
  // Overloaded Circuit — "The first player to fill this location deals 5 damage to the opponent's barrier here."
  'overloaded-circuit': {
    onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e) || ctx.loc._done) return; let full = true; for (let s = 0; s < 3; s++) if (ctx.g.board[ctx.lane][e.pid][s] === null) full = false; if (full) { ctx.loc._done = true; ctx.api.dealTo(ctx, { barrier: true, pid: 1 - e.pid, lane: ctx.lane }, 5); } },
  },
  // The Sultan's Court — "At the start of each round, draw a card."
  'the-sultans-court': { onRoundStart(ctx) { ctx.api.draw(ctx, 0); ctx.api.draw(ctx, 1); } },
  // Giant's Beacon — "Draw your highest-cost card. Set its cost to 5."
  'giants-beacon': {
    init(ctx) { for (let p = 0; p < 2; p++) { const d = ctx.g.players[p].deck; if (!d.length) continue; let bi = 0; for (let i = 1; i < d.length; i++) if (d[i].mana > d[bi].mana) bi = i; const c = { ...d.splice(bi, 1)[0], mana: 5 }; ctx.g.players[p].hand.push(c); } } },
  // Hero Emerges — "Draw your legendary card. If you can't, draw a card instead."
  'hero-emerges': {
    init(ctx) { for (let p = 0; p < 2; p++) { const d = ctx.g.players[p].deck; const i = d.findIndex((c) => c.rarity === 'Legendary'); if (i >= 0) ctx.g.players[p].hand.push(d.splice(i, 1)[0]); else ctx.api.draw(ctx, p); } } },
  // Tinkerer's Toolbox — "Both players draw a random 1-cost card from their deck."
  'tinkerers-toolbox': {
    init(ctx) { for (let p = 0; p < 2; p++) { const d = ctx.g.players[p].deck; const ones = d.map((c, i) => [c, i]).filter(([c]) => c.mana === 1); if (ones.length) { const [, i] = ones[Math.floor(ctx.rng() * ones.length)]; ctx.g.players[p].hand.push(d.splice(i, 1)[0]); } } } },
  // The Robber's Den — "Draw 2 cards from your opponent's deck."
  'the-robbers-den': {
    init(ctx) { for (let p = 0; p < 2; p++) { const d = ctx.g.players[1 - p].deck; for (let k = 0; k < 2 && d.length; k++) ctx.g.players[p].hand.push(d.splice(Math.floor(ctx.rng() * d.length), 1)[0]); } } },

  // ── Batch L5 ──
  ruins: {}, // "(This location has no ability)" — inert by design
  'the-enchanted-forest': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; const k = ['First Strike', 'Double Attack', 'Deathtouch', 'Trample', 'Shield']; ctx.api.giveKeyword(ctx, e.played, k[Math.floor(ctx.rng() * k.length)]); } },
  'darkwood-trail': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; const t = ctx.api.pick(ctx, laneMinions(ctx).filter((c) => c.pid !== e.pid)); if (t) { const d = otherLaneDest(ctx, t.pid); if (d) ctx.api.moveTo(ctx, t, d[0], d[1]); } } },
  'dorothys-farmhouse': { beforeCombat(ctx) { if (ctx.g.round !== 5) return; for (const c of laneMinions(ctx)) { const d = otherLaneDest(ctx, c.pid); if (d) ctx.api.moveTo(ctx, { lane: ctx.lane, slot: c.slot, pid: c.pid }, d[0], d[1]); } } },
  'heart-of-the-sea': { beforeCombat(ctx) { for (let p = 0; p < 2; p++) { let kept = false; for (let s = 0; s < 3; s++) { const m = ctx.g.board[ctx.lane][p][s]; if (m) { if (!kept) kept = true; else ctx.api.destroyAt(ctx, { lane: ctx.lane, slot: s, pid: p, m }); } } } } },
  hamelin: { beforeCombat(ctx) { if (ctx.g.round === 5) { ctx.api.summonFromHand(ctx, 0, ctx.lane); ctx.api.summonFromHand(ctx, 1, ctx.lane); } } },
  'the-rabbit-hole': { onRoundStart(ctx) { if (ctx.g.round !== 5) return; for (let p = 0; p < 2; p++) { const pl = ctx.g.players[p]; pl.deck.push(...pl.hand.splice(0)); for (let i = pl.deck.length - 1; i > 0; i--) { const j = Math.floor(ctx.rng() * (i + 1)); [pl.deck[i], pl.deck[j]] = [pl.deck[j], pl.deck[i]]; } ctx.api.draw(ctx, p); ctx.api.draw(ctx, p); } } },
  'treasure-cave': { onRoundStart(ctx) { if (ctx.g.round !== 7) return; const a = ctx.g.players[0].barriers[ctx.lane], b = ctx.g.players[1].barriers[ctx.lane]; if (a > b) ctx.g.players[0].manaBonusNext = (ctx.g.players[0].manaBonusNext || 0) + 7; else if (b > a) ctx.g.players[1].manaBonusNext = (ctx.g.players[1].manaBonusNext || 0) + 7; } },
  'windy-woods': { afterCombat(ctx) { for (const c of laneMinions(ctx)) if (ctx.rng() < 0.5) { const d = otherLaneDest(ctx, c.pid); if (d) ctx.api.moveTo(ctx, { lane: ctx.lane, slot: c.slot, pid: c.pid }, d[0], d[1]); } } },

  // ── Batch L6 (2026-12-17, autonomous — texts/tokens from originsmeta) ──
  // Alchemical Fallout — "Ruin one of the other locations after round 4."
  'alchemical-fallout': { onRoundStart(ctx) { if (ctx.g.round > 4 && !ctx.loc._done) { ctx.loc._done = true; const o = []; for (let l = 0; l < 3; l++) if (l !== ctx.lane && ctx.g.locations[l]) o.push(l); if (o.length) ctx.g.locations[o[Math.floor(ctx.rng() * o.length)]] = null; } } },
  // Conveyor Belt — "After combat, move ALL characters here one space to the right." (3-slot rotate per side)
  'conveyor-belt': { afterCombat(ctx) { const b = ctx.g.board[ctx.lane]; for (let p = 0; p < 2; p++) { const r = b[p], n = [r[2], r[0], r[1]]; for (let s = 0; s < 3; s++) { b[p][s] = n[s]; if (n[s]) n[s].movedRound = ctx.g.round; } } ctx.g.movedThisRound = true; } },
  // Farmstead — "When this reveals, shuffle 3 Pumpkins into both players' decks."
  'farmstead': { init(ctx) { for (let p = 0; p < 2; p++) { const d = ctx.g.players[p].deck; for (let i = 0; i < 3; i++) { const at = Math.floor(ctx.rng() * (d.length + 1)); d.splice(at, 0, { code: 'PUMPKIN', name: 'Pumpkin', mana: 0, type: 'Spell' }); } } } },
  // Sleepy Hollow — "When an Evil character here enters play, shuffle a Pumpkin into the opponent's deck."
  'sleepy-hollow': { onPlay(ctx) { const e = ctx.ev; if (here(ctx, e) && e.played.alignment === 'Evil') { const d = ctx.g.players[1 - e.pid].deck; const at = Math.floor(ctx.rng() * (d.length + 1)); d.splice(at, 0, { code: 'PUMPKIN', name: 'Pumpkin', mana: 0, type: 'Spell' }); } } },
  // The Endless Crypt — "When a Good ally dies here, add a Zombie to your hand."
  'the-endless-crypt': { onCharDeath(ctx) { const e = ctx.ev; if (e.m && e.m.alignment === 'Good') ctx.api.addCustomCard(ctx, e.pid, { code: 'ZOMBIE', name: 'Zombie', mana: 1, type: 'Minion', power: 2, health: 2 }); } },
  // Scales of Justice — "If you are losing here, allies here have +2 power."
  'scales-of-justice': { beforeCombat(ctx) { for (let p = 0; p < 2; p++) if (ctx.g.players[p].barriers[ctx.lane] < ctx.g.players[1 - p].barriers[ctx.lane]) for (const c of laneMinions(ctx)) if (c.pid === p) c.m.power += 2; } },
  // Valhalla — "If your barrier here has been destroyed, all allies have +2 power."
  'valhalla': { beforeCombat(ctx) { for (let p = 0; p < 2; p++) if (ctx.g.players[p].barrierDestroyed[ctx.lane] > 0) for (const c of laneMinions(ctx)) if (c.pid === p) c.m.power += 2; } },
  // Wukong's Solitude — "If you only have 1 character here, it has +3 power/+3 health and Defender."
  'wukongs-solitude': { beforeCombat(ctx) { for (let p = 0; p < 2; p++) { const mine = laneMinions(ctx).filter((c) => c.pid === p); if (mine.length === 1) { const m = mine[0].m; m.power += 3; m.health += 3; m.maxHealth += 3; m.kw.add('Defender'); } } } },
  // Power Catalyst — "While this location is full of allies, all allies have +2 power/+2 health."
  'power-catalyst': { beforeCombat(ctx) { for (let p = 0; p < 2; p++) { const mine = laneMinions(ctx).filter((c) => c.pid === p); if (mine.length === 3) for (const c of mine) { c.m.power += 2; c.m.health += 2; c.m.maxHealth += 2; } } } },
  // Hunting Grounds — 'Characters here have "On Kill: I get +2 power".' (engine fires location onKill with killer)
  'hunting-grounds': { onKill(ctx) { if (ctx.ev.killer) ctx.ev.killer.power += 2; } },
  // Open Meadow — "When a character enters play here, give it Move."
  'open-meadow': { onPlay(ctx) { if (here(ctx, ctx.ev)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Move'); } },
  // Wonderland — "Characters here have Movable."
  'wonderland': { beforeCombat(ctx) { for (const c of laneMinions(ctx)) c.m.kw.add('Movable'); } },
  // Yellow Brick Road — "The first character you play here gets Move."
  'yellow-brick-road': { onPlay(ctx) { if (here(ctx, ctx.ev) && firstHere(ctx.loc, ctx.ev.pid)) ctx.api.giveKeyword(ctx, ctx.ev.played, 'Move'); } },
  // Hundred Acre Wood — "Summon Christopher Robin here for both players." (Christopher Robin 5/4 vanilla, originsmeta)
  'hundred-acre-wood': { init(ctx) { for (let p = 0; p < 2; p++) ctx.api.summonAtRandomInLane(ctx, p, { code: 'CHRISROBIN', name: 'Christopher Robin', power: 5, health: 4 }, ctx.lane); } },
  // Bandersnatch Burrow — "After you play a character here, 10% chance it transforms into a Bandersnatch this round." (Bandersnatch 7/7 Trample)
  'bandersnatch-burrow': { onPlay(ctx) { if (here(ctx, ctx.ev) && ctx.rng() < 0.10) ctx.api.transform(ctx, ctx.ev.played, { code: 'BANDERSNATCH', name: 'Bandersnatch', power: 7, health: 7, keywords: ['Trample'] }); } },
  // Reanimation Vault — "The first time you empty your hand, summon the highest-power character in your graveyard at a random space here." (approx: checked at round start)
  'reanimation-vault': { onRoundStart(ctx) { if (!ctx.loc._done) ctx.loc._done = {}; for (let p = 0; p < 2; p++) { if (ctx.loc._done[p] || ctx.g.players[p].hand.length !== 0) continue; ctx.loc._done[p] = true; const gy = ctx.g.players[p].graveyard.filter((c) => c.type !== 'Spell' && c.power != null); if (gy.length) { gy.sort((a, b) => b.power - a.power); const c = gy[0]; ctx.g.players[p].graveyard.splice(ctx.g.players[p].graveyard.indexOf(c), 1); ctx.api.summonAtRandomInLane(ctx, p, { code: c.code, name: c.name, power: c.power, health: c.health, keywords: c.keywords }, ctx.lane); } } } },
  // Gingerbread Grove — "Each round, put a Food on a random empty space here for each player." (Food = +2/+2 to the character that enters it)
  'gingerbread-grove': { onRoundStart(ctx) { for (let p = 0; p < 2; p++) ctx.api.putFoodRandomInLane(ctx, p, ctx.lane); } },
  // Fleet St. Barbershop — "Characters that die here have a 50% chance of leaving a Food on their space."
  'fleet-st-barbershop': { onCharDeath(ctx) { const e = ctx.ev; if (e.slot != null && ctx.rng() < 0.5) ctx.api.putFoodAt(ctx, e.pid, ctx.lane, e.slot); } },
  // The Witch's Oven — "After combat, destroy a random character here and put a Food on its space."
  'the-witchs-oven': { afterCombat(ctx) { const ms = laneMinions(ctx); if (ms.length) { const c = ms[Math.floor(ctx.rng() * ms.length)]; ctx.api.destroyAt(ctx, c); ctx.api.putFoodAt(ctx, c.pid, ctx.lane, c.slot); } } },

  // ── Batch L7 ──
  // Sherwood Forest — "Summon a Merry Man at a random location each round." (Merry Man 1/1; for each player)
  'sherwood-forest': { onRoundStart(ctx) { for (let p = 0; p < 2; p++) ctx.api.summonAtRandomInLane(ctx, p, { code: 'MERRYMAN', name: 'Merry Man', power: 1, health: 1 }, Math.floor(ctx.rng() * 3)); } },
  // Simple Simon's Fair — "Each player adds a Food on a random space at each location." (every lane, each round)
  'simple-simons-fair': { onRoundStart(ctx) { for (let p = 0; p < 2; p++) for (let l = 0; l < 3; l++) ctx.api.putFoodRandomInLane(ctx, p, l); } },
  // City of Thieves / Poltergeist Party — "Draw from your opponent's deck instead of your own." (engine draw() redirect while present)
  'city-of-thieves': {},
  'poltergeist-party': {},
  // The Dollhouse — "Summon a 1/1 copy of a character from your hand here." (at reveal, for each player, a random hand character)
  'the-dollhouse': { init(ctx) { for (let p = 0; p < 2; p++) { const hand = ctx.g.players[p].hand.filter((c) => c.type !== 'Spell' && c.power != null); if (hand.length) { const c = hand[Math.floor(ctx.rng() * hand.length)]; ctx.api.summonAtRandomInLane(ctx, p, { code: c.code, name: c.name, power: 1, health: 1, keywords: c.keywords }, ctx.lane); } } } },
  // Magic Mushroom — "After you play a character here, transform it into a (random) character that costs 1 more."
  'magic-mushroom': { onPlay(ctx) { const e = ctx.ev; if (!here(ctx, e)) return; const cost = (e.cost != null ? e.cost : 0) + 1; const src = ctx.api.randomMinionOfCost(ctx, cost); if (src) ctx.api.transform(ctx, e.played, { code: src.code, name: src.name, power: src.power, health: src.health, keywords: src.keywords, ability: src.ability }); } },
  // Mana Battery — "Keep your leftover mana between rounds." (engine playPhase carries p._manaCarry while present)
  'mana-battery': {},
  // Isochronal Equilibrium — "You can only play cards here on even turns." (engine laneBlocksPlay on odd rounds)
  'isochronal-equilibrium': {},
  // Narrow Corridor — "You can only play one character at this location each round." (engine laneBlocksPlay)
  'narrow-corridor': {},
  // Turning Point — "Combat direction is reversed." Combat normally resolves slots left→right (0,1,2);
  // in this lane it resolves right→left (2,1,0). Honored by combatPhase. (Marcello 2026-12-17)
  'turning-point': {},
  // The Mad Tea Party — "After you play an ally here, swap it with a random character in your deck."
  'the-mad-tea-party': {
    onPlay(ctx) {
      const e = ctx.ev; if (!here(ctx, e)) return;
      const pl = ctx.g.players[e.pid];
      const idxs = pl.deck.map((c, i) => [c, i]).filter(([c]) => c.type !== 'Spell' && c.power != null);
      if (!idxs.length) return;
      const [dc, di] = idxs[Math.floor(ctx.rng() * idxs.length)];
      const pos = ctx.api.posOf(ctx, e.played); if (!pos) return;
      pl.deck.splice(di, 1);
      ctx.g.board[pos.lane][pos.pid][pos.slot] = null;
      ctx.api.summonAt(ctx, e.pid, { code: dc.code, name: dc.name, power: dc.power, health: dc.health, keywords: dc.keywords }, pos.lane, pos.slot);
      if (e.played._card) pl.deck.push(e.played._card);
    },
  },
};

module.exports = { LOCATIONS };
