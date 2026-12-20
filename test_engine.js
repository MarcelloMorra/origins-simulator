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
  g.locations = [null, null, null]; // clean board for deterministic tests; location tests set these explicitly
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

// ── Batch 1 ability tests ──
const card = (code, name, power, health, ab = '') => E.mkMinion({ code, name, power, health, keywords: [], ability: ab });

// M) Scarecrow — draw a card (hand +1)
(() => { const g = game(); put(g, 0, 0, 0, card('C00155_MB', 'Scarecrow', 1, 1)); const before = g.players[0].hand.length; E.revealPhase(g);
  ok(g.players[0].hand.length === before + 1, 'M: Scarecrow pesca (+1 in mano)'); })();

// N) Piglet — other allies here +1 power
(() => { const g = game(); put(g, 0, 0, 0, card('C00199_MB', 'Piglet', 2, 1)); put(g, 0, 0, 1, m(2, 2)); E.revealPhase(g);
  ok(at(g, 0, 0, 1).power === 3, 'N: Piglet dà +1⚔ agli altri alleati nella corsia'); })();

// O) Bagheera — middle space → +2/+2
(() => { const g = game(); put(g, 0, 0, 1, card('C00245_MB', 'Bagheera', 1, 1)); E.revealPhase(g);
  ok(at(g, 0, 0, 1).power === 3 && at(g, 0, 0, 1).health === 3, 'O: Bagheera al centro → +2/+2'); })();

// P) Mad Hatter — exactly 3 damage split among enemies-in-lane + barrier
(() => { const g = game(); put(g, 0, 0, 0, card('C00005_MB', 'Mad Hatter', 3, 3)); put(g, 1, 0, 1, m(0, 10)); E.revealPhase(g);
  const dealt = (10 - at(g, 1, 0, 1).health) + (20 - g.players[1].barriers[0]);
  ok(dealt === 3, `P: Mad Hatter infligge 3 totali (att ${dealt})`); })();

// Q) Jack — destroy a random enemy with power ≥ 7
(() => { const g = game(); put(g, 0, 0, 0, card('C00110_MB', 'Jack', 4, 2)); put(g, 1, 1, 0, m(7, 7)); put(g, 1, 1, 1, m(3, 3)); E.revealPhase(g);
  ok(at(g, 1, 1, 0) === null, 'Q: Jack distrugge il nemico con ⚔≥7');
  ok(at(g, 1, 1, 1) && at(g, 1, 1, 1).power === 3, 'Q: lascia stare il 3/3'); })();

// R) Moby — destroy other allies here, absorb their stats (3/3 + 2/2 + 1/4 → 6/9)
(() => { const g = game(); put(g, 0, 0, 0, card('C00049_MB', 'Moby', 3, 3)); put(g, 0, 0, 1, m(2, 2)); put(g, 0, 0, 2, m(1, 4)); E.revealPhase(g);
  const mob = at(g, 0, 0, 0);
  ok(mob && mob.power === 6 && mob.health === 9, `R: Moby assorbe (att ${mob && mob.power}/${mob && mob.health}, atteso 6/9)`);
  ok(at(g, 0, 0, 1) === null && at(g, 0, 0, 2) === null, 'R: gli altri alleati distrutti'); })();

// S) Rumple — +1 mana next round
(() => { const g = game(); put(g, 0, 0, 0, card('C00016_MB', 'Rumple', 2, 2)); E.revealPhase(g);
  ok(g.players[0].manaBonusNext === 1, 'S: Rumple → +1 mana il prossimo round'); })();

// T) Tweedledum — summon a copy in ANOTHER lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00106_MB', 'Tweedledum', 2, 2)); E.revealPhase(g);
  const dee = E.collectMinions(g, 0).filter((x) => x.name === 'Tweedledee');
  ok(dee.length === 1 && dee[0].power === 2 && dee[0].health === 2, 'T: Tweedledum evoca una copia (Tweedledee 2/2)');
  ok(at(g, 0, 0, 0) !== null && at(g, 0, 0, 1) === null && at(g, 0, 0, 2) === null, 'T: la copia è in un\'ALTRA corsia'); })();

// U) Cheshire — swap spaces with another ally
(() => { const g = game(); put(g, 0, 0, 0, card('C00004_MB', 'Cheshire', 4, 2)); put(g, 0, 1, 0, card('ALLY', 'Ally', 1, 1)); E.revealPhase(g);
  ok(at(g, 0, 1, 0) && at(g, 0, 1, 0).name === 'Cheshire', 'U: Cheshire si è spostato nella casella dell\'alleato');
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).name === 'Ally', 'U: l\'alleato è nella vecchia casella di Cheshire'); })();

// ── Batch 2 ability tests ── (onDeath triggered by a 5/5 killer across)
const kill = (g, pid, lane, slot) => put(g, 1 - pid, lane, slot, m(5, 5)); // put a killer opposite

// V) Banshee onDeath → allies +1⚔
(() => { const g = game(); put(g, 0, 0, 0, card('C00029_MB', 'Banshee', 2, 1)); put(g, 0, 1, 0, m(2, 2)); kill(g, 0, 0, 0); E.combatPhase(g);
  ok(at(g, 0, 1, 0) && at(g, 0, 1, 0).power === 3, 'V: Banshee morendo dà +1⚔ agli alleati'); })();

// W) Imhotep onDeath → all enemies here -2
(() => { const g = game(); put(g, 0, 0, 0, card('C00036_MB', 'Imhotep', 2, 1)); put(g, 1, 0, 1, m(0, 5)); put(g, 1, 0, 2, m(0, 5)); kill(g, 0, 0, 0); E.combatPhase(g);
  ok(at(g, 1, 0, 1) && at(g, 1, 0, 1).health === 3 && at(g, 1, 0, 2).health === 3, 'W: Imhotep morendo → 2 danni a tutti i nemici nella corsia'); })();

// X) Golden Egg onDeath → summon Golden Goose 5/5 ON ITS OWN SPACE (tests death-sweep fix)
(() => { const g = game(); put(g, 0, 0, 0, card('C00048_MB', 'Golden Egg', 0, 1)); kill(g, 0, 0, 0); E.combatPhase(g);
  const s = at(g, 0, 0, 0);
  ok(s && s.name === 'Golden Goose' && s.power === 5 && s.health === 5, 'X: Golden Egg → Golden Goose 5/5 sulla sua casella (sweep non lo cancella)'); })();

// Y) Jack-in-the-Box onDeath → 2 to enemy barrier here
(() => { const g = game(); put(g, 0, 0, 0, card('C00159_MB', 'Jack-in-the-Box', 3, 1)); kill(g, 0, 0, 0); E.combatPhase(g);
  ok(g.players[1].barriers[0] === 18, `Y: Jack-in-the-Box morendo → 2 alla barriera nemica (att ${g.players[1].barriers[0]})`); })();

// Z) Galahad onReveal → other allies +1/+1 (self unchanged)
(() => { const g = game(); put(g, 0, 0, 0, card('C00019_MB', 'Galahad', 4, 3)); put(g, 0, 0, 1, m(2, 2)); E.revealPhase(g);
  ok(at(g, 0, 0, 1).power === 3 && at(g, 0, 0, 1).health === 3, 'Z: Galahad → altri alleati +1/+1');
  ok(at(g, 0, 0, 0).power === 4, 'Z: Galahad non buffa se stesso'); })();

// AA) Fairy Godmother onReveal → another ally +3/+3
(() => { const g = game(); put(g, 0, 0, 0, card('C00023_MB', 'Fairy Godmother', 3, 3)); put(g, 0, 0, 1, m(2, 2)); E.revealPhase(g);
  ok(at(g, 0, 0, 1).power === 5 && at(g, 0, 0, 1).health === 5, 'AA: Fairy Godmother → un alleato +3/+3'); })();

// AB) Reynard onReveal → swap stats with the enemy across
(() => { const g = game(); put(g, 0, 0, 0, card('C00149_MB', 'Reynard', 1, 1)); put(g, 1, 0, 0, m(6, 4)); E.revealPhase(g);
  ok(at(g, 0, 0, 0).power === 6 && at(g, 0, 0, 0).health === 4, 'AB: Reynard prende le stat del nemico (→6/4)');
  ok(at(g, 1, 0, 0).power === 1 && at(g, 1, 0, 0).health === 1, 'AB: il nemico prende quelle di Reynard (→1/1)'); })();

// AC) Mowgli onReveal → summon Baloo 6/6 in ANOTHER lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00126_MB', 'Mowgli', 2, 2)); E.revealPhase(g);
  const baloo = E.collectMinions(g, 0).filter((x) => x.name === 'Baloo');
  ok(baloo.length === 1 && baloo[0].power === 6, 'AC: Mowgli evoca Baloo 6/6');
  ok(at(g, 0, 0, 1) === null && at(g, 0, 0, 2) === null, 'AC: Baloo non è nella corsia di Mowgli'); })();

// AD) Boogeyman onReveal → destroy lowest-⚔ ally here (even itself)
(() => { const g = game(); put(g, 0, 0, 0, card('C00267_MB', 'Boogeyman', 7, 7)); put(g, 0, 0, 1, m(1, 9)); E.revealPhase(g);
  ok(at(g, 0, 0, 1) === null, 'AD: Boogeyman distrugge l\'alleato con ⚔ più basso');
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).name === 'Boogeyman', 'AD: Boogeyman (⚔ più alto) sopravvive'); })();

// AE) El Charro Negro — On Reveal +2 mana permanent, On Death -2
(() => { const g = game(); put(g, 0, 0, 0, card('C00035_MB', 'El Charro Negro', 5, 3)); E.revealPhase(g);
  ok(g.players[0].manaPermanent === 2, 'AE: El Charro On Reveal → +2 mana permanente');
  at(g, 0, 0, 0).health = 0; E.combatPhase(g);
  ok(g.players[0].manaPermanent === 0, 'AE: El Charro On Death → -2 (torna a 0)'); })();

// ── Batch 3 spell tests ── (cast directly; single target → deterministic)
const spell = (code, name, mana = 1) => ({ code, name, type: 'Spell', mana });
const casts = (g, pid, code, name) => E.castSpell(g, pid, spell(code, name), 0, 0);

// AG) Bullseye — 3 to the only character
(() => { const g = game(); put(g, 1, 0, 0, m(0, 5)); casts(g, 0, 'C00013_SB', 'Bullseye');
  ok(at(g, 1, 0, 0).health === 2, 'AG: Bullseye 3 danni (5→2)'); })();

// AH) Burning Oil — 1 to ALL characters
(() => { const g = game(); put(g, 1, 0, 0, m(0, 5)); put(g, 0, 1, 0, m(0, 5)); casts(g, 0, 'C00145_SB', 'Burning Oil');
  ok(at(g, 1, 0, 0).health === 4 && at(g, 0, 1, 0).health === 4, 'AH: Burning Oil 1 a tutti'); })();

// AI) Rain of Arrows — 2 to all enemies only
(() => { const g = game(); put(g, 1, 0, 0, m(0, 5)); put(g, 1, 0, 1, m(0, 5)); put(g, 0, 1, 0, m(0, 5)); casts(g, 0, 'C00096_SB', 'Rain of Arrows');
  ok(at(g, 1, 0, 0).health === 3 && at(g, 1, 0, 1).health === 3, 'AI: Rain of Arrows 2 ai nemici');
  ok(at(g, 0, 1, 0).health === 5, 'AI: non tocca gli alleati'); })();

// AJ) Dark Omen — destroy the only character
(() => { const g = game(); put(g, 1, 0, 0, m(3, 3)); casts(g, 0, 'C00028_SB', 'Dark Omen');
  ok(at(g, 1, 0, 0) === null, 'AJ: Dark Omen distrugge'); })();

// AK) Forbidden Knowledge — destroy ALL characters
(() => { const g = game(); put(g, 0, 0, 0, m(3, 3)); put(g, 1, 1, 0, m(3, 3)); put(g, 1, 2, 2, m(9, 9)); casts(g, 0, 'C00234_SB', 'Forbidden Knowledge');
  ok(E.collectMinions(g, 0).length === 0 && E.collectMinions(g, 1).length === 0, 'AK: Forbidden Knowledge spazza via tutto'); })();

// AL) Honey Pot — +4/+4 to the only character
(() => { const g = game(); put(g, 0, 0, 0, m(2, 2)); casts(g, 0, 'C00085_SB', 'Honey Pot');
  ok(at(g, 0, 0, 0).power === 6 && at(g, 0, 0, 0).health === 6, 'AL: Honey Pot +4/+4'); })();

// AM) Poison Apple — Deathtouch on the only character
(() => { const g = game(); put(g, 0, 0, 0, m(1, 1)); casts(g, 0, 'C00236_SB', 'Poison Apple');
  ok(at(g, 0, 0, 0).kw.has('Deathtouch'), 'AM: Poison Apple dà Deathtouch'); })();

// AN) Defense Matrix — Shield on the only character
(() => { const g = game(); put(g, 0, 0, 0, m(1, 1)); casts(g, 0, 'C00062_SB', 'Defense Matrix');
  ok(at(g, 0, 0, 0).shield === true, 'AN: Defense Matrix dà Shield'); })();

// AO) Mind Palace — draw 2
(() => { const g = game(); const b = g.players[0].hand.length; casts(g, 0, 'C00163_SB', 'Mind Palace');
  ok(g.players[0].hand.length === b + 2, 'AO: Mind Palace pesca 2'); })();

