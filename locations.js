/*
 * Origins TCG — location effects (Phase 3).
 *
 * One location is assigned per lane at game start (engine newGame). Effects react to
 * events via the same bus as cards: handlers keyed by slug, called with
 *   ctx = { g, lane, api, rng, ev }
 * (lane = this location's lane; NO pid — locations are neutral, use ev.pid when needed).
 * `damageMult` is a passive read by engine laneDamageMult. Grow batch by batch (135 total).
 */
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
};

module.exports = { LOCATIONS };
