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
  C00245_MB: { onReveal(ctx) { if (ctx.slot === 1) ctx.api.buff(ctx, ctx.self, 2, 2); } },

  // Tuck — "On Reveal: If an enemy was played here this round, draw a card."
  C00001_MB: { onReveal(ctx) { if (ctx.api.enemyPlayedInLaneThisRound(ctx)) ctx.api.draw(ctx, ctx.pid); } },

  // Little John — "On Reveal: If an enemy was played here this round, I get +2⚔/+2♥."
  C00074_MB: { onReveal(ctx) { if (ctx.api.enemyPlayedInLaneThisRound(ctx)) ctx.api.buff(ctx, ctx.self, 2, 2); } },

  // Rumple — "On Reveal: You get +1 mana next round."
  C00016_MB: { onReveal(ctx) { ctx.api.addManaNext(ctx, ctx.pid); } },

  // Frog Prince — "Choose One: On Reveal: +3⚔ OR +3♥." (agent choice; random for now)
  C00264_MB: { onReveal(ctx) { if (ctx.rng() < 0.5) ctx.api.buff(ctx, ctx.self, 3, 0); else ctx.api.buff(ctx, ctx.self, 0, 3); } },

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
      for (const c of ctx.api.laneAllies(ctx)) { ctx.api.buff(ctx, ctx.self, c.m.power, c.m.health); ctx.api.destroyAt(ctx, c); }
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

  // ── Batch 2: more On Death + On Reveal (damage / buff / summon / destroy / stats) ──

  // Banshee — "On Death: Allies get +1⚔."
  C00029_MB: { onDeath(ctx) { for (const a of ctx.api.allies(ctx)) a.power += 1; } },

  // Billy — "On Death: Deal 2 damage to a random enemy here."
  C00032_MB: { onDeath(ctx) { const t = ctx.api.pick(ctx, ctx.api.laneEnemies(ctx)); if (t) ctx.api.deal(ctx, t.m, 2); } },

  // Imhotep — "On Death: Deal 2 damage to all enemies here."
  C00036_MB: { onDeath(ctx) { for (const c of ctx.api.laneEnemies(ctx)) ctx.api.deal(ctx, c.m, 2); } },

  // Golden Egg — "On Death: Summon a Golden Goose [5/5] on this space."
  C00048_MB: { onDeath(ctx) { ctx.api.summonAt(ctx, ctx.pid, { name: 'Golden Goose', power: 5, health: 5 }, ctx.lane, ctx.slot); } },

  // Jack-in-the-Box — "On Death: Deal 2 damage to the opponent's barrier here."
  C00159_MB: { onDeath(ctx) { ctx.api.damageEnemyBarrier(ctx, ctx.lane, 2); } },

  // Cockatrice — "Deathtouch / On Death: Destroy a random enemy." (Deathtouch auto from keywords)
  C00274_MB: { onDeath(ctx) { const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx)); if (t) ctx.api.destroyAt(ctx, t); } },

  // Galahad — "On Reveal: Give other allies +1⚔/+1♥."
  C00019_MB: { onReveal(ctx) { for (const a of ctx.api.allies(ctx)) if (a !== ctx.self) ctx.api.buff(ctx, a, 1, 1); } },

  // Fairy Godmother — "On Reveal: Give another ally +3⚔/+3♥."
  C00023_MB: { onReveal(ctx) { const t = ctx.api.pick(ctx, ctx.api.allyCells(ctx).filter((c) => c.m !== ctx.self)); if (t) ctx.api.buff(ctx, t.m, 3, 3); } },

  // Baba Yaga — "On Reveal: Deal 1 damage to ANY other character and give it +3⚔."
  C00138_MB: { onReveal(ctx) { const t = ctx.api.pick(ctx, ctx.api.anyOtherCells(ctx)); if (t) { ctx.api.deal(ctx, t.m, 1); t.m.power += 3; } } },

  // Boogeyman — "On Reveal: Destroy the ally here with the lowest ⚔, even if it's me."
  C00267_MB: {
    onReveal(ctx) {
      const cells = ctx.api.laneAllies(ctx).concat([{ lane: ctx.lane, slot: ctx.slot, pid: ctx.pid, m: ctx.self }]);
      let lo = cells[0];
      for (const c of cells) if (c.m.power < lo.m.power) lo = c;
      ctx.api.destroyAt(ctx, lo);
    },
  },

  // Reynard — "On Reveal: Swap stats with the enemy across from me."
  C00149_MB: {
    onReveal(ctx) {
      const e = ctx.api.across(ctx);
      if (e) {
        const p = ctx.self.power, h = ctx.self.health;
        ctx.self.power = e.power; ctx.self.health = e.health; ctx.self.maxHealth = e.health;
        e.power = p; e.health = h; e.maxHealth = h;
      }
    },
  },

  // Mowgli — "On Reveal: Summon Baloo [6/6] at another random location."
  C00126_MB: { onReveal(ctx) { ctx.api.summonElsewhere(ctx, ctx.pid, { name: 'Baloo', power: 6, health: 6 }, ctx.lane); } },

  // Six-Gun Gorilla — "On Reveal: I get +2⚔/+2♥ for each OTHER card you played this round."
  C00346_MB: {
    onReveal(ctx) {
      const n = ctx.api.allyCells(ctx).filter((c) => c.m !== ctx.self && c.m.playedRound === ctx.g.round).length;
      ctx.api.buff(ctx, ctx.self, 2 * n, 2 * n);
    },
  },

  // El Charro Negro — "On Reveal: +2 mana permanently. On Death: -2 mana permanently."
  C00035_MB: {
    onReveal(ctx) { ctx.api.addManaPermanent(ctx, ctx.pid, 2); },
    onDeath(ctx) { ctx.api.addManaPermanent(ctx, ctx.pid, -2); },
  },

  // ── Batch 3: SPELLS (trigger `cast`; targets chosen by the spell via rng) ──

  // Bullseye — "Deal 3 damage to ANY character."
  C00013_SB: { cast(ctx) { ctx.api.dealTo(ctx, ctx.api.pick(ctx, ctx.api.allCells(ctx)), 3); } },
  // Axe Throw — "Deal 4 damage to ANY character."
  C00015_SB: { cast(ctx) { ctx.api.dealTo(ctx, ctx.api.pick(ctx, ctx.api.allCells(ctx)), 4); } },
  // Lightning Strike — "Deal 3 damage to ANY character or barrier."
  C00060_SB: { cast(ctx) { ctx.api.dealTo(ctx, ctx.api.pick(ctx, ctx.api.allCells(ctx).concat(ctx.api.allBarriers(ctx))), 3); } },
  // Obliterate — "Deal 9 damage to ANY character or barrier."
  C00190_SB: { cast(ctx) { ctx.api.dealTo(ctx, ctx.api.pick(ctx, ctx.api.allCells(ctx).concat(ctx.api.allBarriers(ctx))), 9); } },
  // Burning Oil — "Deal 1 damage to ALL characters."
  C00145_SB: { cast(ctx) { for (const c of ctx.api.allCells(ctx)) ctx.api.dealTo(ctx, c, 1); } },
  // Rain of Arrows — "Deal 2 damage to all enemies."
  C00096_SB: { cast(ctx) { for (const c of ctx.api.enemyCells(ctx)) ctx.api.dealTo(ctx, c, 2); } },
  // Dark Omen — "Destroy ANY character."
  C00028_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.destroyAt(ctx, t); } },
  // Forbidden Knowledge — "Destroy ALL characters."
  C00234_SB: { cast(ctx) { ctx.api.destroyAll(ctx); } },
  // Honey Pot — "Give ANY character +4⚔/+4♥."
  C00085_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.buff(ctx, t.m, 4, 4); } },
  // Run Over — "Give ANY character +1⚔/+1♥ and Trample."
  C00228_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) { ctx.api.buff(ctx, t.m, 1, 1); ctx.api.giveKeyword(ctx, t.m, 'Trample'); } } },
  // Defense Matrix — "Give ANY character Shield."
  C00062_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.giveKeyword(ctx, t.m, 'Shield'); } },
  // Poison Apple — "Give ANY character Deathtouch."
  C00236_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.giveKeyword(ctx, t.m, 'Deathtouch'); } },
  // Mind Palace — "Draw 2 cards."
  C00163_SB: { cast(ctx) { ctx.api.draw(ctx, ctx.pid); ctx.api.draw(ctx, ctx.pid); } },
  // Piggy Bank — "You get +1 mana permanently."
  C00161_SB: { cast(ctx) { ctx.api.addManaPermanent(ctx, ctx.pid, 1); } },
  // Reinforcements — "Summon a Merry Man [1/1] on two random spaces."
  C00014_SB: { cast(ctx) { ctx.api.summonRandom(ctx, ctx.pid, { name: 'Merry Man', power: 1, health: 1 }, 2); } },
  // Legion of the Dead — "Fill your board with Zombies [2/2]."
  C00042_SC: { cast(ctx) { ctx.api.fillOwnBoard(ctx, { name: 'Zombie', power: 2, health: 2 }); } },

  // ── Batch 4: heal / move / return-to-hand / alignment ──

  // First Aid (spell) — "Heal 6 damage from ANY character or barrier."
  C00232_SB: { cast(ctx) { ctx.api.heal(ctx, ctx.api.pick(ctx, ctx.api.allCells(ctx).concat(ctx.api.allBarriers(ctx))), 6); } },

  // Searing Light (spell) — "Deal 4 to an enemy. Heal 4 from your barrier there."
  C00026_SB: {
    cast(ctx) {
      const e = ctx.api.pick(ctx, ctx.api.enemyCells(ctx));
      if (e) { ctx.api.dealTo(ctx, e, 4); ctx.api.heal(ctx, { barrier: true, pid: ctx.pid, lane: e.lane }, 4); }
    },
  },

  // Tin Woodman — "On Reveal: Heal 8 damage from ANY other character or barrier here."
  C00094_MB: {
    onReveal(ctx) {
      const opts = ctx.api.laneAllies(ctx).concat(ctx.api.laneEnemies(ctx))
        .concat([{ barrier: true, pid: 0, lane: ctx.lane }, { barrier: true, pid: 1, lane: ctx.lane }]);
      ctx.api.heal(ctx, ctx.api.pick(ctx, opts), 8);
    },
  },

  // Flying Monkey — "On Reveal: Move ANY other character to a random space here."
  C00033_MB: {
    onReveal(ctx) {
      const t = ctx.api.pick(ctx, ctx.api.anyOtherCells(ctx));
      if (t) ctx.api.moveTo(ctx, t, ctx.lane, ctx.api.pick(ctx, ctx.api.laneSpaces(ctx, ctx.lane)));
    },
  },

  // Twister Toss (spell) — "Move an ally to any space. If occupied, swap."
  C00061_SB: {
    cast(ctx) {
      const a = ctx.api.pick(ctx, ctx.api.allyCells(ctx));
      if (a) { const [l, s] = ctx.api.pick(ctx, ctx.api.ownSpaces(ctx, ctx.pid)); ctx.api.moveTo(ctx, a, l, s); }
    },
  },

  // En Passant (spell) — "Move an ally. It deals damage equal to its ⚔ to the character across from where it moves."
  C00102_SB: {
    cast(ctx) {
      const a = ctx.api.pick(ctx, ctx.api.allyCells(ctx));
      if (!a) return;
      const mover = a.m, [l, s] = ctx.api.pick(ctx, ctx.api.ownSpaces(ctx, ctx.pid));
      ctx.api.moveTo(ctx, a, l, s);
      const foe = ctx.api.acrossOf(ctx, l, s, ctx.pid);
      if (foe) ctx.api.dealTo(ctx, { m: foe }, mover.power);
    },
  },

  // Stroke of Midnight (spell) — "Return ANY character to its owner's hand."
  C00205_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.returnToHand(ctx, t); } },

  // White Queen — "On Reveal: Return ANY character to its owner's hand."
  C00107_MB: { onReveal(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.returnToHand(ctx, t); } },

  // Glass Slipper (spell) — "Return an ally and the enemy across from it to their owners' hands."
  C00185_SB: {
    cast(ctx) {
      const a = ctx.api.pick(ctx, ctx.api.allyCells(ctx));
      if (!a) return;
      const foe = ctx.api.acrossOf(ctx, a.lane, a.slot, ctx.pid);
      ctx.api.returnToHand(ctx, a);
      if (foe) ctx.api.returnToHand(ctx, { lane: a.lane, slot: a.slot, pid: 1 - ctx.pid, m: foe });
    },
  },

  // Soul Surge (spell) — "Destroy an ally and the enemy across from it."
  C00044_SB: {
    cast(ctx) {
      const a = ctx.api.pick(ctx, ctx.api.allyCells(ctx));
      if (!a) return;
      const foe = ctx.api.acrossOf(ctx, a.lane, a.slot, ctx.pid);
      ctx.api.destroyAt(ctx, a);
      if (foe) ctx.api.destroyAt(ctx, { lane: a.lane, slot: a.slot, pid: 1 - ctx.pid, m: foe });
    },
  },

  // Wicked Stepmother — "Deathtouch (auto) / On Reveal: Give your Evil characters Deathtouch."
  C00175_MC: { onReveal(ctx) { for (const m of ctx.api.allies(ctx)) if (m.alignment === 'Evil') ctx.api.giveKeyword(ctx, m, 'Deathtouch'); } },

  // Sheriff of Nottingham — "On Reveal: Stun the enemy across from me."
  C00083_MB: { onReveal(ctx) { ctx.api.stun(ctx, ctx.api.across(ctx)); } },

  // Freeze! (spell) — "Stun ANY character."
  C00124_SB: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (t) ctx.api.stun(ctx, t.m); } },

  // ── Batch 5: REACTIVE effects (event system) ──
  // ctx.ev = the event payload: onPlay {pid, lane?, slot?, played?, isSpell, card?}, etc.

  // Beast — "When you play an ally, I get +1⚔/+1♥."
  C00109_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.played !== ctx.self) ctx.api.buff(ctx, ctx.self, 1, 1); } },

  // Beauty — "When you play an ally, draw a card."
  C00173_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.played !== ctx.self) ctx.api.draw(ctx, ctx.pid); } },

  // Lancelot — "After a Good ally enters play here, it gets +2⚔/+2♥."
  C00047_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.lane === ctx.lane && e.played && e.played !== ctx.self && e.played.alignment === 'Good') ctx.api.buff(ctx, e.played, 2, 2); } },

  // Lady of the Lake — "When you play a Good character, give it Defender."
  C00168_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.played && e.played !== ctx.self && e.played.alignment === 'Good') ctx.api.giveKeyword(ctx, e.played, 'Defender'); } },

  // Glinda — "When you play a spell, give allies +1⚔."
  C00022_MB: { onPlay(ctx) { if (ctx.ev.isSpell && ctx.ev.pid === ctx.pid) for (const a of ctx.api.allies(ctx)) a.power += 1; } },

  // Queen of the Night — "When you play a spell, deal 2 to the opponent's barrier here."
  C00270_MB: { onPlay(ctx) { if (ctx.ev.isSpell && ctx.ev.pid === ctx.pid) ctx.api.damageEnemyBarrier(ctx, ctx.lane, 2); } },

  // Big Bad Wolf — "After combat, I get +1⚔/+1♥."
  C00021_MB: { afterCombat(ctx) { ctx.api.buff(ctx, ctx.self, 1, 1); } },

  // Huntsman — "On Kill: I get +1⚔/+1♥."
  C00017_MB: { onKill(ctx) { ctx.api.buff(ctx, ctx.self, 1, 1); } },

  // Slime — "When I survive damage, summon a Slime [2/2] on a random space."
  C00224_MB: { onSurvive(ctx) { ctx.api.summonRandom(ctx, ctx.pid, { name: 'Slime', power: 2, health: 2 }, 1); } },

  // Rapunzel — "Before combat, I get +1⚔/+1♥ for each unspent mana you have."
  C00174_MB: { beforeCombat(ctx) { const n = ctx.g.players[ctx.pid].mana || 0; if (n > 0) ctx.api.buff(ctx, ctx.self, n, n); } },

  // Pegasus — "After I move, double my ⚔."
  C00052_MB: { onMove(ctx) { ctx.self.power *= 2; } },

  // ── Batch 6: more reactive (survive / afterCombat / beforeCombat / onPlay / barrier / heal / move) ──

  // Watson — "After combat, if an enemy wasn't played here this round, draw a card."
  C00010_MB: { afterCombat(ctx) { if (!ctx.api.enemyPlayedInLaneThisRound(ctx)) ctx.api.draw(ctx, ctx.pid); } },

  // Sinbad — "When I take damage, you get +1 mana next round."
  C00214_MB: { onSurvive(ctx) { ctx.api.addManaNext(ctx, ctx.pid); } },

  // Eeyore — "Trample (auto) / When I'm damaged, I get +3⚔."
  C00201_MB: { onSurvive(ctx) { ctx.api.buff(ctx, ctx.self, 3, 0); } },

  // Beowulf — "When I survive damage, I get +2⚔ and deal 2 to the opponent's barrier."
  C00318_MC: { onSurvive(ctx) { ctx.api.buff(ctx, ctx.self, 2, 0); ctx.api.damageEnemyBarrier(ctx, ctx.lane, 2); } },

  // Jill — "When I take damage, heal 2 damage from your barrier here."
  C00271_MB: { onSurvive(ctx) { ctx.api.heal(ctx, { barrier: true, pid: ctx.pid, lane: ctx.lane }, 2); } },

  // Phantom of the Opera — "Deathtouch (auto) / When I survive damage, I move one space to the right."
  C00326_MC: { onSurvive(ctx) { if (ctx.slot < 2) ctx.api.moveTo(ctx, { lane: ctx.lane, slot: ctx.slot, pid: ctx.pid }, ctx.lane, ctx.slot + 1); } },

  // Buffalo Bill — "Snipe 1 (auto) / When you play an ally, I deal 1 to the enemy barrier there."
  C00360_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.played !== ctx.self && e.lane != null) ctx.api.dealTo(ctx, { barrier: true, pid: 1 - ctx.pid, lane: e.lane }, 1); } },

  // Sorcerer's Apprentice — "When you play a spell, summon a Broomstick [1/1] on a random space."
  C00197_MB: { onPlay(ctx) { if (ctx.ev.isSpell && ctx.ev.pid === ctx.pid) ctx.api.summonRandom(ctx, ctx.pid, { name: 'Broomstick', power: 1, health: 1 }, 1); } },

  // Moriarty — "Before combat, if ANY card moved this round I get +2⚔/+2♥."
  C00055_MB: { beforeCombat(ctx) { if (ctx.g.movedThisRound) ctx.api.buff(ctx, ctx.self, 2, 2); } },

  // Kanga — "Before combat, give allies that moved this round +1⚔/+1♥."
  C00101_MB: { beforeCombat(ctx) { for (const c of ctx.api.allyCells(ctx)) if (c.m.movedRound === ctx.g.round) ctx.api.buff(ctx, c.m, 1, 1); } },

  // The Green Knight — "After combat, I heal all damage from myself."
  C00136_MB: { afterCombat(ctx) { ctx.self.health = ctx.self.maxHealth; } },

  // Red Knight — "Trample (auto) / The character across from me has Trample."
  C00165_MB: { beforeCombat(ctx) { const e = ctx.api.across(ctx); if (e) ctx.api.giveKeyword(ctx, e, 'Trample'); } },

  // Gargoyle — "When another character enters play here, deal 1 damage to it."
  C00207_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.played && e.played !== ctx.self && e.lane === ctx.lane) ctx.api.dealTo(ctx, { m: e.played }, 1); } },

  // Toto — "After an enemy is played here, I move to another location and get +1⚔."
  C00066_MB: {
    onPlay(ctx) {
      const e = ctx.ev;
      if (e.isSpell || e.pid === ctx.pid || e.lane !== ctx.lane) return;
      const dest = ctx.api.pick(ctx, ctx.api.ownSpaces(ctx, ctx.pid).filter(([l]) => l !== ctx.lane));
      if (dest) ctx.api.moveTo(ctx, { lane: ctx.lane, slot: ctx.slot, pid: ctx.pid }, dest[0], dest[1]);
      ctx.api.buff(ctx, ctx.self, 1, 0);
    },
  },

  // Butch Cassidy — "When you play an ally here, return me to your hand."
  C00351_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.pid === ctx.pid && e.lane === ctx.lane && e.played !== ctx.self) ctx.api.returnToHand(ctx, { lane: ctx.lane, slot: ctx.slot, pid: ctx.pid, m: ctx.self }); } },

  // Tom Sawyer — "When your barrier here is dealt damage, you get +1 mana next round."
  C00343_MB: { onBarrierHit(ctx) { if (ctx.ev.ownerPid === ctx.pid && ctx.ev.lane === ctx.lane) ctx.api.addManaNext(ctx, ctx.pid); } },

  // Phuong Hoang — "Rebirth (auto) / When an ally or barrier is healed, I get +1⚔/+1♥."
  C00135_MB: { onHeal(ctx) { ctx.api.buff(ctx, ctx.self, 1, 1); } },

  // Three Musketeers — "First Strike (auto) / On Reveal: Summon a Musketeer [2/1] with First Strike on another space here."
  C00072_MB: {
    onReveal(ctx) {
      const empties = ctx.api.laneSpaces(ctx, ctx.lane).filter((s) => s !== ctx.slot && ctx.g.board[ctx.lane][ctx.pid][s] === null);
      const s = ctx.api.pick(ctx, empties);
      if (s != null) ctx.api.summonAt(ctx, ctx.pid, { name: 'Musketeer', power: 2, health: 1, keywords: ['First Strike'] }, ctx.lane, s);
    },
  },
};

module.exports = { ABILITIES };