// AP) Piggy Bank — +1 mana permanent
(() => { const g = game(); casts(g, 0, 'C00161_SB', 'Piggy Bank');
  ok(g.players[0].manaPermanent === 1, 'AP: Piggy Bank +1 mana permanente'); })();

// AQ) Reinforcements — 2 Merry Men on own side
(() => { const g = game(); casts(g, 0, 'C00014_SB', 'Reinforcements');
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Merry Man').length === 2, 'AQ: Reinforcements evoca 2 Merry Man'); })();

// AR) Legion of the Dead — fill own empty board (9 slots) with Zombies
(() => { const g = game(); casts(g, 0, 'C00042_SC', 'Legion of the Dead');
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Zombie').length === 9, 'AR: Legion riempie la plancia di Zombie (9)'); })();

// ── Batch 4 tests: heal / move / return / destroy-pair / alignment ──

// AS) Searing Light — deal 4 to the (only) enemy + heal 4 of own barrier in that lane
(() => { const g = game(); g.players[0].barriers[0] = 10; put(g, 1, 0, 0, m(0, 8)); casts(g, 0, 'C00026_SB', 'Searing Light');
  ok(at(g, 1, 0, 0).health === 4, 'AS: Searing Light 4 danni al nemico (8→4)');
  ok(g.players[0].barriers[0] === 14, `AS: cura 4 la tua barriera lì (10→${g.players[0].barriers[0]})`); })();

// AT) Flying Monkey — move the (only) other character into its lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00033_MB', 'Flying Monkey', 4, 1)); put(g, 1, 1, 0, m(2, 2)); E.revealPhase(g);
  ok(at(g, 1, 1, 0) === null, 'AT: Flying Monkey sposta il nemico via dalla sua casella');
  ok([at(g, 1, 0, 0), at(g, 1, 0, 1), at(g, 1, 0, 2)].some((x) => x && x.power === 2), 'AT: il nemico è ora nella corsia di Flying Monkey'); })();

// AU) Stroke of Midnight — return the (only) character to its owner's hand
(() => { const g = game(); put(g, 0, 0, 0, card('C00155_MB', 'Scarecrow', 1, 1)); const b = g.players[0].hand.length; casts(g, 0, 'C00205_SB', 'Stroke of Midnight');
  ok(at(g, 0, 0, 0) === null, 'AU: Stroke of Midnight toglie dal campo');
  ok(g.players[0].hand.length === b + 1, 'AU: ...e rimette in mano'); })();

// AV) Soul Surge — destroy an ally and the enemy across from it
(() => { const g = game(); put(g, 0, 0, 0, m(3, 3)); put(g, 1, 0, 0, m(3, 3)); casts(g, 0, 'C00044_SB', 'Soul Surge');
  ok(at(g, 0, 0, 0) === null && at(g, 1, 0, 0) === null, 'AV: Soul Surge distrugge alleato + nemico di fronte'); })();

// AW) Wicked Stepmother — give your Evil characters Deathtouch (not the Good ones)
(() => { const g = game(); put(g, 0, 0, 0, card('C00175_MC', 'Wicked Stepmother', 4, 6));
  const evil = m(2, 2); evil.alignment = 'Evil'; put(g, 0, 0, 1, evil);
  const good = m(2, 2); good.alignment = 'Good'; put(g, 0, 1, 0, good);
  E.revealPhase(g);
  ok(evil.kw.has('Deathtouch'), 'AW: alleato Evil riceve Deathtouch');
  ok(!good.kw.has('Deathtouch'), 'AW: alleato Good NON lo riceve'); })();

// AX) Three Musketeers — summon a Musketeer [2/1] First Strike in its lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00072_MB', 'Three Musketeers', 2, 1)); E.revealPhase(g);
  const musk = E.collectMinions(g, 0).filter((x) => x.name === 'Musketeer');
  ok(musk.length === 1 && musk[0].kw.has('First Strike'), 'AX: Three Musketeers evoca un Musketeer con First Strike'); })();

// ── Defender tests ──
const defender = (p, h) => card('DW', 'Wall', p, h, 'Defender');

// AY) Parry: my Defender soaks a free enemy attack that would hit my barrier
(() => { const g = game(); put(g, 0, 0, 1, defender(0, 5)); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 1) && at(g, 0, 0, 1).health === 2, 'AY: il Defender incassa 3 (5→2)');
  ok(g.players[0].barriers[0] === 20, 'AY: la barriera resta intatta (parata)'); })();

// AZ) Defender dies → further free attacks overflow to the barrier
(() => { const g = game(); put(g, 0, 0, 1, defender(0, 1)); put(g, 1, 0, 0, m(3, 3)); put(g, 1, 0, 2, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 1) === null, 'AZ: il Defender muore dopo aver parato');
  ok(g.players[0].barriers[0] === 17, `AZ: il 2° attacco libero passa alla barriera (att ${g.players[0].barriers[0]})`); })();

// BA) A minion that HAS someone across still fights normally (Defender doesn't change that)
(() => { const g = game(); put(g, 0, 0, 0, defender(2, 5)); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 2, 'BA: il Defender col nemico di fronte combatte (5→2)');
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 1, 'BA: e il nemico incassa i suoi 2 (3→1)'); })();

// ── Stun tests ──
// BB) Sheriff — stun the enemy across; stunned enemy deals NO damage but still takes it
(() => { const g = game(); put(g, 0, 0, 0, card('C00083_MB', 'Sheriff', 3, 3)); put(g, 1, 0, 0, m(5, 5)); E.revealPhase(g); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 3, 'BB: Sheriff non subisce danno (nemico stordito non attacca)');
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 2, 'BB: ma il nemico stordito incassa (5→2)'); })();

// BC) Freeze! then the stun wears off after one round (next combat it attacks again)
(() => { const g = game(); put(g, 0, 0, 0, m(3, 9)); put(g, 1, 0, 0, m(3, 9)); casts(g, 0, 'C00124_SB', 'Freeze!'); // stuns a char (only enemy or ally; one of the two)
  // force-stun the enemy deterministically instead (pick is random); test the wear-off mechanic directly:
  const g2 = game(); const en = m(3, 9); put(g2, 1, 0, 0, en); put(g2, 0, 0, 0, m(0, 9)); en.stunned = 1;
  E.combatPhase(g2); ok(at(g2, 0, 0, 0).health === 9, 'BC: round 1 — nemico stordito non colpisce');
  E.combatPhase(g2); ok(at(g2, 0, 0, 0).health === 6, 'BC: round 2 — lo stun è passato, ora colpisce (9→6)'); })();

// ── Rebirth tests ──
// BD) revive once at 1 health, keeping power, losing the tag
(() => { const g = game(); put(g, 0, 0, 0, card('RB', 'Phoenix', 3, 3, 'Rebirth')); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  const ph = at(g, 0, 0, 0);
  ok(ph && ph.health === 1 && ph.power === 3, 'BD: Rebirth → rivive a 3/1');
  ok(ph && !ph.kw.has('Rebirth'), 'BD: perde il tag Rebirth dopo il ritorno'); })();

// BE) keeps buffed power (5/3 → 5/1)
(() => { const g = game(); put(g, 0, 0, 0, card('RB', 'Phoenix', 5, 3, 'Rebirth')); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  const ph = at(g, 0, 0, 0);
  ok(ph && ph.health === 1 && ph.power === 5, 'BE: Rebirth mantiene l\'attacco buffato (5/3→5/1)'); })();

// BF) second death is permanent
(() => { const g = game(); put(g, 0, 0, 0, card('RB', 'Phoenix', 3, 3, 'Rebirth')); put(g, 1, 0, 0, m(9, 9));
  E.combatPhase(g); // dies -> revives 3/1
  E.combatPhase(g); // 3/1 (no Rebirth) vs 9/x -> dies for good
  ok(at(g, 0, 0, 0) === null, 'BF: la seconda morte è definitiva'); })();

// ── Batch 5: reactive event tests ──
const goodAlly = (p, h) => { const x = m(p, h); x.alignment = 'Good'; return x; };

// BG) Beast — reacts to an ally being played
(() => { const g = game(); put(g, 0, 0, 0, card('C00109_MB', 'Beast', 2, 3)); put(g, 0, 0, 1, m(2, 2));
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 1, played: at(g, 0, 0, 1), isSpell: false });
  ok(at(g, 0, 0, 0).power === 3 && at(g, 0, 0, 0).health === 4, 'BG: Beast +1/+1 quando giochi un alleato'); })();

// BH) Beauty — draws when you play an ally
(() => { const g = game(); put(g, 0, 0, 0, card('C00173_MB', 'Beauty', 2, 1)); const b = g.players[0].hand.length;
  E.emit(g, 'onPlay', { pid: 0, played: m(1, 1), isSpell: false });
  ok(g.players[0].hand.length === b + 1, 'BH: Beauty pesca quando giochi un alleato'); })();

// BI) Lancelot — a Good ally entering HERE gets +2/+2 (not one in another lane)
(() => { const g = game(); put(g, 0, 0, 0, card('C00047_MB', 'Lancelot', 4, 4));
  const here = goodAlly(2, 2); put(g, 0, 0, 1, here); const elsewhere = goodAlly(2, 2); put(g, 0, 1, 0, elsewhere);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 1, played: here, isSpell: false });
  E.emit(g, 'onPlay', { pid: 0, lane: 1, slot: 0, played: elsewhere, isSpell: false });
  ok(here.power === 4 && here.health === 4, 'BI: Good ally nella corsia di Lancelot +2/+2');
  ok(elsewhere.power === 2, 'BI: Good ally in altra corsia NON buffato'); })();

// BJ) Lady of the Lake — Good character you play gets Defender
(() => { const g = game(); put(g, 0, 0, 0, card('C00168_MB', 'Lady of the Lake', 2, 3)); const gd = goodAlly(2, 2); put(g, 0, 0, 1, gd);
  E.emit(g, 'onPlay', { pid: 0, played: gd, isSpell: false });
  ok(gd.kw.has('Defender'), 'BJ: Lady of the Lake dà Defender a un Good'); })();

// BK) Glinda — allies +1⚔ when you play a spell
(() => { const g = game(); put(g, 0, 0, 0, card('C00022_MB', 'Glinda', 2, 3)); put(g, 0, 0, 1, m(2, 2));
  E.emit(g, 'onPlay', { pid: 0, isSpell: true });
  ok(at(g, 0, 0, 1).power === 3, 'BK: Glinda +1⚔ agli alleati quando giochi una spell'); })();

// BL) Queen of the Night — 2 to enemy barrier here when you play a spell
(() => { const g = game(); put(g, 0, 0, 0, card('C00270_MB', 'Queen of the Night', 3, 3));
  E.emit(g, 'onPlay', { pid: 0, isSpell: true });
  ok(g.players[1].barriers[0] === 18, `BL: Queen of the Night 2 alla barriera nemica (att ${g.players[1].barriers[0]})`); })();

// BM) Big Bad Wolf — afterCombat +1/+1
(() => { const g = game(); put(g, 0, 0, 0, card('C00021_MB', 'Big Bad Wolf', 3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0).power === 4 && at(g, 0, 0, 0).health === 4, 'BM: Big Bad Wolf +1/+1 dopo il combattimento'); })();

// BN) Huntsman — onKill +1/+1
(() => { const g = game(); put(g, 0, 0, 0, card('C00017_MB', 'Huntsman', 5, 5)); put(g, 1, 0, 0, m(1, 1)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 6, 'BN: Huntsman +1⚔ dopo aver ucciso (→6)'); })();

// BO) Slime — onSurvive summons a Slime
(() => { const g = game(); put(g, 0, 0, 0, card('C00224_MB', 'Slime', 2, 5)); put(g, 1, 0, 0, m(2, 2)); E.combatPhase(g);
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Slime').length >= 2, 'BO: Slime ne evoca un altro sopravvivendo al danno'); })();

// BP) Rapunzel — beforeCombat +1/+1 per unspent mana
(() => { const g = game(); g.players[0].mana = 3; put(g, 0, 0, 0, card('C00174_MB', 'Rapunzel', 2, 2)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 5, 'BP: Rapunzel +3/+3 con 3 mana non spesi (→5)'); })();

// BQ) Pegasus — onMove doubles its power (moved via Twister Toss, only ally → deterministic)
(() => { const g = game(); put(g, 0, 0, 0, card('C00052_MB', 'Pegasus', 3, 4)); casts(g, 0, 'C00061_SB', 'Twister Toss');
  ok(E.collectMinions(g, 0)[0].power === 6, 'BQ: Pegasus raddoppia ⚔ dopo essersi mosso (3→6)'); })();

// ── Batch 6 tests ──
// BR) Eeyore — +3⚔ when damaged (survives)
(() => { const g = game(); put(g, 0, 0, 0, card('C00201_MB', 'Eeyore', 3, 9)); put(g, 1, 0, 0, m(3, 9)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 6, 'BR: Eeyore +3⚔ dopo il danno (→6)'); })();

// BS) Green Knight — heals to full after combat
(() => { const g = game(); put(g, 0, 0, 0, card('C00136_MB', 'Green Knight', 5, 5)); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 5, 'BS: Green Knight si cura a fine combattimento (→5/5)'); })();

// BT) Moriarty — +2/+2 before combat if a card moved this round
(() => { const g = game(); g.movedThisRound = true; put(g, 0, 0, 0, card('C00055_MB', 'Moriarty', 2, 2)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 4, 'BT: Moriarty +2/+2 se qualcosa si è mosso'); })();

// BU) Toto — moves to another lane + +1⚔ when an enemy is played in its lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00066_MB', 'Toto', 2, 1));
  E.emit(g, 'onPlay', { pid: 1, lane: 0, slot: 0, played: m(1, 1), isSpell: false });
  ok(at(g, 0, 0, 0) === null, 'BU: Toto lascia la corsia quando entra un nemico');
  ok(E.collectMinions(g, 0)[0] && E.collectMinions(g, 0)[0].power === 3, 'BU: ...e prende +1⚔ (→3)'); })();

