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
};

module.exports = { LOCATIONS };
