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
  C00264_MB: { onReveal(ctx) { ctx.api.chooseMode(ctx, [(c) => c.api.buff(c, c.self, 3, 0), (c) => c.api.buff(c, c.self, 0, 3)]); } }, // Frog Prince: +3⚔ vs +3♥ chosen by lookahead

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
  C00023_MB: { onReveal(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx).filter((c) => c.m !== ctx.self), (c, t) => c.api.buff(c, t.m, 3, 3), { throughCombat: true }); } },

  // Baba Yaga — "On Reveal: Deal 1 damage to ANY other character and give it +3⚔."
  C00138_MB: { onReveal(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.anyOtherCells(ctx), (c, t) => { c.api.deal(c, t.m, 1); t.m.power += 3; }, { throughCombat: true }); } },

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
  // Bullseye (deal 3) — enemy minions only (Marcello: only Obliterate & Lightning Strike may hit a barrier).
  C00013_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.enemyCells(ctx), (c, t) => c.api.dealTo(c, t, 3)); } },
  // Axe Throw — "Deal 4 damage to ANY character."
  // Axe Throw (deal 4) — enemy minions only.
  C00015_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.enemyCells(ctx), (c, t) => c.api.dealTo(c, t, 4)); } },
  // Lightning Strike — "Deal 3 damage to ANY character or barrier."
  // Lightning Strike (deal 3) — enemy minions OR an enemy barrier (one of only two spells allowed on barriers);
  // the lookahead chooses minion vs barrier (it finishes a low barrier for a destruction, else kills a minion).
  C00060_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.enemyCells(ctx).concat(ctx.api.allBarriers(ctx).filter((b) => b.pid !== ctx.pid)), (c, t) => c.api.dealTo(c, t, 3)); } },
  // Obliterate — "Deal 9 damage to ANY character or barrier."
  // Obliterate (10 mana, 9 dmg) — ~always aimed at an enemy BARRIER: finish it (≤9 → a destruction/win) or
  // concentrate on the LOWEST one to set up next turn. 10 mana to kill a single minion is poor value (Marcello).
  // Prefer unshielded barriers (a shield just eats the whole hit); among them, the lowest HP.
  C00190_SB: { cast(ctx) {
    const opp = ctx.g.players[1 - ctx.pid];
    const bars = [0, 1, 2].map((l) => ({ lane: l, hp: opp.barriers[l], shield: !!(opp.barrierShield && opp.barrierShield[l]) }));
    const open = bars.filter((b) => !b.shield);
    const pick = (open.length ? open : bars).sort((a, b) => a.hp - b.hp)[0];
    ctx.api.dealTo(ctx, { barrier: true, pid: 1 - ctx.pid, lane: pick.lane }, 9);
  } },
  // Burning Oil — "Deal 1 damage to ALL characters."
  C00145_SB: { cast(ctx) { for (const c of ctx.api.allCells(ctx)) ctx.api.dealTo(ctx, c, 1); } },
  // Rain of Arrows — "Deal 2 damage to all enemies."
  C00096_SB: { cast(ctx) { for (const c of ctx.api.enemyCells(ctx)) ctx.api.dealTo(ctx, c, 2); } },
  // Dark Omen — "Destroy ANY character."
  C00028_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allCells(ctx), (c, t) => c.api.destroyAt(c, t)); } },
  // Forbidden Knowledge — "Destroy ALL characters."
  C00234_SB: { cast(ctx) { ctx.api.destroyAll(ctx); } },
  // Honey Pot — "Give ANY character +4⚔/+4♥."
  // Buff/heal/shield always target YOUR side (Marcello) — random could buff/heal/shield the ENEMY.
  C00085_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => c.api.buff(c, t.m, 4, 4), { throughCombat: true }); } },
  // Run Over — "Give ANY character +1⚔/+1♥ and Trample."
  C00228_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => { c.api.buff(c, t.m, 1, 1); c.api.giveKeyword(c, t.m, 'Trample'); }, { throughCombat: true }); } },
  // Defense Matrix — "Give ANY character Shield."
  C00062_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => c.api.giveKeyword(c, t.m, 'Shield'), { throughCombat: true }); } },
  // Poison Apple — "Give ANY character Deathtouch."
  // Poison Apple (spell) — "Give ANY character Deathtouch." (prefer a taught synergy target like Grendel, else an ally)
  C00236_SB: { cast(ctx) { const syn = ctx.api.pickSynergyTarget(ctx, 'C00236_SB'); if (syn) { ctx.api.giveKeyword(ctx, syn.m, 'Deathtouch'); return; } ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => c.api.giveKeyword(c, t.m, 'Deathtouch'), { throughCombat: true }); } },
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
  C00232_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx).concat(ctx.api.allBarriers(ctx).filter((b) => b.pid === ctx.pid)), (c, t) => c.api.heal(c, t, 6), { throughCombat: true }); } },

  // Searing Light (spell) — "Deal 4 to an enemy. Heal 4 from your barrier there."
  C00026_SB: {
    cast(ctx) {
      ctx.api.chooseAndApply(ctx, ctx.api.enemyCells(ctx), (c, t) => { c.api.dealTo(c, t, 4); c.api.heal(c, { barrier: true, pid: c.pid, lane: t.lane }, 4); });
    },
  },

  // Tin Woodman — "On Reveal: Heal 8 damage from ANY other character or barrier here."
  C00094_MB: {
    onReveal(ctx) {
      const opts = ctx.api.laneAllies(ctx).concat([{ barrier: true, pid: ctx.pid, lane: ctx.lane }]); // heal YOUR side
      ctx.api.chooseAndApply(ctx, opts, (c, t) => c.api.heal(c, t, 8), { throughCombat: true });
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
  C00205_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allCells(ctx), (c, t) => c.api.returnToHand(c, t), { throughCombat: true }); } },

  // White Queen — "On Reveal: Return ANY character to its owner's hand."
  C00107_MB: { onReveal(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allCells(ctx), (c, t) => c.api.returnToHand(c, t), { throughCombat: true }); } },

  // Glass Slipper (spell) — "Return an ally and the enemy across from it to their owners' hands."
  C00185_SB: {
    cast(ctx) {
      ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => {
        const foe = c.api.acrossOf(c, t.lane, t.slot, c.pid);
        c.api.returnToHand(c, t);
        if (foe) c.api.returnToHand(c, { lane: t.lane, slot: t.slot, pid: 1 - c.pid, m: foe });
      }, { throughCombat: true });
    },
  },

  // Soul Surge (spell) — "Destroy an ally and the enemy across from it."
  C00044_SB: {
    cast(ctx) {
      ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => {
        const foe = c.api.acrossOf(c, t.lane, t.slot, c.pid);
        c.api.destroyAt(c, t);
        if (foe) c.api.destroyAt(c, { lane: t.lane, slot: t.slot, pid: 1 - c.pid, m: foe });
      });
    },
  },

  // Wicked Stepmother — "Deathtouch (auto) / On Reveal: Give your Evil characters Deathtouch."
  C00175_MC: { onReveal(ctx) { for (const m of ctx.api.allies(ctx)) if (m.alignment === 'Evil') ctx.api.giveKeyword(ctx, m, 'Deathtouch'); } },

  // Sheriff of Nottingham — "On Reveal: Stun the enemy across from me."
  C00083_MB: { onReveal(ctx) { ctx.api.stun(ctx, ctx.api.across(ctx)); } },

  // Freeze! (spell) — "Stun ANY character."
  C00124_SB: { cast(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allCells(ctx), (c, t) => c.api.stun(c, t.m), { throughCombat: true }); } },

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
  // Gargoyle — "When another character enters play here, deal 1 damage to it." (src=self → lethal with Poison Apple → locks the lane)
  C00207_MB: { onPlay(ctx) { const e = ctx.ev; if (!e.isSpell && e.played && e.played !== ctx.self && e.lane === ctx.lane) ctx.api.dealTo(ctx, { m: e.played }, 1, ctx.self); } },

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

  // ── Batch 7: add-to-hand / return / barrier-shield / big On Reveals ──

  // Magic Lamp — "When I take damage, add a random spell to your hand."
  C00216_MB: { onSurvive(ctx) { ctx.api.addRandomCard(ctx, ctx.pid, 'Spell'); } },

  // Yuki-Onna — "On Reveal: Add a Freeze! to your hand."
  C00179_MB: { onReveal(ctx) { ctx.api.addToHand(ctx, ctx.pid, 'C00124_SB'); } },

  // Cinderella — "On Reveal: Add a Glass Slipper to your hand. / +1/+1 for each character returned to a hand."
  C00116_MC: {
    onReveal(ctx) { ctx.api.addToHand(ctx, ctx.pid, 'C00185_SB'); },
    onReturn(ctx) { ctx.api.buff(ctx, ctx.self, 1, 1); },
  },

  // Wicked Witch of the West — "When I survive damage, add a Flying Monkey to hand and move one space left."
  C00100_MB: {
    onSurvive(ctx) {
      ctx.api.addToHand(ctx, ctx.pid, 'C00033_MB');
      if (ctx.slot > 0) ctx.api.moveTo(ctx, { lane: ctx.lane, slot: ctx.slot, pid: ctx.pid }, ctx.lane, ctx.slot - 1);
    },
  },

  // Shahrazad — "When a card enters your hand, heal 1 damage from your barrier here."
  C00127_MB: { onCardToHand(ctx) { if (ctx.ev.pid === ctx.pid) ctx.api.heal(ctx, { barrier: true, pid: ctx.pid, lane: ctx.lane }, 1); } },

  // Little Miss Muffet — "When an ally is returned to your hand, summon an Itsy Bitsy Spider [1/1] on its space."
  C00342_MB: { onReturn(ctx) { if (ctx.ev.pid === ctx.pid) ctx.api.summonAt(ctx, ctx.pid, { name: 'Itsy Bitsy Spider', power: 1, health: 1 }, ctx.ev.lane, ctx.ev.slot); } },

  // Barry — "When ANY other character survives damage here, return it to its owner's hand."
  C00344_MB: {
    onSurviveAny(ctx) {
      const m = ctx.ev.minion; if (!m || m === ctx.self) return;
      const p = ctx.api.posOf(ctx, m); if (p && p.lane === ctx.lane) ctx.api.returnToHand(ctx, { ...p, m });
    },
  },

  // Humpty — "On Death: Add a random card to your hand."
  C00093_MB: { onDeath(ctx) { ctx.api.addRandomCard(ctx, ctx.pid); } },

  // Queen Guinevere — "On Reveal: Give all your barriers Shield."
  C00156_MB: { onReveal(ctx) { ctx.api.shieldBarriers(ctx, ctx.pid); } },

  // King Arthur — "Shield (auto) / On Reveal: Give your Good characters Shield."
  C00012_MC: { onReveal(ctx) { for (const a of ctx.api.allies(ctx)) if (a.alignment === 'Good') ctx.api.giveKeyword(ctx, a, 'Shield'); } },

  // Three Not So Little Pigs — "Trample (auto) / On Reveal: Summon a Not So Little Pig [3/3] with Trample at each other location."
  C00046_MC: {
    onReveal(ctx) {
      for (let l = 0; l < 3; l++) {
        if (l === ctx.lane) continue;
        const empties = []; for (let s = 0; s < 3; s++) if (ctx.g.board[l][ctx.pid][s] === null) empties.push(s);
        const s = ctx.api.pick(ctx, empties);
        if (s != null) ctx.api.summonAt(ctx, ctx.pid, { name: 'Not So Little Pig', power: 3, health: 3, keywords: ['Trample'] }, l, s);
      }
    },
  },

  // Robin Hood — "Snipe 3 (auto) / On Reveal: Deal 2 damage to all enemies."
  C00065_MC: { onReveal(ctx) { for (const c of ctx.api.enemyCells(ctx)) ctx.api.dealTo(ctx, c, 2); } },

  // Ellen Trechend — "Trample (auto) / On Reveal: I get +3⚔/+3♥ for each enemy card here."
  C00341_MB: { onReveal(ctx) { const n = ctx.api.laneEnemies(ctx).length; if (n) ctx.api.buff(ctx, ctx.self, 3 * n, 3 * n); } },

  // Jabberwock — "On Reveal: Enemies played this round move here."
  C00104_MB: {
    onReveal(ctx) {
      for (const c of ctx.api.enemyCells(ctx)) {
        if (c.m.playedRound !== ctx.g.round) continue;
        const empties = []; for (let s = 0; s < 3; s++) if (ctx.g.board[ctx.lane][c.pid][s] === null) empties.push(s);
        const s = ctx.api.pick(ctx, empties);
        if (s != null) ctx.api.moveTo(ctx, c, ctx.lane, s);
      }
    },
  },

  // Sherlock — "On Reveal: If an enemy was played here this round, draw 2 cards." (2nd ongoing clause deferred)
  C00311_MB: { onReveal(ctx) { if (ctx.api.enemyPlayedInLaneThisRound(ctx)) { ctx.api.draw(ctx, ctx.pid); ctx.api.draw(ctx, ctx.pid); } } },

  // Balor — "When an enemy moves, deal damage to it equal to my ⚔."
  C00240_MB: { onMoved(ctx) { const m = ctx.ev.mover; if (!m) return; const p = ctx.api.posOf(ctx, m); if (p && p.pid !== ctx.pid) ctx.api.dealTo(ctx, { m }, ctx.self.power); } },

  // ── Batch 8: discard / graveyard ──

  // Quasimodo — "On Reveal: Discard your lowest-cost card. Draw a card."
  C00119_MB: { onReveal(ctx) { const c = ctx.api.handLowest(ctx, ctx.pid); if (c) ctx.api.discard(ctx, ctx.pid, c); ctx.api.draw(ctx, ctx.pid); } },

  // Asanbosam — "On Reveal: Discard a random even-cost card."
  C00122_MB: { onReveal(ctx) { const c = ctx.api.handRandom(ctx, ctx.pid, (x) => x.mana % 2 === 0); if (c) ctx.api.discard(ctx, ctx.pid, c); } },

  // Captain Ahab — "On Reveal: Discard your highest-cost card to deal its cost as damage to an enemy."
  C00261_MB: {
    onReveal(ctx) {
      const c = ctx.api.handHighest(ctx, ctx.pid);
      if (!c) return;
      const cost = c.mana; ctx.api.discard(ctx, ctx.pid, c);
      ctx.api.chooseAndApply(ctx, ctx.api.enemyCells(ctx), (cc, t) => cc.api.dealTo(cc, t, cost));
    },
  },

  // Genie — "On Reveal: Discard your hand. Add 3 random spells to your hand."
  C00120_MB: {
    onReveal(ctx) {
      for (const c of ctx.g.players[ctx.pid].hand.slice()) ctx.api.discard(ctx, ctx.pid, c);
      for (let i = 0; i < 3; i++) ctx.api.addRandomCard(ctx, ctx.pid, 'Spell');
    },
  },

  // Morgan le Fay — "On Reveal: Discard your right-most card. Add a random spell (cost −2)."
  C00056_MB: {
    onReveal(ctx) {
      const c = ctx.api.handRightmost(ctx, ctx.pid); if (c) ctx.api.discard(ctx, ctx.pid, c);
      ctx.api.addRandomCard(ctx, ctx.pid, 'Spell');
      const h = ctx.g.players[ctx.pid].hand, last = h[h.length - 1];
      if (last) last.mana = Math.max(1, last.mana - 2);
    },
  },

  // Aladdin — "When I'm discarded, summon me on a random space."
  C00064_MB: { whenDiscarded(ctx) { ctx.api.summonRandom(ctx, ctx.pid, { code: 'C00064_MB', name: 'Aladdin', power: 3, health: 3 }, 1); } },

  // Esmeralda — "When I'm discarded, give a random ally Shield."
  C00133_MB: { whenDiscarded(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => c.api.giveKeyword(c, t.m, 'Shield'), { throughCombat: true }); } },

  // It's Alive (spell) — "Summon a random character from your graveyard to a random space."
  C00027_SB: { cast(ctx) { ctx.api.summonFromGraveyard(ctx, ctx.pid); } },

  // Dr. Frank — "Rebirth (auto) / Before combat, summon a random character from your graveyard on a random space."
  C00313_MC: { beforeCombat(ctx) { ctx.api.summonFromGraveyard(ctx, ctx.pid); } },

  // ── Batch 9: transform (cost-auras Sandman/Bass Reeves/Geppetto are handled in effectiveCost) ──

  // Doppelganger — "When you discard a character, I transform into a copy of that character."
  C00209_MB: { onDiscard(ctx) { const c = ctx.ev.card; if (c && c.type === 'Minion' && c.power != null) ctx.api.transform(ctx, ctx.self, c); } },

  // Ugly Duckling — "When you discard a card, I transform into Beautiful Swan [4/4]."
  C00030_MB: { onDiscard(ctx) { if (ctx.ev.pid === ctx.pid) ctx.api.transform(ctx, ctx.self, { name: 'Beautiful Swan', power: 4, health: 4 }); } },

  // Blue Knight — "Before combat, if you are losing here, I get +2⚔/+2♥."
  C00347_MB: { beforeCombat(ctx) { if (ctx.api.losingHere(ctx)) ctx.api.buff(ctx, ctx.self, 2, 2); } },

  // ── Batch 10: attacker-on-barrier / meta-repeat / graveyard-enter / silence / enemy-deck ──
  // (Mulan C00115 / Queen of Hearts C00176 / Merlin C00075 meta-repeat are handled in engine fire()/castSpell — no registry entry.)

  // Ali Baba — "When I damage an opponent's barrier, draw a card."
  C00143_MB: { onBarrierHit(ctx) { if (ctx.ev.attacker === ctx.self && ctx.ev.ownerPid !== ctx.pid) ctx.api.draw(ctx, ctx.pid); } },

  // Baby Bear — "When an enemy damages your barrier here, deal 1 damage to that enemy." (On Death clause deferred)
  // Baby Bear — "When an enemy damages your barrier here, deal 1 to that enemy. On Death: Add Papa Bear [4/4] to your hand."
  C00147_MB: {
    onBarrierHit(ctx) { if (ctx.ev.ownerPid === ctx.pid && ctx.ev.lane === ctx.lane && ctx.ev.attacker) ctx.api.deal(ctx, ctx.ev.attacker, 1); },
    onDeath(ctx) { ctx.api.addCustomCard(ctx, ctx.pid, { code: 'PAPABEAR', name: 'Papa Bear', mana: 5, type: 'Minion', power: 4, health: 4 }); },
  },
  // Papa Bear (token, cost 5, 4/4) — "...deal 3 to that enemy. On Death: Add Mama Bear [6/6] to your hand."
  PAPABEAR: {
    onBarrierHit(ctx) { if (ctx.ev.ownerPid === ctx.pid && ctx.ev.lane === ctx.lane && ctx.ev.attacker) ctx.api.deal(ctx, ctx.ev.attacker, 3); },
    onDeath(ctx) { ctx.api.addCustomCard(ctx, ctx.pid, { code: 'MAMABEAR', name: 'Mama Bear', mana: 7, type: 'Minion', power: 6, health: 6 }); },
  },
  // Mama Bear (token, cost 7, 6/6) — "When an enemy damages your barrier here, destroy that enemy."
  MAMABEAR: {
    onBarrierHit(ctx) { if (ctx.ev.ownerPid === ctx.pid && ctx.ev.lane === ctx.lane && ctx.ev.attacker) { const p = ctx.api.posOf(ctx, ctx.ev.attacker); if (p) ctx.api.destroyAt(ctx, { ...p, m: ctx.ev.attacker }); } },
  },

  // Franken Bride — "Rebirth (auto) / When I enter play from the graveyard, heal 4 damage from your barrier here."
  C00181_MB: { fromGraveyard(ctx) { ctx.api.heal(ctx, { barrier: true, pid: ctx.pid, lane: ctx.lane }, 4); } },

  // Frank's Monster — "Rebirth (auto) / When I enter play from the graveyard, double my ⚔."
  C00024_MB: { fromGraveyard(ctx) { ctx.self.power *= 2; } },

  // Prince Charming — "On Reveal: Remove abilities from ANY other character."
  C00158_MB: { onReveal(ctx) { ctx.api.chooseAndApply(ctx, ctx.api.anyOtherCells(ctx), (c, t) => c.api.silence(c, t.m), { throughCombat: true }); } },

  // Pied Piper — "On Reveal: Summon a random character from the opponent's deck here, on your side."
  C00281_MB: { onReveal(ctx) { ctx.api.summonFromEnemyDeck(ctx); } },

  // ── Batch 11: more spells + move-copy + heal ──

  // Underworld Flare (spell) — "Deal 6 to an enemy. When discarded, deal 6 to a random enemy."
  C00043_SB: {
    cast(ctx) { const e = ctx.api.pick(ctx, ctx.api.enemyCells(ctx)); if (e) ctx.api.dealTo(ctx, e, 6); },
    whenDiscarded(ctx) { const e = ctx.api.pick(ctx, ctx.api.enemyCells(ctx)); if (e) ctx.api.dealTo(ctx, e, 6); },
  },

  // Card Soldier — "After I move, summon a copy of me on my previous space."
  C00054_MB: { onMove(ctx) { const f = ctx.ev.from; if (f && ctx.g.board[f.lane][ctx.pid][f.slot] === null) ctx.api.summonAt(ctx, ctx.pid, { name: 'Card Soldier', power: ctx.self.power, health: ctx.self.health }, f.lane, f.slot); } },

  // Jekyll — "On Reveal: Heal 3 from ANY other character or barrier here." (transform clause deferred)
  // Jekyll — "On Reveal: Heal 3 from ANY other char/barrier here. If I'm in hand after combat, I transform into Hyde [5/3]."
  C00070_MB: {
    onReveal(ctx) {
      const opts = ctx.api.laneAllies(ctx).concat([{ barrier: true, pid: ctx.pid, lane: ctx.lane }]); // heal YOUR side
      ctx.api.chooseAndApply(ctx, opts, (c, t) => c.api.heal(c, t, 3), { throughCombat: true });
    },
    transformInHandAfterCombat: () => ({ code: 'HYDE', name: 'Hyde', mana: 4, type: 'Minion', power: 5, health: 3, keywords: ['Trample'] }),
  },
  // Hyde (token) — "Trample. If I'm in your hand after combat, I transform into Jekyll [3/5]." (Trample via card keywords)
  HYDE: {
    transformInHandAfterCombat: () => ({ code: 'C00070_MB', name: 'Jekyll', mana: 4, type: 'Minion', power: 3, health: 5, keywords: ['On Reveal'] }),
  },

  // Heroic Charge (spell) — "Allies have +2⚔ and Trample this round." (approx: applied now, not auto-removed)
  C00108_SB: { cast(ctx) { for (const a of ctx.api.allies(ctx)) { a.power += 2; a.kw.add('Trample'); } } },

  // Trash for Treasure (spell) — "Destroy an ally to draw 2 cards."
  C00169_SB: { cast(ctx) { if (!ctx.api.allyCells(ctx).length) return; ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => { c.api.destroyAt(c, t); c.api.draw(c, c.pid); c.api.draw(c, c.pid); }); } },

  // Animate Object (spell) — "Choose a space. Summon a Broomstick there."
  C00215_SB: { cast(ctx) { ctx.api.summonRandom(ctx, ctx.pid, { name: 'Broomstick', power: 1, health: 1 }, 1); } },

  // Dragon's Breath (spell) — "Deal 1 to an ally. It deals damage equal to its ⚔ to the enemy across."
  // Dragon's Breath — "Deal 1 to an ally; it deals damage = its ⚔ to the enemy across." Pick a HIGH-attack ally with
  // health>1 (survives the self-damage) that has an enemy across (strongest snipe = best off-prio push, Marcello).
  C00309_SB: {
    cast(ctx) {
      let best = null, bestScore = -1;
      for (const c of ctx.api.allyCells(ctx)) {
        if (c.m.health <= 1) continue;                               // would die to the 1 self-damage
        const foe = ctx.api.acrossOf(ctx, c.lane, c.slot, c.pid);
        if (!foe) continue;                                          // no target in front → no value
        const score = c.m.power + (c.m.power >= foe.health ? 100 : 0); // prefer a kill, then raw attack
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) { const a = ctx.api.pick(ctx, ctx.api.allyCells(ctx).filter((c) => c.m.health > 1)); if (!a) return; ctx.api.dealTo(ctx, a, 1); return; } // fallback: no good snipe
      ctx.api.dealTo(ctx, best, 1);
      const foe = ctx.api.acrossOf(ctx, best.lane, best.slot, best.pid);
      if (foe) ctx.api.dealTo(ctx, { m: foe }, best.m.power, best.m); // src=best → respects its Deathtouch too
    },
  },

  // Blow the House Down (spell) — "Choose an ally. It deals damage equal to its ⚔ to ALL enemies there."
  C00162_SB: {
    cast(ctx) {
      ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => { for (const e of c.api.enemyCells(c)) if (e.lane === t.lane) c.api.dealTo(c, e, t.m.power); }, { throughCombat: true });
    },
  },

  // Eeyore's Tail (spell) — "Deal 1 to a character. If this doesn't kill it, return this to your hand."
  C00225_SB: {
    cast(ctx) {
      const best = ctx.api.chooseAndApply(ctx, ctx.api.allCells(ctx), (c, t) => c.api.dealTo(c, t, 1));
      if (!best) return;
      const mm = ctx.g.board[best.lane][best.pid][best.slot];
      if (mm && mm.health > 0) ctx.api.addToHand(ctx, ctx.pid, 'C00225_SB'); // survived → reusable chip
    },
  },

  // ── Batch 12: card tail (Count Orlok C00262 / Morgiana C00144 = engine suppression, no entry) ──

  // Dorothy — "I have +1⚔/+1♥ for each time an ally moved this game." (counted while in play)
  C00063_MC: { onMoved(ctx) { const m = ctx.ev.mover, p = ctx.api.posOf(ctx, m); if (p && p.pid === ctx.pid && m !== ctx.self) ctx.api.buff(ctx, ctx.self, 1, 1); } },

  // Don Quixote — "Defender (auto) / Enemies here have Defender."
  C00142_MB: { beforeCombat(ctx) { for (const c of ctx.api.laneEnemies(ctx)) c.m.kw.add('Defender'); } },

  // Davy Crockett — "Defender (auto) / On Death: the top character of your deck gets +2⚔/+2♥."
  C00361_MB: { onDeath(ctx) { const d = ctx.g.players[ctx.pid].deck; for (let i = d.length - 1; i >= 0; i--) if (d[i].type === 'Minion' && d[i].power != null) { d[i] = { ...d[i], power: d[i].power + 2, health: d[i].health + 2 }; break; } } },

  // Grendel — "When I attack, deal 1 damage to ALL other characters and barriers here."
  C00139_MB: {
    onAttack(ctx) {
      for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) { const o = ctx.g.board[ctx.lane][p][s]; if (o && o !== ctx.self) ctx.api.dealTo(ctx, { m: o, lane: ctx.lane }, 1, ctx.self); } // src=self → lethal with Poison Apple (Deathtouch)
      ctx.api.dealTo(ctx, { barrier: true, pid: 0, lane: ctx.lane }, 1);
      ctx.api.dealTo(ctx, { barrier: true, pid: 1, lane: ctx.lane }, 1);
    },
  },

  // Mothman — "On Reveal: Ruin this location." (clears the lane's location effect)
  C00263_MB: { onReveal(ctx) { ctx.g.locations[ctx.lane] = null; } },

  // Merlin's Prophecy (spell) — "Repeat the next spell you play this round." (engine honors _repeatNext)
  C00306_SB: { cast(ctx) { ctx.g.players[ctx.pid]._repeatNext = true; } },

  // King Shahryar — "At the start of the round, draw a card. Discard it before combat."
  C00121_MB: {
    onRoundStart(ctx) { const b = ctx.g.players[ctx.pid].hand.length; ctx.api.draw(ctx, ctx.pid); const h = ctx.g.players[ctx.pid].hand; ctx.self._card = h.length > b ? h[h.length - 1] : null; },
    beforeCombat(ctx) { if (ctx.self._card) ctx.api.discard(ctx, ctx.pid, ctx.self._card); ctx.self._card = null; },
  },

  // Impundulu — "When I attack, add a Lightning Strike to your hand."
  // Impundulu — "When I attack, add a Lightning Strike to your hand. Discard it before combat next round (if unused)."
  C00230_MB: {
    onAttack(ctx) { ctx.api.addToHand(ctx, ctx.pid, 'C00060_SB'); const h = ctx.g.players[ctx.pid].hand; h[h.length - 1]._impunduluTemp = true; },
    beforeCombat(ctx) { const h = ctx.g.players[ctx.pid].hand; for (let i = h.length - 1; i >= 0; i--) if (h[i]._impunduluTemp) ctx.api.discard(ctx, ctx.pid, h[i]); },
  },

  // Spellbook (spell) — "For the rest of the game, add a random spell to your hand at the start of each round." (engine honors _spellbook)
  C00167_SB: { cast(ctx) { ctx.g.players[ctx.pid]._spellbook = true; } },

  // ── Batch 13: generated-token cards (costs supplied by Marcello 2026-12-17) ──

  // Mary — "On Reveal: Add a Little Lamb [1/1] to your hand. On Death: Your Little Lambs everywhere get +3/+3."
  C00208_MB: {
    onReveal(ctx) { ctx.api.addCustomCard(ctx, ctx.pid, { code: 'LITTLE_LAMB', name: 'Little Lamb', mana: 1, type: 'Minion', power: 1, health: 1 }); },
    onDeath(ctx) { for (const c of ctx.api.allyCells(ctx)) if (c.m.name === 'Little Lamb') ctx.api.buff(ctx, c.m, 3, 3); },
  },

  // Necromancer — "On Reveal: Discard a random card to add 2 Zombies [2/2] to your hand. If you discarded an Evil card, summon those Zombies instead."
  C00239_MB: {
    onReveal(ctx) {
      const c = ctx.api.handRandom(ctx, ctx.pid);
      const evil = c && c.alignment === 'Evil';
      if (c) ctx.api.discard(ctx, ctx.pid, c);
      const zombie = { code: 'ZOMBIE', name: 'Zombie', mana: 1, type: 'Minion', power: 2, health: 2 };
      if (evil) ctx.api.summonRandom(ctx, ctx.pid, zombie, 2);
      else { ctx.api.addCustomCard(ctx, ctx.pid, zombie); ctx.api.addCustomCard(ctx, ctx.pid, zombie); }
    },
  },

  // Li'l Billy Goat Gruff — "Can't be damaged by enemies with Defender (engine). On Reveal: Add Billy Goat Gruff [6/2] to hand."
  C00170_MB: { onReveal(ctx) { ctx.api.addCustomCard(ctx, ctx.pid, { code: 'BILLY', name: 'Billy Goat Gruff', mana: 5, type: 'Minion', power: 6, health: 2 }); } },
  // Billy Goat Gruff (token, cost 5) — "On Reveal: Add Big Billy Goat Gruff [8/3, cost 7] to hand."
  BILLY: { onReveal(ctx) { ctx.api.addCustomCard(ctx, ctx.pid, { code: 'BIGBILLY', name: 'Big Billy Goat Gruff', mana: 7, type: 'Minion', power: 8, health: 3 }); } },
  // Big Billy Goat Gruff (token, cost 7) — "Can't be damaged by enemies with Defender (engine). On Reveal: Destroy all enemies with Defender."
  BIGBILLY: { onReveal(ctx) { for (const c of ctx.api.enemyCells(ctx)) if (c.m.kw.has('Defender')) ctx.api.destroyAt(ctx, c); } },

  // Old MacDonald — "The first time ANY player discards each round, shuffle three Pumpkins into your opponent's deck."
  C00357_MB: {
    onDiscard(ctx) {
      if (ctx.self._round === ctx.g.round) return; // once per round
      ctx.self._round = ctx.g.round;
      const d = ctx.g.players[1 - ctx.pid].deck;
      for (let i = 0; i < 3; i++) { const at = Math.floor(ctx.g.rng() * (d.length + 1)); d.splice(at, 0, { code: 'PUMPKIN', name: 'Pumpkin', mana: 0, type: 'Spell' }); }
    },
  },

  // ── Batch 14: redirect / bounce-and-grow (effects handled in engine; entries document them) ──

  // Puck — engine (api.heal) redirects enemy heals into damage while a living Puck is on the opposing side. No handler needed.
  // Boitata — engine (damageBarrier viaAbility) redirects spell/ability barrier damage to the opponent's barrier here. No handler needed.

  // Dracula — "When you discard, return me from your graveyard to hand. On Reveal: Summon Brides of Dracula [2/2] on a random space here."
  C00118_MC: {
    returnFromGraveyardOnDiscard: true,
    onReveal(ctx) { ctx.api.summonAtRandomInLane(ctx, ctx.pid, { code: 'BRIDES', name: 'Brides of Dracula', power: 2, health: 2 }, ctx.lane); },
  },
  // Brides of Dracula (token) — "When YOU discard, deal 1 to the enemy barrier here and I gain +1 health."
  BRIDES: {
    onDiscard(ctx) { if (ctx.ev.pid !== ctx.pid) return; const p = ctx.api.posOf(ctx, ctx.self); if (!p) return; ctx.api.dealTo(ctx, { barrier: true, pid: 1 - ctx.pid, lane: p.lane }, 1); ctx.self.health += 1; ctx.self.maxHealth += 1; },
  },

  // Tigger — "After combat, I return to your hand and double my ⚔."
  C00200_MB: { afterCombat(ctx) { const p = ctx.api.posOf(ctx, ctx.self); if (p) ctx.api.returnToHandAs(ctx, { ...p, m: ctx.self }, ctx.self.power * 2, ctx.self.maxHealth); } },

  // ── Batch 16: generated spells from Legendary Powers (2026-12-17) ──
  // Reflection (Mulan's Game Start, 1 spell) — "For the rest of the round, repeat your allies' On Reveal abilities." (engine honors _reflectRound)
  REFLECTION: { cast(ctx) { ctx.g.players[ctx.pid]._reflectRound = ctx.g.round; } },
  // Off With Your Head! (Queen of Hearts' Game Start, 3 spell) — "Destroy an ally to summon a base copy of it at each OTHER location."
  OFFWITHHEAD: {
    cast(ctx) {
      ctx.api.chooseAndApply(ctx, ctx.api.allyCells(ctx), (c, t) => {
        const base = c.api.baseStats(c, t.m.code) || { code: t.m.code, name: t.m.name, power: t.m.power, health: t.m.health };
        const lane = t.lane; c.api.destroyAt(c, t);
        for (let l = 0; l < 3; l++) if (l !== lane) c.api.summonAtRandomInLane(c, c.pid, base, l);
      });
    },
  },
  // Phantom's Mask (Phantom's Game Start, 1 spell) — "Move ANY character to a random space." (to a random empty space on its own side)
  PHANTOMMASK: {
    cast(ctx) {
      const t = ctx.api.pick(ctx, ctx.api.allCells(ctx)); if (!t) return;
      const p = ctx.api.posOf(ctx, t.m); if (!p) return;
      const em = []; for (let l = 0; l < 3; l++) for (let s = 0; s < 3; s++) if (ctx.g.board[l][p.pid][s] === null) em.push([l, s]);
      const d = ctx.api.pick(ctx, em); if (d) ctx.api.moveTo(ctx, { lane: p.lane, slot: p.slot, pid: p.pid }, d[0], d[1]);
    },
  },

  // ── Batch 15: Van Helsing toolkit (from originsmeta.com, 2026-12-17) ──

  // Van Helsing — 4-mana 3/4 Good legendary. "Before combat, add Van Helsing's Tools to your hand if not already there."
  // (Its "Start of game: add Tools" legendary power isn't modeled — no legendary-power subsystem — but beforeCombat refills it in play.)
  C00314_MC: {
    beforeCombat(ctx) {
      const h = ctx.g.players[ctx.pid].hand;
      if (!h.some((c) => c.code === 'TOOLS')) ctx.api.addCustomCard(ctx, ctx.pid, { code: 'TOOLS', name: "Van Helsing's Tools", mana: 0, type: 'Spell' });
    },
  },
  // Van Helsing's Tools (0 spell) — "Choose one: play Garlic OR Holy Water OR Silver Bullet OR Wooden Stake."
  // The tool AND its target are chosen by the agent's 1-ply-through-combat lookahead (engine._bestToolPlay),
  // not at random — the situational pick becomes search. Falls back to a random tool only if there's no target.
  TOOLS: { cast(ctx) { if (!ctx.api.bestToolPlay(ctx)) { const opts = ['GARLIC', 'HOLYWATER', 'SILVERBULLET', 'WOODENSTAKE']; ABILITIES[opts[Math.floor(ctx.rng() * opts.length)]].cast(ctx); } } },
  // Garlic (0 spell) — "Stun ANY character." (target an enemy)
  GARLIC: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx)); if (t) ctx.api.stun(ctx, t.m); } },
  // Holy Water (0 spell) — "Remove all abilities from ANY character." (= silence, target an enemy)
  HOLYWATER: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx)); if (t) ctx.api.silence(ctx, t.m); } },
  // Silver Bullet (0 spell) — "Deal 1 damage to ANY character or barrier." (enemy char or enemy barrier)
  SILVERBULLET: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx).concat(ctx.api.allBarriers(ctx).filter((b) => b.pid !== ctx.pid))); if (t) ctx.api.dealTo(ctx, t, 1); } },
  // Wooden Stake (0 spell) — "Destroy ANY damaged character." (a damaged enemy)
  WOODENSTAKE: { cast(ctx) { const t = ctx.api.pick(ctx, ctx.api.enemyCells(ctx).filter((c) => c.m.health < c.m.maxHealth)); if (t) ctx.api.destroyAt(ctx, t); } },

  // Magic Carpet — "Choose One: On Reveal: Move other allies one space left OR right."
  // Own side is a flat 9-cell row (lane0 s0..s2, lane1 s0..s2, lane2 s0..s2); one space can cross into the adjacent lane.
  // It's a simultaneous shift: a cell occupied by ANOTHER moving ally is NOT a blocker (it vacates too) — we move in
  // vacate-before-fill order so a contiguous block slides as a unit. Only Magic Carpet (stays put) and the row edges block.
  C00269_MB: {
    onReveal(ctx) {
      const dir = ctx.rng() < 0.5 ? -1 : 1; // Choose One
      const pid = ctx.pid, b = ctx.g.board;
      const idxs = [];
      for (let i = 0; i < 9; i++) { const mm = b[Math.floor(i / 3)][pid][i % 3]; if (mm && mm !== ctx.self) idxs.push(i); }
      idxs.sort((a, c) => (dir === 1 ? c - a : a - c)); // process toward the destination edge first → each moving ally has vacated before the next fills
      for (const i of idxs) {
        const ni = i + dir;
        if (ni < 0 || ni > 8) continue;                 // off the row → stays
        if (b[Math.floor(ni / 3)][pid][ni % 3] !== null) continue; // only a STILL-occupied cell (Magic Carpet, or an edge-stuck ally) blocks
        ctx.api.moveTo(ctx, { lane: Math.floor(i / 3), slot: i % 3, pid }, Math.floor(ni / 3), ni % 3);
      }
    },
  },

  // Koschei — "On Death or when discarded: I return to your hand and get +2⚔/+2♥ permanently."
  C00132_MB: {
    onDeath(ctx) { const p = ctx.api.posOf(ctx, ctx.self); if (p) ctx.api.returnToHandAs(ctx, { ...p, m: ctx.self }, ctx.self.power + 2, ctx.self.maxHealth + 2); },
    whenDiscarded(ctx) { const gy = ctx.g.players[ctx.pid].graveyard, i = gy.indexOf(ctx.ev.card); if (i < 0) return; const c = gy.splice(i, 1)[0]; c.power = (c.power || 0) + 2; c.health = (c.health || 0) + 2; ctx.api.toHand(ctx, ctx.pid, c); },
  },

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