// BV) Buffalo Bill — 1 to enemy barrier in the lane where you play an ally
(() => { const g = game(); put(g, 0, 1, 0, card('C00360_MB', 'Buffalo Bill', 4, 5));
  E.emit(g, 'onPlay', { pid: 0, lane: 2, slot: 0, played: m(2, 2), isSpell: false });
  ok(g.players[1].barriers[2] === 19, 'BV: Buffalo Bill 1 alla barriera nemica nella corsia dell\'alleato'); })();

// BW) Tom Sawyer — +1 mana next round when your barrier here is damaged
(() => { const g = game(); put(g, 0, 0, 0, card('C00343_MB', 'Tom Sawyer', 3, 2)); E.emit(g, 'onBarrierHit', { ownerPid: 0, lane: 0, dmg: 3 });
  ok(g.players[0].manaBonusNext === 1, 'BW: Tom Sawyer +1 mana quando la tua barriera qui subisce danno'); })();

// BX) Phuong Hoang — +1/+1 when something is healed
(() => { const g = game(); put(g, 0, 0, 0, card('C00135_MB', 'Phuong Hoang', 2, 2)); E.emit(g, 'onHeal', { target: {} });
  ok(at(g, 0, 0, 0).power === 3 && at(g, 0, 0, 0).health === 3, 'BX: Phuong Hoang +1/+1 quando qualcosa si cura'); })();

// BY) Phantom of the Opera — moves one space right when it survives damage
(() => { const g = game(); put(g, 0, 0, 0, card('C00326_MC', 'Phantom', 1, 9)); put(g, 1, 0, 0, m(2, 9)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === null && at(g, 0, 0, 1) && at(g, 0, 0, 1).name === 'Phantom', 'BY: Phantom si sposta a destra sopravvivendo'); })();

// ── Batch 7 tests ──
// CA) Yuki-Onna — adds Freeze! to hand on reveal
(() => { const g = game(); put(g, 0, 0, 0, card('C00179_MB', 'Yuki-Onna', 2, 1)); const b = g.players[0].hand.length; E.revealPhase(g);
  ok(g.players[0].hand.length === b + 1, 'CA: Yuki-Onna aggiunge una carta in mano'); })();

// CB) Queen Guinevere — barrier Shield negates the next hit
(() => { const g = game(); put(g, 0, 1, 0, card('C00156_MB', 'Queen Guinevere', 2, 3)); put(g, 1, 0, 0, m(3, 3)); E.revealPhase(g); E.combatPhase(g);
  ok(g.players[0].barriers[0] === 20, 'CB: Queen Guinevere — lo scudo barriera annulla il colpo');
  ok(g.players[0].barrierShield[0] === false, 'CB: ...e si consuma'); })();

// CC) King Arthur — Good allies get Shield
(() => { const g = game(); put(g, 0, 0, 0, card('C00012_MC', 'King Arthur', 7, 7)); const gd = goodAlly(2, 2); put(g, 0, 0, 1, gd); E.revealPhase(g);
  ok(gd.shield === true, 'CC: King Arthur dà Shield ai Good'); })();

// CD) Robin Hood — 2 to all enemies
(() => { const g = game(); put(g, 0, 0, 0, card('C00065_MC', 'Robin Hood', 4, 4)); put(g, 1, 1, 0, m(0, 5)); put(g, 1, 2, 0, m(0, 5)); E.revealPhase(g);
  ok(at(g, 1, 1, 0).health === 3 && at(g, 1, 2, 0).health === 3, 'CD: Robin Hood 2 a tutti i nemici'); })();

// CE) Ellen Trechend — +3/+3 per enemy in lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00341_MB', 'Ellen Trechend', 3, 3)); put(g, 1, 0, 1, m(1, 1)); put(g, 1, 0, 2, m(1, 1)); E.revealPhase(g);
  ok(at(g, 0, 0, 0).power === 9, 'CE: Ellen Trechend +3⚔ per nemico qui (2→+6→9)'); })();

// CF) Three Not So Little Pigs — summon in each OTHER lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00046_MC', 'Three Not So Little Pigs', 7, 3)); E.revealPhase(g);
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Not So Little Pig').length === 2, 'CF: Pigs evoca in 2 altre corsie'); })();

// CG) Shahrazad — heal barrier here when a card enters hand
(() => { const g = game(); g.players[0].barriers[0] = 10; put(g, 0, 0, 0, card('C00127_MB', 'Shahrazad', 2, 5)); E.emit(g, 'onCardToHand', { pid: 0 });
  ok(g.players[0].barriers[0] === 11, 'CG: Shahrazad cura 1 la barriera quando entra una carta'); })();

// CH) Magic Lamp — adds a spell when it takes damage
(() => { const g = game(); put(g, 0, 0, 0, card('C00216_MB', 'Magic Lamp', 0, 5)); put(g, 1, 0, 0, m(2, 5)); const b = g.players[0].hand.length; E.combatPhase(g);
  ok(g.players[0].hand.length > b, 'CH: Magic Lamp aggiunge una spell subendo danno'); })();

// CI) Balor — deals its power to an enemy that moves
(() => { const g = game(); put(g, 0, 0, 0, card('C00240_MB', 'Balor', 3, 6)); const en = m(2, 5); put(g, 1, 0, 0, en); E.emit(g, 'onMoved', { mover: en });
  ok(en.health === 2, 'CI: Balor 3 danni al nemico che si muove (5→2)'); })();

// CJ) Little Miss Muffet — summon Itsy Bitsy on a returned ally's space
(() => { const g = game(); put(g, 0, 0, 0, card('C00342_MB', 'Little Miss Muffet', 2, 4)); E.emit(g, 'onReturn', { pid: 0, lane: 0, slot: 1, m: {} });
  ok(at(g, 0, 0, 1) && at(g, 0, 0, 1).name === 'Itsy Bitsy Spider', 'CJ: Little Miss Muffet evoca Itsy Bitsy sulla casella liberata'); })();

// ── Batch 8 tests: discard / graveyard ──
const sp2 = (code, mana, name) => ({ code, mana, name, type: 'Spell' });

// CK) Quasimodo — discard lowest-cost, draw
(() => { const g = game(); g.players[0].hand = [sp2('X1', 1, 'Cheap'), sp2('X5', 5, 'Exp')]; put(g, 0, 0, 0, card('C00119_MB', 'Quasimodo', 3, 4)); E.revealPhase(g);
  ok(g.players[0].graveyard.length === 1 && g.players[0].graveyard[0].mana === 1, 'CK: Quasimodo scarta la carta più economica'); })();

// CL) Captain Ahab — discard highest, deal its cost to an enemy
(() => { const g = game(); g.players[0].hand = [sp2('X6', 6, 'Big')]; put(g, 0, 1, 0, card('C00261_MB', 'Captain Ahab', 4, 2)); put(g, 1, 0, 0, m(0, 10)); E.revealPhase(g);
  ok(at(g, 1, 0, 0).health === 4, 'CL: Captain Ahab infligge il costo (6) a un nemico (10→4)'); })();

// CM) Genie — discard hand, add 3 spells
(() => { const g = game(); g.players[0].hand = [sp2('A', 2, 'a'), sp2('B', 3, 'b')]; put(g, 0, 0, 0, card('C00120_MB', 'Genie', 5, 2)); E.revealPhase(g);
  ok(g.players[0].hand.length === 3 && g.players[0].hand.every((c) => c.type === 'Spell'), 'CM: Genie → mano di 3 spell'); })();

// CN) Aladdin — when discarded (by Quasimodo here), summons itself
(() => { const g = game(); g.players[0].hand = [{ code: 'C00064_MB', name: 'Aladdin', mana: 3, type: 'Minion', power: 3, health: 3 }]; put(g, 0, 0, 0, card('C00119_MB', 'Quasimodo', 3, 4)); E.revealPhase(g);
  ok(E.collectMinions(g, 0).some((x) => x.name === 'Aladdin'), 'CN: Aladdin scartato si evoca da solo'); })();

// CO) It's Alive — summon a random minion from graveyard
(() => { const g = game(); g.players[0].graveyard = [{ code: 'Z', name: 'Zombie', type: 'Minion', power: 2, health: 2 }]; casts(g, 0, 'C00027_SB', "It's Alive");
  ok(E.collectMinions(g, 0).some((x) => x.name === 'Zombie'), 'CO: It\'s Alive evoca dal cimitero'); })();

// ── Batch 9 tests: transform + cost auras ──
// CP) Sandman — your spells cost 1 less (min 1)
(() => { const g = game(); put(g, 0, 0, 0, card('C00275_MB', 'Sandman', 2, 3));
  ok(E.effectiveCost(g, 0, { type: 'Spell', mana: 3 }) === 2, 'CP: Sandman → spell 3 costa 2');
  ok(E.effectiveCost(g, 0, { type: 'Spell', mana: 1 }) === 1, 'CP: ...minimo 1'); })();

// CQ) Bass Reeves — opponent's spells cost 2 more
(() => { const g = game(); put(g, 1, 0, 0, card('C00354_MB', 'Bass Reeves', 4, 4));
  ok(E.effectiveCost(g, 0, { type: 'Spell', mana: 3 }) === 5, 'CQ: Bass Reeves → spell avversaria 3 costa 5'); })();

// CR) Doppelganger — transforms into a copy of a discarded character
(() => { const g = game(); put(g, 0, 0, 0, card('C00209_MB', 'Doppelganger', 2, 2));
  E.emit(g, 'onDiscard', { pid: 0, card: { code: 'K', name: 'Dragon', type: 'Minion', power: 9, health: 8 } });
  ok(at(g, 0, 0, 0).name === 'Dragon' && at(g, 0, 0, 0).power === 9, 'CR: Doppelganger diventa copia (→Dragon 9/8)'); })();

// CS) Ugly Duckling — transforms into Beautiful Swan 4/4 on a discard
(() => { const g = game(); put(g, 0, 0, 0, card('C00030_MB', 'Ugly Duckling', 0, 4));
  E.emit(g, 'onDiscard', { pid: 0, card: { code: 'Z', name: 'x', type: 'Spell', mana: 1 } });
  ok(at(g, 0, 0, 0).name === 'Beautiful Swan' && at(g, 0, 0, 0).power === 4, 'CS: Ugly Duckling → Beautiful Swan 4/4'); })();

// ── Bell Witch tests (lane-wide ×2 damage, both sides) ──
const bell = () => card('C00345_MB', 'Bell Witch', 1, 4);

// CT) combat damage doubled in Bell's lane (3/5 vs 3/5 would survive normally; here both die)
(() => { const g = game(); put(g, 0, 0, 2, bell()); put(g, 0, 0, 0, m(3, 5)); put(g, 1, 0, 0, m(3, 5)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === null && at(g, 1, 0, 0) === null, 'CT: Bell Witch raddoppia la mischia (3→6, entrambi muoiono)'); })();

// CU) barrier damage doubled (unblocked 3-power → 6 to barrier)
(() => { const g = game(); put(g, 0, 0, 2, bell()); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(g.players[0].barriers[0] === 14, `CU: Bell Witch raddoppia il danno alla barriera (att ${g.players[0].barriers[0]}, atteso 14)`); })();

// CV) spell damage doubled in Bell's lane (Rain of Arrows 2 → 4 to the enemy here)
(() => { const g = game(); put(g, 0, 0, 2, bell()); put(g, 1, 0, 0, m(0, 10)); casts(g, 0, 'C00096_SB', 'Rain of Arrows');
  ok(at(g, 1, 0, 0).health === 6, 'CV: Bell Witch raddoppia il danno da spell (Rain of Arrows 2→4, 10→6)'); })();

// CW) NOT doubled in another lane
(() => { const g = game(); put(g, 0, 0, 2, bell()); put(g, 1, 1, 0, m(3, 3)); E.combatPhase(g);
  ok(g.players[0].barriers[1] === 17, 'CW: in un\'altra corsia il danno è normale (barriera 17)'); })();

// ── Blue Knight tests ("losing here") ──
// CX) losing by HP → +2/+2
(() => { const g = game(); g.players[0].barriers[0] = 15; g.players[1].barriers[0] = 20; put(g, 0, 0, 0, card('C00347_MB', 'Blue Knight', 4, 4)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 6, 'CX: Blue Knight +2/+2 se perdi per HP (15<20)'); })();

// CY) NOT losing → no buff
(() => { const g = game(); g.players[0].barriers[0] = 20; g.players[1].barriers[0] = 15; put(g, 0, 0, 0, card('C00347_MB', 'Blue Knight', 4, 4)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 4, 'CY: Blue Knight non si buffa se stai vincendo'); })();

// CZ) destruction nuance: 35 HP (1 destruction) vs 15 HP (0) → still "losing"
(() => { const g = game(); g.players[0].barriers[0] = 35; g.players[0].barrierDestroyed[0] = 1; g.players[1].barriers[0] = 15; put(g, 0, 0, 0, card('C00347_MB', 'Blue Knight', 4, 4)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 6, 'CZ: perdi se hai più distruzioni, anche con più HP (35 vs 15)'); })();

