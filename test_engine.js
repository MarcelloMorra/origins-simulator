#!/usr/bin/env node
/* Phase 2 engine tests: combat keywords [K1]-[K6] + On Reveal/On Death triggers. */
const E = require('./engine');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; console.log('  ❌', msg); } }

// fresh empty game
function game() {
  const rng = E.makeRng(1);
  const pool = E.loadMinions();
  const g = E.newGame(E.randomDeck(pool, rng), E.randomDeck(pool, rng), rng);
  for (let l = 0; l < E.LANES; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < E.SLOTS; s++) g.board[l][p][s] = null;
  return g;
}
const m = (power, health, keywords = [], code = 'X', name = 'T') => E.mkMinion({ code, name, power, health, keywords });
const put = (g, pid, lane, slot, mm) => { g.board[lane][pid][slot] = mm; };
const at = (g, pid, lane, slot) => g.board[lane][pid][slot];

// A) base combat: 2/2 vs 3/3 → 2/2 dies, 3/3 → 3/1
(() => { const g = game(); put(g, 0, 0, 0, m(2, 2)); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === null, 'A: 2/2 muore');
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 1, 'A: 3/3 → 3/1'); })();

// B) First Strike: 3/2 FS vs 2/3 → foe dies before riposte, FS unit survives full
(() => { const g = game(); put(g, 0, 0, 0, m(3, 2, ['First Strike'])); put(g, 1, 0, 0, m(2, 3)); E.combatPhase(g);
  ok(at(g, 1, 0, 0) === null, 'B: First Strike uccide il nemico');
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 2, 'B: unità FS sopravvive intatta (no riposta)'); })();

// C) Deathtouch (+FS to isolate): 1/1 DT+FS vs 5/5 → foe dies, DT unit lives
(() => { const g = game(); put(g, 0, 0, 0, m(1, 1, ['Deathtouch', 'First Strike'])); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  ok(at(g, 1, 0, 0) === null, 'C: Deathtouch uccide 5/5 con 1 danno');
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 1, 'C: unità Deathtouch+FS sopravvive'); })();

// D) Trample: 5/5 Trample vs 2/2 → foe dies, overflow 3 → enemy barrier 20→17; attacker takes 2
(() => { const g = game(); put(g, 0, 0, 0, m(5, 5, ['Trample'])); put(g, 1, 0, 0, m(2, 2)); E.combatPhase(g);
  ok(g.players[1].barriers[0] === 17, `D: Trample overflow su barriera (att: ${g.players[1].barriers[0]}, atteso 17)`);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 3, 'D: attaccante 5/5 → 5/3'); })();

// E) Shield: 3/3 vs 2/2 Shield → shield absorbs a's hit (b intatta), b hits a → 3/1
(() => { const g = game(); put(g, 0, 0, 0, m(3, 3)); put(g, 1, 0, 0, m(2, 2, ['Shield'])); E.combatPhase(g);
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 2 && at(g, 1, 0, 0).shield === false, 'E: Shield assorbe 1 colpo poi consumato');
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 1, 'E: 3/3 → 3/1'); })();

// F) unblocked → barrier: lone 4-power minion, Double Attack → 2×4=8 to barrier (20→12)
(() => { const g = game(); put(g, 0, 0, 0, m(4, 4, ['Double Attack'])); E.combatPhase(g);
  ok(g.players[1].barriers[0] === 12, `F: Double Attack non bloccato → 8 danni barriera (att ${g.players[1].barriers[0]})`); })();

// I) Double Attack SURVIVES first exchange → 2nd swing; here foe dies → 2nd hits barrier.
//    3/5 DA vs 2/2: exchange → a takes 2 (→3/3, alive), b takes 3 (dead); a survives → 2nd swing 3 to barrier (20→17)
(() => { const g = game(); put(g, 0, 0, 0, m(3, 5, ['Double Attack'])); put(g, 1, 0, 0, m(2, 2)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 3, 'I: Double Attack sopravvive (3/5→3/3)');
  ok(g.players[1].barriers[0] === 17, `I: 2° colpo su barriera, foe morto (att ${g.players[1].barriers[0]}, atteso 17)`); })();

// J) Double Attack DIES in first exchange → NO 2nd swing. 3/2 DA vs 3/3: a dead, b dead; barrier intatta.
(() => { const g = game(); put(g, 0, 0, 0, m(3, 2, ['Double Attack'])); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === null, 'J: Double Attack muore al primo scontro');
  ok(g.players[1].barriers[0] === 20, `J: nessun 2° colpo (barriera ${g.players[1].barriers[0]}, atteso 20)`); })();

// G) On Reveal (Black Knight C00006_MB): deal 2 to enemy across (2/5 → 2/3)
(() => { const g = game(); put(g, 0, 0, 0, E.mkMinion({ code: 'C00006_MB', name: 'Black Knight', power: 2, health: 2, keywords: ['On Reveal'] }));
  put(g, 1, 0, 0, m(2, 5)); E.revealPhase(g);
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 3, 'G: Black Knight On Reveal → 2 danni di fronte (2/5→2/3)'); })();

// H) On Death (Three Blind Mice C00002_MB): dies → summons 2 Mice [1/1] for its owner
(() => { const g = game(); put(g, 0, 0, 0, E.mkMinion({ code: 'C00002_MB', name: 'Three Blind Mice', power: 1, health: 1, keywords: ['On Death'] }));
  put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  const mice = E.collectMinions(g, 0).filter((x) => x.name === 'Mouse');
  ok(mice.length === 2, `H: On Death evoca 2 Mouse (trovati ${mice.length})`); })();

// L) Snipe 2: ranged — hits the enemy barrier (20→18) each round, PLUS normal melee.
//    Sniper 1/5 (Snipe 2) vs 1/5 blocker: snipe 2 to barrier; melee trades 1 each (both survive).
(() => { const g = game();
  put(g, 0, 0, 0, E.mkMinion({ code: 'S', name: 'Sniper', power: 1, health: 5, keywords: [], ability: 'Snipe 2' }));
  put(g, 1, 0, 0, m(1, 5)); E.combatPhase(g);
  ok(g.players[1].barriers[0] === 18, `L: Snipe 2 → barriera nemica (att ${g.players[1].barriers[0]}, atteso 18)`);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 4, 'L: il sniper combatte anche in mischia (1/5→1/4)'); })();

console.log(`\n${pass} passati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
