/*
 * Origins TCG — ability registry (Phase 2).
 *
 * Each entry maps a card `code` → trigger handlers. Cards NOT listed here are
 * vanilla: stats + any generic COMBAT keywords (First Strike / Double Attack /
 * Deathtouch / Trample / Shield), which the engine applies automatically from the
 * card's `keywords` field. So the sim runs on the full pool today; we add specific
 * text-effects here batch by batch (198 total).
 *
 * Handlers receive a `ctx` built by the engine:
 *   ctx = { g, pid, lane, slot, self, api, rng }
 * and use ctx.api.* primitives (defined in engine.js) so this file never imports
 * the engine (no cycle). Keep each handler a faithful translation of the card text.
 */
const ABILITIES = {
  // ── Batch 1: proof-of-framework (2 cards) ──

  // Black Knight — "On Reveal: Deal 2 damage to the enemy across from me."
  C00006_MB: {
    onReveal(ctx) {
      const e = ctx.api.across(ctx);
      if (e) ctx.api.deal(ctx, e, 2);
    },
  },

  // Three Blind Mice — "On Death: Summon a Mouse [1⚔/1♥] on two random spaces."
  C00002_MB: {
    onDeath(ctx) {
      ctx.api.summonRandom(ctx, ctx.pid, { name: 'Mouse', power: 1, health: 1 }, 2);
    },
  },
};

module.exports = { ABILITIES };