// ── Batch 10 tests ──
// DA) Ali Baba — draw when it damages an opponent barrier (free attacker)
(() => { const g = game(); put(g, 0, 0, 0, card('C00143_MB', 'Ali Baba', 2, 2)); const b = g.players[0].hand.length; E.combatPhase(g);
  ok(g.players[0].hand.length === b + 1, 'DA: Ali Baba pesca quando colpisce la barriera avversaria'); })();

// DB) Baby Bear — deal 1 to the enemy that damages your barrier here
(() => { const g = game(); put(g, 0, 0, 1, card('C00147_MB', 'Baby Bear', 1, 1)); const en = m(3, 3); put(g, 1, 0, 0, en); E.combatPhase(g);
  ok(en.health === 2, 'DB: Baby Bear ritorce 1 danno al nemico che colpisce la barriera (3→2)'); })();

// DC) Mulan — repeats an ally's On Reveal (Black Knight deals 2, twice → 4)
(() => { const g = game(); put(g, 0, 1, 0, card('C00115_MC', 'Mulan', 2, 4)); put(g, 0, 0, 0, card('C00006_MB', 'Black Knight', 2, 2)); put(g, 1, 0, 0, m(2, 9)); E.revealPhase(g);
  ok(at(g, 1, 0, 0).health === 5, 'DC: Mulan ripete On Reveal alleato (Black Knight 2×2 → 9→5)'); })();

// DD) Queen of Hearts — repeats an ally's On Death (Three Blind Mice → 4 Mice)
(() => { const g = game(); put(g, 0, 1, 0, card('C00176_MC', 'Queen of Hearts', 3, 3)); put(g, 0, 0, 0, card('C00002_MB', 'Three Blind Mice', 1, 1)); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Mouse').length === 4, 'DD: Queen of Hearts ripete On Death (2→4 Mouse)'); })();

// DE) Merlin — repeats the first spell of the round (Mind Palace draw 2 → 4)
(() => { const g = game(); put(g, 0, 0, 0, card('C00075_MC', 'Merlin', 5, 5)); const b = g.players[0].hand.length; casts(g, 0, 'C00163_SB', 'Mind Palace');
  ok(g.players[0].hand.length === b + 4, 'DE: Merlin ripete la prima spell (Mind Palace 2+2 = 4)'); })();

// DF) Frank's Monster — doubles power entering from graveyard
(() => { const g = game(); g.players[0].graveyard = [{ code: 'C00024_MB', name: "Frank's Monster", type: 'Minion', power: 5, health: 4 }]; casts(g, 0, 'C00027_SB', "It's Alive");
  const fm = E.collectMinions(g, 0).find((x) => x.name === "Frank's Monster");
  ok(fm && fm.power === 10, 'DF: Frank\'s Monster raddoppia ⚔ dal cimitero (5→10)'); })();

// DG) Prince Charming — removes abilities (silence) from another character
(() => { const g = game(); put(g, 0, 0, 0, card('C00158_MB', 'Prince Charming', 3, 1)); const en = m(3, 3); en.kw.add('Deathtouch'); put(g, 1, 0, 0, en); E.revealPhase(g);
  ok(en.silenced === true && en.kw.size === 0, 'DG: Prince Charming azzera le abilità del bersaglio'); })();

// ── Batch 11 tests ──
// DH) Underworld Flare — 6 to the only enemy
(() => { const g = game(); put(g, 1, 0, 0, m(0, 10)); casts(g, 0, 'C00043_SB', 'Underworld Flare');
  ok(at(g, 1, 0, 0).health === 4, 'DH: Underworld Flare 6 danni (10→4)'); })();

// (Card Soldier: copy-on-move logic implemented; not unit-tested — Twister Toss dest is random)

// DJ) Heroic Charge — all allies +2⚔ and Trample
(() => { const g = game(); put(g, 0, 0, 0, m(2, 2)); put(g, 0, 1, 0, m(3, 3)); casts(g, 0, 'C00108_SB', 'Heroic Charge');
  ok(at(g, 0, 0, 0).power === 4 && at(g, 0, 0, 0).kw.has('Trample') && at(g, 0, 1, 0).power === 5, 'DJ: Heroic Charge +2⚔ e Trample a tutti gli alleati'); })();

// DK) Trash for Treasure — destroy an ally, draw 2
(() => { const g = game(); put(g, 0, 0, 0, m(2, 2)); const b = g.players[0].hand.length; casts(g, 0, 'C00169_SB', 'Trash for Treasure');
  ok(at(g, 0, 0, 0) === null && g.players[0].hand.length === b + 2, 'DK: Trash for Treasure distrugge un alleato e pesca 2'); })();

// DL) Blow the House Down — ally hits all enemies in its lane
(() => { const g = game(); put(g, 0, 0, 0, m(4, 4)); put(g, 1, 0, 1, m(0, 10)); put(g, 1, 0, 2, m(0, 10)); casts(g, 0, 'C00162_SB', 'Blow the House Down');
  ok(at(g, 1, 0, 1).health === 6 && at(g, 1, 0, 2).health === 6, 'DL: Blow the House Down — l\'alleato (4⚔) colpisce tutti i nemici nella corsia'); })();

// ── Location tests (Phase 3) ──
const atLoc = (g, lane, slug) => { g.locations[lane] = { slug, name: slug }; };

// DM) Amplifying Amphitheatre — damage in this lane doubled (unblocked 3 → 6 to barrier)
(() => { const g = game(); atLoc(g, 0, 'amplifying-amphitheatre'); put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(g.players[0].barriers[0] === 14, `DM: Amplifying Amphitheatre raddoppia (att ${g.players[0].barriers[0]}, atteso 14)`); })();

// DN) Ante Up — ally entering here damages your barrier 1
(() => { const g = game(); atLoc(g, 0, 'ante-up'); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: m(2, 2), isSpell: false });
  ok(g.players[0].barriers[0] === 19, 'DN: Ante Up — 1 danno alla tua barriera quando entra un alleato qui'); })();

// DO) Anti-Magic Vault — character played here is silenced
(() => { const g = game(); atLoc(g, 0, 'anti-magic-vault'); const x = m(3, 3); x.kw.add('Deathtouch'); put(g, 0, 0, 0, x);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(x.silenced === true && x.kw.size === 0, 'DO: Anti-Magic Vault azzera le abilità di chi entra'); })();

// DP) Blessed Grounds — Good character played here gets Shield
(() => { const g = game(); atLoc(g, 0, 'blessed-grounds'); const gd = goodAlly(2, 2); put(g, 0, 0, 0, gd);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, played: gd, isSpell: false });
  ok(gd.shield === true, 'DP: Blessed Grounds dà Shield a un Good giocato qui'); })();

// DQ) Berserker's Ring — a character here that survives damage gets +2⚔
(() => { const g = game(); atLoc(g, 0, 'berserkers-ring'); put(g, 0, 0, 0, m(3, 9)); put(g, 1, 0, 0, m(2, 9)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 5, 'DQ: Berserker\'s Ring +2⚔ a chi sopravvive qui (3→5)'); })();

// ── Location batch L2 tests ──
// DR) Camelot Courtyard — character entering gets +1/+1
(() => { const g = game(); atLoc(g, 0, 'camelot-courtyard'); const x = m(2, 2); put(g, 0, 0, 0, x); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(x.power === 3 && x.health === 3, 'DR: Camelot Courtyard +1/+1 a chi entra'); })();

// DS) Opposite Day — swaps power/health
(() => { const g = game(); atLoc(g, 0, 'opposite-day'); const x = m(3, 5); put(g, 0, 0, 0, x); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(x.power === 5 && x.health === 3, 'DS: Opposite Day scambia ⚔/♥ (3/5→5/3)'); })();

// DT) Human Cannon — destroy the entering char, deal its power to opp barrier
(() => { const g = game(); atLoc(g, 0, 'human-cannon'); const x = m(4, 4); put(g, 0, 0, 0, x); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(at(g, 0, 0, 0) === null, 'DT: Human Cannon distrugge chi entra');
  ok(g.players[1].barriers[0] === 16, 'DT: ...e infligge il suo ⚔ (4) alla barriera nemica'); })();

// DU) Foot Race — power becomes equal to health before combat
(() => { const g = game(); atLoc(g, 0, 'foot-race'); put(g, 0, 0, 0, m(2, 9)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 9, 'DU: Foot Race — ⚔ = ♥ (2→9)'); })();

// DV) Arcane Leyline — both players +2 mana at round start
(() => { const g = game(); atLoc(g, 0, 'arcane-leyline'); E.emit(g, 'onRoundStart', {});
  ok(g.players[0].manaBonusNext === 2 && g.players[1].manaBonusNext === 2, 'DV: Arcane Leyline +2 mana a entrambi'); })();

// DW) Drury Lane (cost aura) — everything costs 1 less
(() => { const g = game(); atLoc(g, 0, 'drury-lane');
  ok(E.effectiveCost(g, 0, { mana: 3, type: 'Minion' }) === 2, 'DW: Drury Lane — costo −1'); })();

// DX) Broken Gate — barrier regens to 10, not 40
(() => { const g = game(); atLoc(g, 0, 'broken-gate'); g.players[0].barriers[0] = 3; put(g, 1, 0, 0, m(3, 3)); E.combatPhase(g);
  ok(g.players[0].barriers[0] === 10, `DX: Broken Gate — rigen a 10 (att ${g.players[0].barriers[0]})`); })();

// ── Location batch L3 tests ──
// DY) Stomping Grounds — all here get Trample (keyword aura)
(() => { const g = game(); atLoc(g, 0, 'stomping-grounds'); const x = m(3, 3); put(g, 0, 0, 0, x); put(g, 1, 0, 1, m(1, 1)); E.combatPhase(g);
  ok(x.kw.has('Trample'), 'DY: Stomping Grounds dà Trample'); })();

// DZ) Vacant Armory — character entering gets +1 power (on entry)
(() => { const g = game(); atLoc(g, 0, 'vacant-armory'); const x = m(2, 2); put(g, 0, 0, 0, x); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(x.power === 3, 'DZ: Vacant Armory +1⚔ all\'ingresso'); })();

// EA) The Gallows — entering ally destroys a random enemy here
(() => { const g = game(); atLoc(g, 0, 'the-gallows'); const x = m(2, 2); put(g, 0, 0, 0, x); const en = m(5, 5); put(g, 1, 0, 1, en); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  ok(at(g, 1, 0, 1) === null, 'EA: The Gallows distrugge un nemico qui'); })();

// EB) Retribution Grounds — a death here damages the dead's opponent barrier
(() => { const g = game(); atLoc(g, 0, 'retribution-grounds'); E.emit(g, 'onCharDeath', { lane: 0, pid: 0, m: {} });
  ok(g.players[1].barriers[0] === 19, 'EB: Retribution Grounds — 1 alla barriera avversaria alla morte'); })();

// EC) Veterans Monument — barrier destroyed → all characters +1/+1
(() => { const g = game(); atLoc(g, 0, 'veterans-monument'); const x = m(2, 2); put(g, 0, 1, 0, x); E.emit(g, 'onBarrierDestroyed', { ownerPid: 0, lane: 0 });
  ok(x.power === 3 && x.health === 3, 'EC: Veterans Monument +1/+1 a tutti alla distruzione barriera'); })();

// ED) The Hill — after combat, destroy all here except the highest power
(() => { const g = game(); atLoc(g, 0, 'the-hill'); put(g, 0, 0, 0, m(5, 5)); put(g, 0, 0, 1, m(2, 5)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 5 && at(g, 0, 0, 1) === null, 'ED: The Hill tiene solo il ⚔ più alto'); })();

// ── Location batch L4 tests ──
// EE) Reflecting Pool — copy the played character in another lane
(() => { const g = game(); atLoc(g, 0, 'reflecting-pool'); const x = m(4, 4); put(g, 0, 0, 0, x); E.emit(g, 'onPlay', { pid: 0, lane: 0, played: x, isSpell: false });
  const copies = E.collectMinions(g, 0).filter((c) => c.power === 4 && c.health === 4);
  ok(copies.length === 2, 'EE: Reflecting Pool copia in un\'altra corsia'); })();

// EF) Knowledge Vault — filling the location draws a card
(() => { const g = game(); atLoc(g, 0, 'knowledge-vault'); put(g, 0, 0, 1, m(1, 1)); put(g, 0, 0, 2, m(1, 1)); const x = m(1, 1); put(g, 0, 0, 0, x); const b = g.players[0].hand.length;
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 0, played: x, isSpell: false });
  ok(g.players[0].hand.length === b + 1, 'EF: Knowledge Vault — pesca riempiendo la corsia'); })();

// EG) Treasurer's Office — cards cost 1 more
(() => { const g = game(); atLoc(g, 0, 'treasurers-office');
  ok(E.effectiveCost(g, 0, { mana: 3, type: 'Minion' }) === 4, 'EG: Treasurer\'s Office costo +1'); })();

// EH) Overloaded Circuit — filling → 5 to opponent barrier
(() => { const g = game(); atLoc(g, 0, 'overloaded-circuit'); put(g, 0, 0, 1, m(1, 1)); put(g, 0, 0, 2, m(1, 1)); const x = m(1, 1); put(g, 0, 0, 0, x);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 0, played: x, isSpell: false });
  ok(g.players[1].barriers[0] === 15, 'EH: Overloaded Circuit — 5 alla barriera nemica riempiendo'); })();

