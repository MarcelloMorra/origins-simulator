# Origins TCG — deck grind results

_Run #15 · 538 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 74% — Three Not So Little Pigs  _(Island 1, schooled 71%→82%)_
Bandersnatch, Banshee, Bridge Troll, Cowardly Lion, Don Quixote, Esmeralda, Jabberwock, Mothman, Reinforcements, Scarecrow, Thumbelina, White Queen
_school swaps: Hare → Bandersnatch_

### 60% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 51% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 64%→75%)_
Ali Baba, Bagheera, Bass Reeves, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Magic Carpet, Red Knight, Sinbad, Stroke of Midnight
_school swaps: Bullseye → Magic Carpet; Dark Omen → Sinbad_

### 41% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 57%→68%)_
Axe Throw, Bagheera, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Queen of the Night, Shield Maiden, Thumbelina
_school swaps: Ali Baba → Queen of the Night; Bass Reeves → Shield Maiden_

### 36% — Legion of the Dead  _(Island 2)_
Banshee, Beast, Bigfoot, Bridge Troll, Frog Prince, Itsy Bitsy Spider, Little John, Morgiana, Reinforcements, Rumple, Sinbad, Stroke of Midnight

### 31% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **76%** _(sim 66%)_ — Island 3
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **64%** _(sim 61%)_ — Island 2
- **64%** _(sim 72%)_ — Island 1
- **61%** _(sim 58%)_ — Legion Control (CC)
- **60%** _(sim 57%)_ — Legion Midrange (CC)
- **60%** _(raw — no cal data)_ — Island 4
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **59%** _(sim 66%)_ — Pigs Beatdown (CC)
- **53%** _(sim 43%)_ — Van Helsing Spellbook (CC)
- **53%** _(sim 43%)_ — Van Helsing Midrange (CC)
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **50%** _(sim 58%)_ — Pigs Aggro (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **48%** _(sim 55%)_ — Pigs Swarm (CC)
- **47%** _(sim 54%)_ — Pigs Grendel (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 28%)_ — Dorothy Move (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **41%** _(sim 49%)_ — Pigs Midnight (CC)
- **39%** _(sim 40%)_ — King Arthur Midrange (CC)
- **38%** _(sim 46%)_ — Pigs Ramp (CC)
- **35%** _(sim 42%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Banshee, Bridge Troll, Cowardly Lion, Don Quixote, Esmeralda, Hare, Jabberwock, Mothman, Reinforcements, Scarecrow, Thumbelina, White Queen

### Island 2 — Legion of the Dead
Banshee, Beast, Bigfoot, Bridge Troll, Frog Prince, Itsy Bitsy Spider, Little John, Morgiana, Reinforcements, Rumple, Sinbad, Stroke of Midnight

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Baloo, Basilisk, Bass Reeves, Cockatrice, Esmeralda, Fairy Godmother, Golden Egg, Huck Finn, Quasimodo, Reinforcements, Thumbelina, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (5), Count Orlok (5), Forbidden Knowledge (5), Obliterate (5), Bagheera (4), Bass Reeves (4), Galahad (4), Jabberwock (4), Li'l Billy Goat Gruff (4), Bridge Troll (4), Scarecrow (4), Reinforcements (4), Boitata (4), Watson (4), Ali Baba (3)
