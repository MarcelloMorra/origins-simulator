/*
 * Origins TCG — ability registry (Phase 2).
 *
 * Each entry maps a card `code` → trigger handlers (onReveal / onDeath). Cards NOT
 * listed here are vanilla: stats + any generic COMBAT keywords (First Strike / Double
 * Attack / Deathtouch / Trample / Shield / Snipe N), applied automatically by the engine
 * from the card's data. So the sim runs on the full pool today; we add text-effects here
 * batch by batch (198 total).
 *
 * Handlers get ctx = { g, pid, lane, slot, self, api, rng } and use ctx.api.* primitives
 * (defined in engine.js) so this file never imports the engine. Each handler is a faithful
 * translation of the card's printed text.
 */
const ABILITIES = {
  // ── Batch 0: framework proof ──
  // Black Knight — "On Reveal: Deal 2 damage to the enemy across from me."
  C00006_MB: { onReveal(ctx) { const e = ctx.api.across(ctx); if (e) ctx.api.deal(ctx, e, 2); } },
  // Three Blind Mice — "On Death: Summon a Mouse [1/1] on two random spaces."
  C00002_MB: { onDeath(ctx) { ctx.api.summonRandom(ctx, ctx.pid, { name: 'Mouse', power: 1, health: 1 }, 2); } },

  // ── Batch 1: common On Reveal effects (damage / buff / draw / summon / destroy / move) ──

  // Scarecrow — "On Reveal: Draw a card."
  C00155_MB: { onReveal(ctx) { ctx.api.draw(ctx, ctx.pid); } },

  // Piglet — "On Reveal: Give other allies here +1⚔."
  C00199_MB: { onReveal(ctx) { for (const c of ctx.api.laneAllies(ctx)) c.m.power += 1; } },

  // Bagheera — "On Reveal: If I'm on a middle space, I get +2⚔/+2♥."
  C00245_MB: { onReveal(ctx) { if (ctx.slot === 1) { ctx.self.power += 2; ctx.self.health += 2; } } },

  // Tuck — "On Reveal: If an enemy was played here this round, draw a card."
  C00001_MB: { onReveal(ctx) { if (ctx.api.enemyPlayedInLaneThisRound(ctx)) ctx.api.draw(ctx, ctx.pid); } },

  // Little John — "On Reveal: If an enemy was played here this round, I get +2⚔/+2♥."
  C00074_MB: { onReveal(ctx) { if (ctx.api.enemyPlayedInLaneThisRound(ctx)) { ctx.self.power += 2; ctx.self.health += 2; } } },

  // Rumple — "On Reveal: You get +1 mana next round."
  C00016_MB: { onReveal(ctx) { ctx.api.addManaNext(ctx, ctx.pid); } },

  // Frog Prince — "Choose One: On Reveal: +3⚔ OR +3♥." (agent choice; random for now)
  C00264_MB: { onReveal(ctx) { if (ctx.rng() < 0.5) ctx.self.power += 3; else ctx.self.health += 3; } },

  // Mad Hatter — "On Reveal: Deal 3 damage divided randomly between enemies and the
  // opponent's barrier here." (3 points, each to a random enemy-in-lane or the barrier)
  C00005_MB: {
    onReveal(ctx) {
      for (let i = 0; i < 3; i++) {
        const opts = ctx.api.laneEnemies(ctx).filter((c) => c.m.health > 0).concat(['barrier']);
        const t = ctx.api.pick(ctx, opts);
        if (t === 'barrier') ctx.api.damageEnemyBarrier(ctx, ctx.lane, 1);
        else if (t) ctx.api.deal(ctx, t.m, 1);
      }
    },
  },

  // Jack — "On Reveal: Destroy a random enemy that has 7 or more ⚔."
  C00110_MB: {
    onReveal(ctx) {
      const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx).filter((c) => c.m.power >= 7));
      if (t) ctx.api.destroyAt(ctx, t);
    },
  },

  // Moby — "On Reveal: Destroy all other allies here. I get their ⚔ and ♥."
  C00049_MB: {
    onReveal(ctx) {
      for (const c of ctx.api.laneAllies(ctx)) { ctx.self.power += c.m.power; ctx.self.health += c.m.health; ctx.api.destroyAt(ctx, c); }
    },
  },

  // Tweedledum — "On Reveal: Summon Tweedledee, a copy of me, at another random location."
  C00106_MB: {
    onReveal(ctx) {
      ctx.api.summonElsewhere(ctx, ctx.pid, { name: 'Tweedledee', power: ctx.self.power, health: ctx.self.health }, ctx.lane);
    },
  },

  // Cheshire — "On Reveal: I swap spaces with another ally."
  C00004_MB: {
    onReveal(ctx) {
      const t = ctx.api.pick(ctx, ctx.api.allyCells(ctx).filter((c) => c.m !== ctx.self));
      if (t) ctx.api.swap(ctx, { lane: ctx.lane, slot: ctx.slot, pid: ctx.pid }, t);
    },
  },
};

module.exports = { ABILITIES };