// ── Batch 12 tests ──
// EI) Don Quixote — enemies here gain Defender (so my free attacker is parried)
(() => { const g = game(); put(g, 0, 0, 0, card('C00142_MB', 'Don Quixote', 3, 3)); const en = m(0, 5); put(g, 1, 1, 0, card('C00142_MB', 'Don Quixote', 3, 3));
  // simpler: Don Quixote gives lane enemies Defender; test via beforeCombat granting
  const dq = at(g, 0, 0, 0); const foe = m(1, 1); put(g, 1, 0, 1, foe); E.combatPhase(g);
  ok(foe.kw.has('Defender'), 'EI: Don Quixote dà Defender ai nemici nella corsia'); })();

// EJ) Grendel — on attack, 1 to all others + barriers here
(() => { const g = game(); put(g, 0, 0, 0, card('C00139_MB', 'Grendel', 5, 9)); const ally = m(0, 5); put(g, 0, 0, 1, ally); const en = m(0, 5); put(g, 1, 0, 0, en); E.combatPhase(g);
  ok(ally.health === 4 && g.players[1].barriers[0] === 19, 'EJ: Grendel attaccando colpisce 1 tutti gli altri + barriere'); })();

// EK) Mothman — ruins the location (clears effect)
(() => { const g = game(); atLoc(g, 0, 'amplifying-amphitheatre'); put(g, 0, 0, 0, card('C00263_MB', 'Mothman', 4, 3)); E.revealPhase(g);
  ok(g.locations[0] === null, 'EK: Mothman annulla la location'); })();

// EL) Count Orlok — suppresses On Death (Three Blind Mice summons nothing)
(() => { const g = game(); put(g, 0, 1, 0, card('C00262_MB', 'Count Orlok', 3, 7)); put(g, 0, 0, 0, card('C00002_MB', 'Three Blind Mice', 1, 1)); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Mouse').length === 0, 'EL: Count Orlok blocca gli On Death'); })();

// EM) Morgiana — suppresses On Reveal in her lane (Black Knight deals nothing)
(() => { const g = game(); put(g, 0, 0, 2, card('C00144_MB', 'Morgiana', 2, 3)); put(g, 0, 0, 0, card('C00006_MB', 'Black Knight', 2, 2)); const en = m(2, 9); put(g, 1, 0, 0, en); E.revealPhase(g);
  ok(en.health === 9, 'EM: Morgiana blocca gli On Reveal nella corsia'); })();

// EN) Davy Crockett — On Death buffs top character of deck
(() => { const g = game(); g.players[0].deck = [{ code: 'Z', name: 'Z', type: 'Minion', power: 2, health: 2 }]; put(g, 0, 0, 0, card('C00361_MB', 'Davy Crockett', 2, 1)); put(g, 1, 0, 0, m(5, 5)); E.combatPhase(g);
  ok(g.players[0].deck[0].power === 4, 'EN: Davy Crockett — top deck +2/+2 alla morte'); })();

// ── Batch 13 tests (generated-token cards) ──
// EO) Mary — On Reveal adds Little Lamb to hand; On Death buffs board Little Lambs +3/+3
(() => { const g = game(); const b = g.players[0].hand.length; put(g, 0, 0, 0, card('C00208_MB', 'Mary', 2, 3)); E.revealPhase(g);
  ok(g.players[0].hand.some((c) => c.name === 'Little Lamb'), 'EO: Mary aggiunge Little Lamb in mano');
  const lamb = card('X', 'Little Lamb', 1, 1); put(g, 0, 0, 1, lamb); put(g, 1, 0, 0, m(9, 9)); E.combatPhase(g);
  ok(lamb.power === 4 && lamb.maxHealth === 4, 'EO: Mary morendo dà +3/+3 ai Little Lamb'); })();

// EP) Necromancer — non-Evil discard → 2 Zombies to hand
(() => { const g = game(); g.players[0].hand = [{ code: 'K', name: 'K', type: 'Minion', mana: 2, power: 1, health: 1, alignment: 'Good' }];
  put(g, 0, 0, 0, card('C00239_MB', 'Necromancer', 3, 3)); E.revealPhase(g);
  ok(g.players[0].hand.filter((c) => c.name === 'Zombie').length === 2, 'EP: Necromancer scarta non-Evil → 2 Zombie in mano'); })();

// EQ) Necromancer — Evil discard → summon 2 Zombies on board instead
(() => { const g = game(); g.players[0].hand = [{ code: 'K', name: 'K', type: 'Minion', mana: 2, power: 1, health: 1, alignment: 'Evil' }];
  put(g, 0, 0, 0, card('C00239_MB', 'Necromancer', 3, 3)); E.revealPhase(g);
  ok(E.collectMinions(g, 0).filter((x) => x.name === 'Zombie').length === 2, 'EQ: Necromancer scarta Evil → evoca 2 Zombie'); })();

// ER) Li'l Billy Goat Gruff — immune to Defender damage + adds Billy Goat Gruff to hand
(() => { const g = game(); const billy = card('C00170_MB', "Li'l Billy", 2, 2); put(g, 0, 0, 0, billy); E.revealPhase(g);
  ok(g.players[0].hand.some((c) => c.name === 'Billy Goat Gruff' && c.mana === 5), 'ER: Li\'l Billy aggiunge Billy Goat Gruff [5] in mano');
  const def = m(5, 5, ['Defender']); put(g, 1, 0, 0, def); E.combatPhase(g);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).health === 2, 'ER: Li\'l Billy non subisce danni da nemici con Defender'); })();

// ES) Big Billy Goat Gruff — On Reveal destroys all enemies with Defender
(() => { const g = game(); put(g, 0, 0, 0, card('BIGBILLY', 'Big Billy', 8, 3)); put(g, 1, 1, 0, m(4, 9, ['Defender'])); put(g, 1, 2, 0, m(2, 2)); E.revealPhase(g);
  ok(at(g, 1, 1, 0) === null && at(g, 1, 2, 0) !== null, 'ES: Big Billy distrugge tutti i nemici con Defender'); })();

// ET) Old MacDonald — a discard shuffles 3 Pumpkins into opponent's deck (once/round)
(() => { const g = game(); put(g, 0, 0, 0, card('C00357_MB', 'Old MacDonald', 3, 3)); const before = g.players[1].deck.length;
  E.emit(g, 'onDiscard', { pid: 1, card: {} }); E.emit(g, 'onDiscard', { pid: 1, card: {} });
  ok(g.players[1].deck.filter((c) => c.code === 'PUMPKIN').length === 3 && g.players[1].deck.length === before + 3, 'ET: Old MacDonald — 3 Pumpkin nel mazzo avversario, una volta per round'); })();

// EU) Pumpkin — drawn → burns for 5 to a random own barrier, then draws next card
(() => { const g = game(); const real = { code: 'R', name: 'R', type: 'Minion', mana: 1, power: 1, health: 1 };
  g.players[0].deck = [real, { code: 'PUMPKIN', name: 'Pumpkin', mana: 0, type: 'Spell' }]; // pop takes Pumpkin first
  const b = g.players[0].hand.length; const sumBefore = g.players[0].barriers.reduce((a, x) => a + x, 0);
  E.draw(g, g.players[0]);
  ok(g.players[0].barriers.reduce((a, x) => a + x, 0) === sumBefore - 5, 'EU: Pumpkin pescata → 5 danni a una tua barriera');
  ok(g.players[0].hand.length === b + 1 && g.players[0].hand.some((c) => c.code === 'R'), 'EU: ...poi pesca la carta successiva'); })();

// ── Batch 14 tests (redirect / bounce-and-grow) ──
const ctx0 = (g, pid = 0) => ({ g, pid, rng: g.rng });

// EV) Puck — healing an enemy character deals that much damage instead
(() => { const g = game(); put(g, 1, 0, 0, card('C00231_MB', 'Puck', 2, 3)); const ally = m(2, 9); put(g, 0, 0, 1, ally); ally.health = 5;
  E.api.heal(ctx0(g, 1), { m: ally }, 3); // p1 (Puck's side) "heals" p0's minion → should damage it
  ok(ally.health === 2, 'EV: Puck trasforma la cura di un nemico in danno (5→2)'); })();

// EV2) Puck — healing an opponent's barrier deals that much damage instead
(() => { const g = game(); put(g, 1, 0, 0, card('C00231_MB', 'Puck', 2, 3)); g.players[0].barriers[0] = 30;
  E.api.heal(ctx0(g, 1), { barrier: true, pid: 0, lane: 0 }, 4);
  ok(g.players[0].barriers[0] === 26, 'EV2: Puck — cura sulla barriera nemica diventa danno (30→26)'); })();

// EW) Boitata — spell/ability damage to my barrier redirects to the opponent's barrier here
(() => { const g = game(); put(g, 0, 0, 0, card('C00180_MB', 'Boitata', 2, 3));
  const b0 = g.players[0].barriers[0], b1 = g.players[1].barriers[0];
  E.api.dealTo(ctx0(g, 1), { barrier: true, pid: 0, lane: 0 }, 4); // enemy ability hits p0 barrier
  ok(g.players[0].barriers[0] === b0 && g.players[1].barriers[0] === b1 - 4, 'EW: Boitata devia il danno da abilità sulla barriera avversaria'); })();

// EW2) Boitata — combat damage to my barrier is NOT redirected
(() => { const g = game(); put(g, 0, 0, 0, card('C00180_MB', 'Boitata', 2, 3)); put(g, 1, 0, 2, m(3, 3)); E.combatPhase(g);
  ok(g.players[0].barriers[0] === 17, 'EW2: Boitata NON devia i danni da combattimento (barriera 20→17)'); })();

// EX) Tigger — after combat returns to hand with doubled power
(() => { const g = game(); put(g, 0, 0, 0, card('C00200_MB', 'Tigger', 3, 4)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === null, 'EX: Tigger torna in mano dopo il combattimento');
  const t = g.players[0].hand.find((c) => c.name === 'Tigger');
  ok(t && t.power === 6, 'EX: ...con ⚔ raddoppiato (3→6)'); })();

// EY) Koschei — on death returns to hand with +2/+2
(() => { const g = game(); put(g, 0, 0, 0, card('C00132_MB', 'Koschei', 2, 2)); put(g, 1, 0, 0, m(9, 9)); E.combatPhase(g);
  const k = g.players[0].hand.find((c) => c.name === 'Koschei');
  ok(k && k.power === 4 && k.health === 4, 'EY: Koschei morendo torna in mano a +2/+2'); })();

// EY2) Koschei — when discarded returns to hand with +2/+2
(() => { const g = game(); const kc = { code: 'C00132_MB', name: 'Koschei', type: 'Minion', mana: 3, power: 2, health: 2 };
  g.players[0].hand.push(kc); E.api.discard(ctx0(g, 0), 0, kc);
  const k = g.players[0].hand.find((c) => c.code === 'C00132_MB');
  ok(k && k.power === 4 && k.health === 4, 'EY2: Koschei scartato torna in mano a +2/+2'); })();

// EZ) Dracula — On Reveal summons Brides [2/2] in its lane
(() => { const g = game(); put(g, 0, 0, 0, card('C00118_MC', 'Dracula', 5, 5)); E.revealPhase(g);
  ok(E.collectMinions(g, 0).some((x) => x.name === 'Brides of Dracula' && x.power === 2), 'EZ: Dracula evoca Brides [2/2] nella sua corsia'); })();

// EZ2) Dracula — returns from graveyard to hand when you discard
(() => { const g = game(); g.players[0].graveyard.push({ code: 'C00118_MC', name: 'Dracula', type: 'Minion', mana: 5, power: 5, health: 5 });
  const junk = { code: 'JUNK', name: 'Junk', type: 'Minion', mana: 1, power: 1, health: 1 }; g.players[0].hand.push(junk);
  E.api.discard(ctx0(g, 0), 0, junk);
  ok(g.players[0].hand.some((c) => c.code === 'C00118_MC') && !g.players[0].graveyard.some((c) => c.code === 'C00118_MC'), 'EZ2: Dracula torna dal cimitero alla mano quando scarti'); })();

// EZ3) Brides of Dracula — when you discard, deals 1 to enemy barrier here and gains +1 health
(() => { const g = game(); put(g, 0, 0, 0, card('C00118_MC', 'Dracula', 5, 5)); E.revealPhase(g);
  const brides = E.collectMinions(g, 0).find((x) => x.name === 'Brides of Dracula');
  const b1 = g.players[1].barriers[0]; const junk = { code: 'J2', name: 'J2', type: 'Minion', mana: 1, power: 1, health: 1 };
  g.players[0].hand.push(junk); E.api.discard(ctx0(g, 0), 0, junk);
  ok(g.players[1].barriers[0] === b1 - 1 && brides.health === 3, 'EZ3: Brides — scarti → 1 alla barriera nemica + lei prende +1♥'); })();

// FA) Magic Carpet — shifts another ally one cell along the flat 9-cell row (can cross lanes).
// Ally alone at the middle cell (lane1 slot1 = flat idx 4); after reveal it must sit at idx 3 (lane1 s0) or idx 5 (lane1 s2) — direction is Choose-One.
(() => { const g = game(); const a = m(2, 2, [], 'A', 'A'); put(g, 0, 1, 1, a); // pid0, lane1, slot1
  put(g, 0, 2, 2, card('C00269_MB', 'Magic Carpet', 1, 1)); // far corner (idx 8), won't block
  E.revealPhase(g);
  const left = at(g, 0, 1, 0) === a, right = at(g, 0, 1, 2) === a;
  ok(at(g, 0, 1, 1) !== a && (left || right), 'FA: Magic Carpet sposta un alleato di una casella (sx o dx)'); })();

