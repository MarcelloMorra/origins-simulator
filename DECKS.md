# Origins TCG — deck grind results

_Run #3 · 121 cumulative generations across 3 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 59% — Three Not So Little Pigs  _(Island 1, schooled 50%→71%)_
Asanbosam, Beast, Bridge Troll, Bullseye, Count Orlok, Itsy Bitsy Spider, Jekyll, Li'l Billy Goat Gruff, Little John, Morgiana, Reinforcements, The Green Knight
_school swaps: Stroke of Midnight → Count Orlok; Sandman → The Green Knight_

### 55% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 71%→79%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Heroic Charge, Jabberwock, Red Knight, Stroke of Midnight
_school swaps: Li'l Billy Goat Gruff → Heroic Charge_

### 54% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 64%→68%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Golden Egg, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Galahad → Golden Egg_

### 49% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 45% — Legion of the Dead  _(Island 2, schooled 68%→79%)_
Beast, Bridge Troll, Card Soldier, Cockatrice, Frank's Monster, Frog Prince, Gargoyle, Little Miss Muffet, Mothman, Quasimodo, Stroke of Midnight, Thumbelina
_school swaps: Eeyore → Card Soldier_

### 34% — Three Not So Little Pigs  _(Pigs Orlok Control (CC), schooled 43%→50%)_
Balor, Blue Knight, Boogeyman, Fairy Godmother, Forbidden Knowledge, Gargoyle, Jabberwock, Morgiana, Moriarty, Obliterate, Rumple, Watson
_school swaps: Count Orlok → Fairy Godmother_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **66%** _(sim 63%)_ — Island 2
- **63%** _(sim 70%)_ — Pigs Tempo (CC)
- **61%** _(sim 68%)_ — Island 1
- **58%** _(sim 66%)_ — Pigs Beatdown (CC)
- **58%** _(sim 55%)_ — Legion Control (CC)
- **55%** _(sim 45%)_ — Island 3
- **53%** _(sim 23%)_ — Wicked Stepmother (CC)
- **52%** _(sim 49%)_ — Legion Rumble (CC)
- **50%** _(sim 58%)_ — Pigs Orlok Control (CC)
- **50%** _(sim 41%)_ — Van Helsing Midrange (CC)
- **50%** _(sim 47%)_ — Legion Midrange (CC)
- **49%** _(sim 32%)_ — Dorothy Move (CC)
- **48%** _(sim 56%)_ — Pigs Aggro (CC)
- **48%** _(sim 56%)_ — Pigs Midnight (CC)
- **46%** _(sim 36%)_ — Van Helsing Control (CC)
- **44%** _(sim 41%)_ — Legion Grendel (CC)
- **43%** _(sim 44%)_ — King Arthur Midrange (CC)
- **43%** _(sim 40%)_ — Legion Spellbook (CC)
- **41%** _(sim 32%)_ — Van Helsing Spellbook (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **38%** _(sim 45%)_ — Pigs Grendel (CC)
- **33%** _(sim 41%)_ — Pigs Swarm (CC)
- **31%** _(sim 39%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Beast, Bridge Troll, Bullseye, Itsy Bitsy Spider, Jekyll, Li'l Billy Goat Gruff, Little John, Morgiana, Reinforcements, Sandman, Stroke of Midnight

### Island 2 — Legion of the Dead
Beast, Bridge Troll, Cockatrice, Eeyore, Frank's Monster, Frog Prince, Gargoyle, Little Miss Muffet, Mothman, Quasimodo, Stroke of Midnight, Thumbelina

### Island 3 — Van Helsing
Baba Yaga, Billy, Blue Knight, Esmeralda, Fairy Godmother, Golden Egg, Grendel, Lancelot, Roo, Stroke of Midnight, Three Blind Mice, Trash for Treasure

## Card strength signal (appearances in the top-half decks)

Li'l Billy Goat Gruff (6), Dark Omen (5), Don Quixote (5), Jabberwock (5), Bridge Troll (5), Obliterate (5), Watson (5), Bagheera (4), Bass Reeves (4), Bullseye (4), Stroke of Midnight (4), Gargoyle (4), Boogeyman (4), Count Orlok (4), Forbidden Knowledge (4)
