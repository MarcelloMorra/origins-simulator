# Origins TCG — deck grind results

_Run #5 · 204 cumulative generations across 3 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 66% — Three Not So Little Pigs  _(Pigs Tempo (CC))_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight

### 57% — Three Not So Little Pigs  _(Island 1, schooled 68%→79%)_
Captain Ahab, Cockatrice, Count Orlok, Don Quixote, Eeyore, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight
_school swaps: Esmeralda → Captain Ahab_

### 45% — Three Not So Little Pigs  _(Pigs Aggro (CC), schooled 71%→79%)_
Bullseye, Don Quixote, Galahad, Imhotep, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson
_school swaps: Dark Omen → Imhotep_

### 44% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 50%→71%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Bridge Troll, Bullseye, Don Quixote, Galahad, Lancelot, Li'l Billy Goat Gruff, Piglet, Thumbelina
_school swaps: Beast → Piglet; Humpty → Bridge Troll_

### 41% — Three Not So Little Pigs  _(Pigs Midnight (CC))_
Balor, Boogeyman, Dark Omen, Flying Monkey, Golden Egg, Grendel, Jabberwock, Morgiana, Poison Apple, Scarecrow, Stroke of Midnight, Wicked Witch of the West

### 35% — Three Not So Little Pigs  _(Pigs Orlok Control (CC), schooled 36%→64%)_
Blue Knight, Boogeyman, Count Orlok, Eeyore's Tail, Forbidden Knowledge, Gargoyle, Jabberwock, Magic Carpet, Morgiana, Moriarty, Obliterate, Watson
_school swaps: Rumple → Eeyore's Tail; Balor → Magic Carpet_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **66%** _(sim 74%)_ — Island 1
- **63%** _(sim 70%)_ — Pigs Tempo (CC)
- **60%** _(sim 51%)_ — Island 3
- **59%** _(sim 56%)_ — Island 2
- **57%** _(sim 65%)_ — Pigs Beatdown (CC)
- **56%** _(sim 26%)_ — Wicked Stepmother (CC)
- **56%** _(sim 52%)_ — Legion Control (CC)
- **51%** _(sim 59%)_ — Pigs Aggro (CC)
- **51%** _(sim 42%)_ — Van Helsing Midrange (CC)
- **51%** _(sim 48%)_ — Legion Rumble (CC)
- **50%** _(sim 47%)_ — Legion Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **49%** _(sim 57%)_ — Pigs Midnight (CC)
- **47%** _(sim 30%)_ — Dorothy Move (CC)
- **44%** _(sim 45%)_ — King Arthur Midrange (CC)
- **43%** _(sim 34%)_ — Van Helsing Control (CC)
- **43%** _(sim 40%)_ — Legion Grendel (CC)
- **42%** _(sim 39%)_ — Legion Spellbook (CC)
- **41%** _(sim 32%)_ — Van Helsing Spellbook (CC)
- **38%** _(sim 45%)_ — Pigs Grendel (CC)
- **38%** _(sim 45%)_ — Pigs Ramp (CC)
- **33%** _(sim 41%)_ — Pigs Orlok (CC)
- **33%** _(sim 41%)_ — Pigs Swarm (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Cockatrice, Count Orlok, Don Quixote, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight

### Island 2 — Legion of the Dead
Asanbosam, Beast, Billy, Boitata, Christopher Robin, Cowardly Lion, Don Quixote, Itsy Bitsy Spider, Jabberwock, Scarecrow, Thumbelina, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Frank's Monster, Huck Finn, Marian, Mind Palace, Paul Bunyan, Puck, Reinforcements, Roo, Toto, Watson

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Count Orlok (6), Jabberwock (6), Watson (6), Dark Omen (5), Obliterate (5), Bagheera (4), Li'l Billy Goat Gruff (4), Scarecrow (4), Forbidden Knowledge (4), Boitata (4), Stroke of Midnight (3), Paul Bunyan (3), Golden Egg (3), Ali Baba (3)