// FA2) Magic Carpet — cross-lane shift: ally at a lane edge moves into the adjacent lane.
// Fill the ally's own-lane neighbors so the only free adjacent cell is in another lane.
(() => { const g = game(); const a = m(2, 2, [], 'A', 'A');
  put(g, 0, 1, 0, a);                 // idx 3 (lane1, slot0)
  put(g, 0, 1, 1, m(1, 1, [], 'F1')); // idx 4 occupied
  put(g, 0, 1, 2, m(1, 1, [], 'F2')); // idx 5 occupied → right is blocked, left (idx2 = lane0 s2) is free
  put(g, 0, 2, 2, card('C00269_MB', 'Magic Carpet', 1, 1));
  E.revealPhase(g);
  // whichever Choose-One direction: if left, A→lane0 s2; if right, A stays (blocked). Accept either but assert no crash + A still on board.
  ok(E.collectMinions(g, 0).includes(a), 'FA2: Magic Carpet — shift cross-lane senza crash (alleato resta in campo)'); })();

// FA3) Magic Carpet — a contiguous block slides as a unit (a cell held by another MOVING ally is not a blocker).
// Three allies at idx 3,4,5 (lane1 s0,s1,s2) with free cells on both sides; whatever the Choose-One direction, all 3 shift by one and stay contiguous.
(() => { const g = game(); const A = m(2, 2, [], 'A', 'A'), B = m(2, 2, [], 'B', 'B'), C = m(2, 2, [], 'C', 'C');
  put(g, 0, 1, 0, A); put(g, 0, 1, 1, B); put(g, 0, 1, 2, C);
  put(g, 0, 0, 0, card('C00269_MB', 'Magic Carpet', 1, 1)); // idx 0, far from the block, won't block
  E.revealPhase(g);
  const alive = E.collectMinions(g, 0);
  const movedLeft = at(g, 0, 0, 2) === A && at(g, 0, 1, 0) === B && at(g, 0, 1, 1) === C;   // block → idx 2,3,4
  const movedRight = at(g, 0, 1, 1) === A && at(g, 0, 1, 2) === B && at(g, 0, 2, 0) === C;   // block → idx 4,5,6
  ok([A, B, C].every((x) => alive.includes(x)) && (movedLeft || movedRight), 'FA3: Magic Carpet — blocco contiguo scorre tutto insieme (nessuno perso)'); })();

// FB) Van Helsing — before combat, adds Van Helsing's Tools to hand (once)
(() => { const g = game(); put(g, 0, 0, 0, card('C00314_MC', 'Van Helsing', 3, 4)); E.combatPhase(g);
  ok(g.players[0].hand.filter((c) => c.code === 'TOOLS').length === 1, 'FB: Van Helsing aggiunge Van Helsing\'s Tools in mano (una sola)'); })();

// FC) Garlic — stuns an enemy character
(() => { const g = game(); const foe = m(3, 3); put(g, 1, 0, 0, foe); casts(g, 0, 'GARLIC', 'Garlic');
  ok(foe.stunned >= 1, 'FC: Garlic stordisce un nemico'); })();

// FD) Holy Water — removes all abilities from an enemy (silence)
(() => { const g = game(); const foe = m(3, 3, ['Deathtouch']); put(g, 1, 0, 0, foe); casts(g, 0, 'HOLYWATER', 'Holy Water');
  ok(foe.silenced === true && foe.kw.size === 0, 'FD: Holy Water azzera le abilità di un nemico'); })();

// FE) Silver Bullet — 1 damage to an enemy barrier (no enemy minions → targets a barrier)
(() => { const g = game(); const sum = g.players[1].barriers.reduce((a, x) => a + x, 0); casts(g, 0, 'SILVERBULLET', 'Silver Bullet');
  ok(g.players[1].barriers.reduce((a, x) => a + x, 0) === sum - 1, 'FE: Silver Bullet — 1 danno a una barriera nemica'); })();

// FF) Wooden Stake — destroys a DAMAGED enemy, leaves undamaged ones
(() => { const g = game(); const dmg = m(3, 5); dmg.health = 2; put(g, 1, 0, 0, dmg); casts(g, 0, 'WOODENSTAKE', 'Wooden Stake');
  ok(at(g, 1, 0, 0) === null, 'FF: Wooden Stake distrugge un nemico danneggiato'); })();
(() => { const g = game(); const full = m(3, 5); put(g, 1, 0, 0, full); casts(g, 0, 'WOODENSTAKE', 'Wooden Stake');
  ok(at(g, 1, 0, 0) === full, 'FF2: Wooden Stake non tocca un nemico non danneggiato'); })();

// FG) Van Helsing's Tools — plays one of the four without crashing, affecting the enemy
(() => { const g = game(); const foe = m(3, 3, ['Deathtouch']); put(g, 1, 0, 0, foe); foe.health = 1;
  const b1 = g.players[1].barriers.reduce((a, x) => a + x, 0);
  casts(g, 0, 'TOOLS', 'Tools');
  const affected = foe.stunned >= 1 || foe.silenced === true || at(g, 1, 0, 0) === null || foe.health < 1 || g.players[1].barriers.reduce((a, x) => a + x, 0) < b1;
  ok(affected, 'FG: Van Helsing\'s Tools risolve uno dei quattro effetti sul nemico'); })();

// FH) Baby Bear — On Death adds Papa Bear [4/4, cost 5] to hand
(() => { const g = game(); put(g, 0, 0, 0, card('C00147_MB', 'Baby Bear', 2, 1)); put(g, 1, 0, 0, m(9, 9)); E.combatPhase(g);
  const p = g.players[0].hand.find((c) => c.code === 'PAPABEAR');
  ok(p && p.mana === 5 && p.power === 4 && p.health === 4, 'FH: Baby Bear morendo aggiunge Papa Bear [4/4] costo 5'); })();

// FH2) Papa Bear — barrier-hit deals 3; On Death adds Mama Bear [6/6, cost 7]
(() => { const g = game(); put(g, 0, 0, 0, card('PAPABEAR', 'Papa Bear', 4, 4)); const foe = m(3, 9); put(g, 1, 0, 2, foe); E.combatPhase(g);
  ok(foe.health === 6, 'FH2: Papa Bear — 3 danni al nemico che colpisce la barriera'); })();
(() => { const g = game(); put(g, 0, 0, 0, card('PAPABEAR', 'Papa Bear', 4, 4)); put(g, 1, 0, 0, m(9, 9)); E.combatPhase(g);
  const mm = g.players[0].hand.find((c) => c.code === 'MAMABEAR');
  ok(mm && mm.mana === 7 && mm.power === 6 && mm.health === 6, 'FH2b: Papa Bear morendo aggiunge Mama Bear [6/6] costo 7'); })();

// FH3) Mama Bear — destroys the enemy that damages the barrier here
(() => { const g = game(); put(g, 0, 0, 0, card('MAMABEAR', 'Mama Bear', 6, 6)); const foe = m(3, 9); put(g, 1, 0, 2, foe); E.combatPhase(g);
  ok(at(g, 1, 0, 2) === null, 'FH3: Mama Bear distrugge il nemico che colpisce la barriera'); })();

// FI) Jekyll <-> Hyde — a Jekyll left in hand becomes Hyde after combat, and back
(() => { const g = game(); g.players[0].hand.push({ code: 'C00070_MB', name: 'Jekyll', type: 'Minion', mana: 4, power: 3, health: 5 });
  E.combatPhase(g);
  const h = g.players[0].hand.find((c) => c.code === 'HYDE' || c.code === 'C00070_MB');
  ok(g.players[0].hand.some((c) => c.code === 'HYDE' && c.power === 5), 'FI: Jekyll in mano → Hyde [5/3] dopo il combattimento');
  E.combatPhase(g);
  ok(g.players[0].hand.some((c) => c.code === 'C00070_MB' && c.power === 3), 'FI2: Hyde in mano → di nuovo Jekyll [3/5]'); })();

// FJ) Impundulu — Lightning Strike added on attack is discarded next round's before-combat if unused
(() => { const g = game(); put(g, 0, 0, 0, card('C00230_MB', 'Impundulu', 3, 3)); put(g, 1, 0, 2, m(1, 9)); E.combatPhase(g);
  ok(g.players[0].hand.some((c) => c.code === 'C00060_SB' && c._impunduluTemp), 'FJ: Impundulu attacca → Lightning Strike temporanea in mano');
  E.combatPhase(g); // next round's beforeCombat should discard the unused temp card (and add a fresh one on this attack)
  const temps = g.players[0].hand.filter((c) => c.code === 'C00060_SB' && c._impunduluTemp);
  ok(temps.length === 1, 'FJ2: la Lightning Strike non usata del round prima viene scartata (ne resta solo la nuova)'); })();

// FK) Chicken Coop — first play each round draws; if BOTH players played here this round, destroy all chars here
(() => { const g = game(); g.round = 1; atLoc(g, 0, 'chicken-coop');
  const A = m(2, 2, [], 'A'), B = m(3, 3, [], 'B'); put(g, 0, 0, 0, A); put(g, 1, 0, 0, B);
  const d0 = g.players[0].hand.length;
  E.emit(g, 'onPlay', { pid: 0, lane: 0, played: A, isSpell: false });
  ok(g.players[0].hand.length === d0 + 1, 'FK: Chicken Coop — prima carta giocata qui pesca');
  ok(at(g, 0, 0, 0) === A && at(g, 1, 0, 0) === B, 'FK: ...dopo un solo giocatore nessuna distruzione');
  E.emit(g, 'onPlay', { pid: 1, lane: 0, played: B, isSpell: false });
  ok(at(g, 0, 0, 0) === null && at(g, 1, 0, 0) === null, 'FK2: Chicken Coop — entrambi giocano qui → distrugge tutti i personaggi qui'); })();

// ── Location batch L6 ──
// GA) Food — a character entering a space with Food gets +2/+2 (item consumed)
(() => { const g = game(); g.items[0][0][0] = { type: 'Food' }; E.api.summonAt({ g, rng: g.rng }, 0, { code: 'T', name: 'T', power: 1, health: 1 }, 0, 0);
  const x = at(g, 0, 0, 0); ok(x && x.power === 3 && x.health === 3 && g.items[0][0][0] === null, 'GA: Food dà +2/+2 a chi entra e viene consumato'); })();
// GB) Gingerbread Grove — each round puts a Food on an empty space here per player
(() => { const g = game(); g.round = 1; atLoc(g, 0, 'gingerbread-grove'); E.emit(g, 'onRoundStart', {});
  let n = 0; for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) if (g.items[0][p][s]) n++;
  ok(n === 2, 'GB: Gingerbread Grove — 1 Food per giocatore nella corsia'); })();
// GC) Conveyor Belt — after combat all chars here rotate one slot right
(() => { const g = game(); atLoc(g, 0, 'conveyor-belt'); const x = m(2, 9, [], 'X'); put(g, 0, 0, 0, x); E.combatPhase(g);
  ok(at(g, 0, 0, 1) === x, 'GC: Conveyor Belt — personaggio ruotato da slot0 a slot1'); })();
// GD) Wukong's Solitude — a lone character here gets +3/+3 and Defender
(() => { const g = game(); atLoc(g, 0, 'wukongs-solitude'); const x = m(2, 2, [], 'X'); put(g, 0, 0, 0, x); E.emit(g, 'beforeCombat', {});
  ok(x.power === 5 && x.health === 5 && x.kw.has('Defender'), 'GD: Wukong\'s Solitude — solo → +3/+3 + Defender'); })();
// GE) Valhalla — if your barrier here is destroyed, allies here +2 power
(() => { const g = game(); atLoc(g, 0, 'valhalla'); g.players[0].barrierDestroyed[0] = 1; const x = m(2, 2, [], 'X'); put(g, 0, 0, 0, x); E.emit(g, 'beforeCombat', {});
  ok(x.power === 4, 'GE: Valhalla — barriera distrutta → +2 power'); })();
// GF) Scales of Justice — losing here → allies here +2 power
(() => { const g = game(); atLoc(g, 0, 'scales-of-justice'); g.players[0].barriers[0] = 10; const x = m(2, 2, [], 'X'); put(g, 0, 0, 0, x); E.emit(g, 'beforeCombat', {});
  ok(x.power === 4, 'GF: Scales of Justice — stai perdendo qui → +2 power'); })();
// GG) Power Catalyst — lane full of allies → +2/+2 each
(() => { const g = game(); atLoc(g, 0, 'power-catalyst'); const a = m(1, 1, [], 'A'), b = m(1, 1, [], 'B'), c = m(1, 1, [], 'C');
  put(g, 0, 0, 0, a); put(g, 0, 0, 1, b); put(g, 0, 0, 2, c); E.emit(g, 'beforeCombat', {});
  ok(a.power === 3 && b.health === 3 && c.power === 3, 'GG: Power Catalyst — corsia piena → +2/+2'); })();
// GH) Hunting Grounds — a character that kills here gets +2 power
(() => { const g = game(); atLoc(g, 0, 'hunting-grounds'); const k = m(5, 9, [], 'K'); put(g, 0, 0, 0, k); put(g, 1, 0, 0, m(1, 3)); E.combatPhase(g);
  ok(at(g, 0, 0, 0) === k && k.power === 7, 'GH: Hunting Grounds — chi uccide qui → +2 power'); })();
// GI) The Endless Crypt — a Good ally dying here adds a Zombie to your hand
(() => { const g = game(); atLoc(g, 0, 'the-endless-crypt'); put(g, 0, 0, 0, goodAlly(2, 2)); put(g, 1, 0, 0, m(9, 9)); E.combatPhase(g);
  ok(g.players[0].hand.some((c) => c.code === 'ZOMBIE'), 'GI: The Endless Crypt — Good muore qui → Zombie in mano'); })();
// GJ) Sleepy Hollow — Evil char entering here shuffles a Pumpkin into opponent's deck
(() => { const g = game(); atLoc(g, 0, 'sleepy-hollow'); const ev = m(2, 2); ev.alignment = 'Evil'; put(g, 0, 0, 0, ev);
  const before = g.players[1].deck.filter((c) => c.code === 'PUMPKIN').length;
  E.emit(g, 'onPlay', { pid: 0, lane: 0, played: ev, isSpell: false });
  ok(g.players[1].deck.filter((c) => c.code === 'PUMPKIN').length === before + 1, 'GJ: Sleepy Hollow — Evil entra → Pumpkin nel mazzo avversario'); })();
// GK) Hundred Acre Wood — init summons Christopher Robin [5/4] here for both players
(() => { const g = game(); atLoc(g, 0, 'hundred-acre-wood'); E.emit(g, 'init', { lane: 0 });
  const cr0 = E.collectMinions(g, 0).find((x) => x.name === 'Christopher Robin');
  ok(cr0 && cr0.power === 5 && cr0.health === 4 && E.collectMinions(g, 1).some((x) => x.name === 'Christopher Robin'), 'GK: Hundred Acre Wood — Christopher Robin [5/4] per entrambi'); })();
// GL) Alchemical Fallout — ruins another location after round 4
(() => { const g = game(); atLoc(g, 0, 'alchemical-fallout'); atLoc(g, 1, 'ruins'); atLoc(g, 2, 'ruins'); g.round = 5; E.emit(g, 'onRoundStart', {});
  ok((g.locations[1] === null) !== (g.locations[2] === null), 'GL: Alchemical Fallout — dopo il round 4 rovina UNA delle altre location'); })();

// ── Location batch L7 ──
// GM) Sherwood Forest — each round summons a Merry Man [1/1] for each player
(() => { const g = game(); g.round = 1; atLoc(g, 0, 'sherwood-forest'); E.emit(g, 'onRoundStart', {});
  const mm = E.collectMinions(g, 0).concat(E.collectMinions(g, 1)).filter((x) => x.name === 'Merry Man');
  ok(mm.length === 2 && mm.every((x) => x.power === 1 && x.health === 1), 'GM: Sherwood Forest — un Merry Man [1/1] per giocatore'); })();
// GN) Simple Simon's Fair — each round a Food on a random space at each lane, per player
(() => { const g = game(); g.round = 1; atLoc(g, 0, 'simple-simons-fair'); E.emit(g, 'onRoundStart', {});
  let n = 0; for (let l = 0; l < 3; l++) for (let p = 0; p < 2; p++) for (let s = 0; s < 3; s++) if (g.items[l][p][s]) n++;
  ok(n === 6, 'GN: Simple Simon\'s Fair — 1 Food per corsia per giocatore (6 totali)'); })();
// GO) City of Thieves — you draw from the opponent's deck instead of your own
(() => { const g = game(); atLoc(g, 0, 'city-of-thieves');
  g.players[0].deck = [{ code: 'MINE', name: 'Mine', type: 'Minion', mana: 1, power: 1, health: 1 }];
  g.players[1].deck = [{ code: 'THEIRS', name: 'Theirs', type: 'Minion', mana: 1, power: 1, health: 1 }];
  E.draw(g, g.players[0]);
  ok(g.players[0].hand.some((c) => c.code === 'THEIRS') && g.players[1].deck.length === 0, 'GO: City of Thieves — peschi dal mazzo avversario'); })();
// GP) The Dollhouse — at reveal summons a 1/1 copy of a hand character for each player
(() => { const g = game(); atLoc(g, 0, 'the-dollhouse');
  g.players[0].hand = [{ code: 'HERO', name: 'Hero', type: 'Minion', mana: 4, power: 7, health: 7 }];
  g.players[1].hand = [{ code: 'HERO2', name: 'Hero2', type: 'Minion', mana: 4, power: 6, health: 6 }];
  E.emit(g, 'init', { lane: 0 });
  const c0 = E.collectMinions(g, 0).find((x) => x.name === 'Hero');
  ok(c0 && c0.power === 1 && c0.health === 1 && E.collectMinions(g, 1).some((x) => x.name === 'Hero2'), 'GP: The Dollhouse — copia 1/1 di un personaggio in mano per entrambi'); })();
// GQ) The Mad Tea Party — playing an ally here swaps it with a random character from your deck
(() => { const g = game(); atLoc(g, 0, 'the-mad-tea-party');
  g.players[0].deck = [{ code: 'DECKCHAR', name: 'DeckChar', type: 'Minion', mana: 3, power: 4, health: 4 }];
  const inst = m(2, 2, [], 'PLAYED', 'Played'); inst._card = { code: 'PLAYED', name: 'Played', type: 'Minion', mana: 2, power: 2, health: 2 };
  put(g, 0, 0, 0, inst);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 0, played: inst, isSpell: false });
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).name === 'DeckChar', 'GQ: The Mad Tea Party — il giocato è sostituito da un personaggio del mazzo');
  ok(g.players[0].deck.some((c) => c.code === 'PLAYED'), 'GQ2: ...e il giocato torna nel mazzo'); })();

// ── Location batch L8 ──
// GR) Magic Mushroom — a character played here transforms into a (random) character costing 1 more
(() => { const g = game(); atLoc(g, 0, 'magic-mushroom'); const x = m(2, 2, [], 'X', 'X'); put(g, 0, 0, 0, x);
  E.emit(g, 'onPlay', { pid: 0, lane: 0, slot: 0, played: x, isSpell: false, cost: 3 });
  // transformed in place: name changed to some real 4-cost minion (power/health differ from 2/2 in general); at minimum its identity changed
  ok(x.name !== 'X', 'GR: Magic Mushroom — il giocato si trasforma (in un personaggio di costo+1)'); })();
// GS) Mana Battery — unspent mana carries to next round
(() => { const g = game(); atLoc(g, 0, 'mana-battery'); g.round = 1;
  E.playPhase(g, 0, () => null); // play nothing this round
  ok(g.players[0]._manaCarry === 2, 'GS: Mana Battery — mana non speso (2) messo in carry');
  g.round = 2; E.playPhase(g, 0, () => null); // round-2 base = 3, +2 carry = 5, nothing spent
  ok(g.players[0].mana === 5 && g.players[0]._manaCarry === 5, 'GS2: Mana Battery — il carry si somma al round dopo (3+2=5)'); })();
// GT) Narrow Corridor — blocks a 2nd placement here the same round; a free lane doesn't
(() => { const g = game(); g.round = 2; atLoc(g, 0, 'narrow-corridor');
  const mm = m(1, 1); mm.playedRound = 2; put(g, 0, 0, 0, mm); // already played one here this round
  ok(E.laneBlocksPlay(g, 0, 0) === true, 'GT: Narrow Corridor — blocca la 2ª giocata qui nello stesso round');
  ok(E.laneBlocksPlay(g, 0, 1) === false, 'GT2: Narrow Corridor — un\'altra corsia non è bloccata'); })();
// GU) Isochronal Equilibrium — can only play here on even rounds
(() => { const g = game(); atLoc(g, 0, 'isochronal-equilibrium');
  g.round = 3; const odd = E.laneBlocksPlay(g, 0, 0);
  g.round = 4; const even = E.laneBlocksPlay(g, 0, 0);
  ok(odd === true && even === false, 'GU: Isochronal Equilibrium — bloccata nei round dispari, libera nei pari'); })();

// GV) Turning Point — reverses slot resolution order (right→left), observable via attack ordering.
// Setup: pid0 slot0 = Grendel (onAttack: 1 to all other chars + both barriers), pid0 slot1 = X [4/1]; pid1 empty.
// Left→right: Grendel (slot0) attacks first, its onAttack kills X before X can swing → pid1 barrier = 20 -1(onAttack) -5(Grendel) = 14.
// Right→left: X (slot1) swings first (4 to barrier), THEN Grendel → 20 -4 -1 -5 = 10.
(() => {
  const mk = (slug) => { const g = game(); if (slug) atLoc(g, 0, slug); put(g, 0, 0, 0, card('C00139_MB', 'Grendel', 5, 9)); put(g, 0, 0, 1, m(4, 1, [], 'X')); E.combatPhase(g); return g.players[1].barriers[0]; };
  const normal = mk(null), reversed = mk('turning-point');
  ok(normal === 14, `GV: ordine normale sx→dx (barriera ${normal}, atteso 14)`);
  ok(reversed === 10, `GV2: Turning Point inverte l'ordine dx→sx (barriera ${reversed}, atteso 10)`); })();

// ── Priority / simultaneous hidden reveal ──
// HA) Forbidden Knowledge example: P0 plays "Destroy ALL characters", P1 plays a minion.
// Both plan vs the same pre-reveal board; whoever has PRIORITY reveals first.
// P0 priority → FK resolves first (board empty) then P1's minion lands → minion SURVIVES.
// P1 priority → P1's minion lands first, then FK destroys it → board EMPTY.
(() => {
  const fk = { code: 'C00234_SB', name: 'Forbidden Knowledge', type: 'Spell', mana: 1 };
  const minionCard = { code: 'MIN', name: 'Minion', type: 'Minion', mana: 1, power: 3, health: 3 };
  // an agent that plays its single affordable card into lane 0, slot 0
  const oneShot = (g, pid) => { const p = g.players[pid]; for (let h = 0; h < p.hand.length; h++) if (E.effectiveCost(g, pid, p.hand[h]) <= p.mana) return { handIndex: h, lane: 0, slot: 0 }; return null; };
  const run = (prio) => {
    const g = game(); g.round = 3;
    g.players[0].hand = [fk]; g.players[1].hand = [minionCard];
    const p0 = E.planActions(g, 0, oneShot, 5), p1 = E.planActions(g, 1, oneShot, 5);
    E.resolvePlayer(g, prio, prio === 0 ? p0.actions : p1.actions);
    E.resolvePlayer(g, 1 - prio, (1 - prio) === 0 ? p0.actions : p1.actions);
    return at(g, 1, 0, 0); // P1's minion at lane 0, slot 0
  };
  ok(run(0) !== null, 'HA: P0 ha priority → Forbidden Knowledge risolve prima, il minion avversario sopravvive');
  ok(run(1) === null, 'HA2: P1 ha priority → il minion cala prima, Forbidden Knowledge lo distrugge'); })();

// ── Mulligan ──
// HB) discard a subset once → redraw that many (can't hit the set-aside cards) → tossed go back into the deck
(() => { const g = game();
  const A = { code: 'A', name: 'A', type: 'Minion', mana: 1, power: 1, health: 1 };
  const B = { code: 'B', name: 'B', type: 'Minion', mana: 1, power: 1, health: 1 };
  const C = { code: 'C', name: 'C', type: 'Minion', mana: 1, power: 1, health: 1 };
  const D = { code: 'D', name: 'D', type: 'Minion', mana: 1, power: 1, health: 1 };
  const R1 = { code: 'R1', name: 'R1', type: 'Minion', mana: 1, power: 1, health: 1 };
  const R2 = { code: 'R2', name: 'R2', type: 'Minion', mana: 1, power: 1, health: 1 };
  g.players[0].hand = [A, B, C, D];
  g.players[0].deck = [R2, R1]; // draw pops from the end → R1 then R2
  E.mulligan(g, 0, (hand) => [A, B]); // toss A and B
  const h = g.players[0].hand;
  ok(h.length === 4, 'HB: dopo il mulligan la mano resta di 4');
  ok(!h.includes(A) && !h.includes(B), 'HB2: le carte scartate NON rientrano col ripescaggio');
  ok(h.includes(R1) && h.includes(R2), 'HB3: i rimpiazzi vengono dal mazzo');
  ok(g.players[0].deck.includes(A) && g.players[0].deck.includes(B), 'HB4: le scartate tornano nel mazzo'); })();
// HC) a COPY of a discarded card CAN be drawn in the mulligan
(() => { const g = game();
  const A = { code: 'A', name: 'A', type: 'Minion', mana: 1, power: 1, health: 1 };
  const Acopy = { code: 'A', name: 'A', type: 'Minion', mana: 1, power: 1, health: 1 };
  g.players[0].hand = [A, { code: 'K', name: 'K', type: 'Minion', mana: 1, power: 1, health: 1 }];
  g.players[0].deck = [Acopy]; // only a copy of A to draw
  E.mulligan(g, 0, () => [A]);
  ok(g.players[0].hand.includes(Acopy), 'HC: una COPIA di una carta scartata può essere pescata'); })();

// HD) Max hand = 10 — drawing with a full hand discards the excess card (to graveyard)
(() => { const g = game();
  g.players[0].hand = Array.from({ length: 10 }, (_, i) => ({ code: 'H' + i, name: 'H' + i, type: 'Minion', mana: 1, power: 1, health: 1 }));
  const extra = { code: 'EX', name: 'EX', type: 'Minion', mana: 1, power: 1, health: 1 };
  g.players[0].deck = [extra];
  const gyBefore = g.players[0].graveyard.length;
  E.draw(g, g.players[0]);
  ok(g.players[0].hand.length === 10 && !g.players[0].hand.some((c) => c.code === 'EX'), 'HD: mano piena (10) → la pescata in più non entra');
  ok(g.players[0].graveyard.length === gyBefore + 1 && g.players[0].graveyard.some((c) => c.code === 'EX'), 'HD2: la pescata in eccesso viene scartata'); })();
// HE) generated cards also respect the cap (Mary's Little Lamb can't exceed 10)
(() => { const g = game();
  g.players[0].hand = Array.from({ length: 10 }, (_, i) => ({ code: 'H' + i, name: 'H' + i, type: 'Minion', mana: 1, power: 1, health: 1 }));
  E.api.addCustomCard({ g, rng: g.rng }, 0, { code: 'LITTLE_LAMB', name: 'Little Lamb', mana: 1, type: 'Minion', power: 1, health: 1 });
  ok(g.players[0].hand.length === 10 && !g.players[0].hand.some((c) => c.code === 'LITTLE_LAMB'), 'HE: anche le carte generate rispettano il tetto di 10'); })();

// HF) Fatigue — empty deck: each draw deals escalating damage (1, then 2, then 3) to ALL your barriers
(() => { const g = game(); g.players[0].deck = []; g.players[0].barriers = [20, 20, 20];
  E.draw(g, g.players[0]); ok(g.players[0].barriers.every((b) => b === 19), 'HF: 1ª pesca a vuoto → -1 a tutte le barriere');
  E.draw(g, g.players[0]); ok(g.players[0].barriers.every((b) => b === 17), 'HF2: 2ª → -2 a tutte (17)');
  E.draw(g, g.players[0]); ok(g.players[0].barriers.every((b) => b === 14), 'HF3: 3ª → -3 a tutte (14)'); })();
// HG) Fatigue eventually loses the game (deck-out always resolves — no infinite stall)
(() => { const g = game(); g.players[0].deck = [];
  for (let i = 0; i < 20 && g.winner === null; i++) E.draw(g, g.players[0]);
  ok(g.winner === 1, 'HG: pescare a vuoto porta prima o poi alla sconfitta (vince l\'avversario)'); })();

// HH) Random spell generation never produces a LEGENDARY spell (Legion of the Dead / Mirror Mirror)
(() => { const g = game(); let legendary = false;
  for (let i = 0; i < 400; i++) { g.players[0].hand = []; E.api.addRandomCard({ g, rng: g.rng }, 0, 'Spell'); const c = g.players[0].hand[0]; if (c && c.rarity === 'Legendary') legendary = true; }
  ok(!legendary, 'HH: la generazione random di spell non produce mai spell leggendarie'); })();

// ── Legendary Powers (fire at game start) ──
(() => {
  const pool = E.loadMinions ? E.loadCards() : E.loadCards();
  const norm = (s) => String(s).replace(/&#x27;|&#39;/g, "'").toLowerCase().replace(/[^a-z0-9]/g, '');
  const deckWith = (legName) => { const leg = pool.find((c) => norm(c.name) === norm(legName)); const n12 = pool.filter((c) => c.rarity !== 'Legendary').slice(0, 12); const d = []; for (const c of n12) d.push({ ...c }, { ...c }); d.push({ ...leg }); return d; };
  const handHas = (g, nm) => g.players[0].hand.some((c) => norm(c.name) === norm(nm));
  const boardCount = (g, nm) => { let n = 0; for (let l = 0; l < 3; l++) for (let s = 0; s < 3; s++) { const m = g.board[l][0][s]; if (m && norm(m.name) === norm(nm)) n++; } return n; };
  // IA) King Arthur → Defense Matrix in hand at game start
  let g = E.newGame(deckWith('King Arthur'), deckWith('Merlin'), E.makeRng(5));
  ok(handHas(g, 'Defense Matrix'), 'IA: King Arthur — Game Start aggiunge Defense Matrix in mano');
  // IB) Three Not So Little Pigs → a Little Pig in each of the 3 lanes
  g = E.newGame(deckWith('Three Not So Little Pigs'), deckWith('Merlin'), E.makeRng(5));
  ok(boardCount(g, 'Little Pig') === 3, 'IB: Three Not So Little Pigs — un Little Pig in ogni corsia a inizio partita');
  // IC) Legion of the Dead → a Zombie summoned at game start
  g = E.newGame(deckWith('Legion of the Dead'), deckWith('Merlin'), E.makeRng(5));
  ok(boardCount(g, 'Zombie') === 1, 'IC: Legion of the Dead — un Zombie in campo a inizio partita');
})();

// J) Van Helsing's Tools — the tool AND target are chosen by lookahead-through-combat, not at random
(() => {
  // J1: a big DAMAGED enemy with no blocker → Wooden Stake destroys the biggest threat
  let g = game();
  const hurt = m(8, 9); hurt.health = 2; put(g, 1, 0, 0, hurt);
  let r = E.api.bestToolPlay({ g, pid: 0, api: E.api, rng: g.rng });
  ok(r && r.tool === 'WOODENSTAKE' && r.lane === 0 && r.slot === 0, 'J1: Wooden Stake sul bestione danneggiato');
  // J2: a big HEALTHY attacker across from my small minion → Garlic stuns it (denies the swing; boardValue alone can't see this)
  g = game();
  put(g, 1, 0, 0, m(6, 6)); put(g, 0, 0, 0, m(2, 2));
  r = E.api.bestToolPlay({ g, pid: 0, api: E.api, rng: g.rng });
  ok(r && r.tool === 'GARLIC', 'J2: Garlic (stun) contro il picchiatore sano');
  // J3: no enemy on board → falls back to a barrier chip, no crash
  g = game();
  r = E.api.bestToolPlay({ g, pid: 0, api: E.api, rng: g.rng });
  ok(r && r.tool === 'SILVERBULLET' && r.barrier, 'J3: nessun nemico → chip sulla barriera');
  // J4: the PLAY decision is combat-aware → greedy actually PLAYS Tools when the best use is a stun
  //     (without this, static boardValue rates a stun ~0 and greedy passes — the chooser fix would be moot)
  g = game();
  put(g, 1, 0, 0, m(6, 6)); put(g, 0, 0, 0, m(2, 2));
  g.players[0].hand = [{ code: 'TOOLS', name: "Van Helsing's Tools", mana: 0, type: 'Spell' }];
  g.players[0].mana = 10;
  ok(E.greedyAgent(g, 0) !== null, 'J4: greedy gioca i Tools quando il miglior uso è uno stun');
})();

// K) Holy Water (silence) disables ongoing CODE-checked auras — e.g. Count Orlok's Rebirth suppression.
//    A silenced aura-source must stop counting (anyAlive/laneHasCode now skip silenced minions).
(() => {
  function rebirthSurvives(silenceOrlok) {
    const g = game();
    const mine = m(1, 1); mine.kw = new Set(['Rebirth']); put(g, 0, 0, 0, mine); // 1/1 Rebirth, dies this combat
    put(g, 1, 0, 0, m(3, 3));                                                      // enemy across kills it
    const orlok = E.mkMinion({ code: 'C00262_MB', name: 'Count Orlok', power: 3, health: 3, keywords: [], ability: '' });
    if (silenceOrlok) orlok.silenced = true;
    put(g, 1, 1, 0, orlok);                                                        // Orlok elsewhere
    E.combatPhase(g);
    const after = at(g, 0, 0, 0);
    return after && after.health === 1; // revived in place at 1
  }
  ok(!rebirthSurvives(false), 'K1: Orlok attivo → Rebirth soppresso (il minion muore)');
  ok(rebirthSurvives(true), 'K2: Orlok silenziato (Holy Water) → aura spenta, Rebirth funziona');
})();

// L) Critical subset de-randomized: damage/destroy/stun now pick a sensible target (not a random one)
(() => {
  const spell = (code) => ({ code, name: code, mana: 0, type: 'Spell' });
  // L1: Obliterate (10 mana, 9 dmg) hits the LOWEST enemy barrier, never a minion (poor value on one minion)
  let g = game(); put(g, 1, 0, 0, m(8, 8)); g.players[1].barriers[2] = 12; // lane 2 is the lowest barrier
  E.castSpell(g, 0, spell('C00190_SB'), 0, 0);
  ok(g.players[1].barriers[2] === 3 && at(g, 1, 0, 0) && at(g, 1, 0, 0).health === 8, 'L1: Obliterate colpisce la barriera nemica più bassa, non un minion');
  // L2: Destroy picks the biggest enemy, spares my minion
  g = game(); put(g, 1, 0, 0, m(2, 2)); put(g, 1, 1, 0, m(7, 7)); put(g, 0, 2, 0, m(4, 4));
  E.castSpell(g, 0, spell('C00028_SB'), 0, 0);
  ok(!at(g, 1, 1, 0) && at(g, 0, 2, 0), 'L2: destroy colpisce il 7/7 nemico, non il proprio 4/4');
  // L3: Stun hits the attacker across my small minion
  g = game(); put(g, 1, 0, 0, m(6, 6)); put(g, 0, 0, 0, m(2, 2));
  E.castSpell(g, 0, spell('C00124_SB'), 0, 0);
  ok(at(g, 1, 0, 0) && at(g, 1, 0, 0).stunned, 'L3: stun colpisce il picchiatore nemico');
})();

// M) Buff / shield / heal always target YOUR side (random could buff or shield the ENEMY)
(() => {
  const spell = (code) => ({ code, name: code, mana: 0, type: 'Spell' });
  // M1: buff +4/+4 lands on my minion, never the enemy
  let g = game(); put(g, 0, 0, 0, m(2, 2)); put(g, 1, 1, 0, m(5, 5));
  E.castSpell(g, 0, spell('C00085_SB'), 0, 0);
  ok(at(g, 0, 0, 0).power === 6 && at(g, 1, 1, 0).power === 5, 'M1: buff +4/+4 sul proprio minion, non sul nemico');
  // M2: Shield goes to my minion (combat-aware: shields the one that then survives)
  g = game(); put(g, 0, 0, 0, m(3, 3)); put(g, 0, 1, 0, m(3, 3));
  E.castSpell(g, 0, spell('C00062_SB'), 0, 0);
  ok(at(g, 0, 0, 0).shield === true && !at(g, 0, 1, 0).shield, 'M2: Shield sul proprio minion, non sul nemico');
})();

// N) More de-randomized spells: offensive & Choose-One pick sensibly (card says "an enemy/ally/any" = you choose)
(() => {
  const A = require('./abilities');
  const spell = (code) => ({ code, name: code, mana: 0, type: 'Spell' });
  // N1: Searing Light kills the chosen enemy AND heals YOUR barrier in that lane
  let g = game(); put(g, 1, 1, 0, m(4, 4)); g.players[0].barriers[1] = 12;
  E.castSpell(g, 0, spell('C00026_SB'), 0, 0);
  ok((!at(g, 1, 1, 0) || at(g, 1, 1, 0).health <= 0) && g.players[0].barriers[1] === 16, 'N1: Searing Light uccide il nemico e cura la propria barriera');
  // N2: Stroke of Midnight bounces the big enemy (tempo), not my own minion
  g = game(); put(g, 1, 0, 0, m(7, 7)); put(g, 0, 1, 0, m(2, 2));
  E.castSpell(g, 0, spell('C00205_SB'), 0, 0);
  ok(!at(g, 1, 0, 0) && at(g, 0, 1, 0), 'N2: Stroke of Midnight rimbalza il nemico 7/7, non il mio 2/2');
  // N3: Frog Prince (Choose One) picks a mode — exactly one stat goes +3, not random
  g = game(); const frog = m(2, 2); put(g, 0, 0, 0, frog);
  A.ABILITIES['C00264_MB'].onReveal({ g, pid: 0, api: E.api, rng: g.rng, self: frog, lane: 0, slot: 0 });
  ok((frog.power === 5 && frog.health === 2) || (frog.power === 2 && frog.health === 5), 'N3: Frog Prince sceglie una modalità (+3⚔ oppure +3♥)');
})();

// O) Locations completed from the game data: item types (Cookie/Gold Coin) + The Honey Tree buff-doubling
(() => {
  // O1: Cookie item → a character entering the space gets +1/+1
  let g = game(); g.items[0][0][0] = { type: 'Cookie' };
  E.api.summonAt({ g, pid: 0, api: E.api, rng: g.rng }, 0, { name: 'Tok', power: 1, health: 1 }, 0, 0);
  ok(at(g, 0, 0, 0) && at(g, 0, 0, 0).power === 2 && at(g, 0, 0, 0).health === 2, 'O1: Cookie dà +1/+1 a chi entra');
  // O2: Gold Coin item → owner gets +1 mana next round
  g = game(); g.items[0][0][0] = { type: 'GoldCoin' }; g.players[0].manaBonusNext = 0;
  E.api.summonAt({ g, pid: 0, api: E.api, rng: g.rng }, 0, { name: 'Tok', power: 1, health: 1 }, 0, 0);
  ok(g.players[0].manaBonusNext === 1, 'O2: Gold Coin dà +1 mana il round dopo');
  // O3: The Honey Tree doubles buffs to characters there
  g = game(); g.locations[0] = { slug: 'the-honey-tree' }; const h = m(2, 2); put(g, 0, 0, 0, h);
  E.api.buff({ g, pid: 0, api: E.api, rng: g.rng }, h, 1, 1);
  ok(h.power === 4 && h.health === 4, 'O3: The Honey Tree raddoppia i buff (+1/+1 → +2/+2)');
})();

console.log(`\n${pass} passati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
