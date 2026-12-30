# Origins TCG — deck grind results

_Run #27 · 943 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 56% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 61%→86%)_
Ali Baba, Bagheera, Bass Reeves, Billy, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Stroke of Midnight
_school swaps: Red Knight → Billy_

### 55% — Three Not So Little Pigs  _(Island 1, schooled 64%→86%)_
Barry, Basilisk, Big Bad Wolf, Captain Ahab, Count Orlok, Don Quixote, Heroic Charge, Obliterate, Pied Piper, Reinforcements, Roo, Stroke of Midnight
_school swaps: Toto → Heroic Charge; Shahrazad → Captain Ahab; Jabberwock → Basilisk_

### 51% — Legion of the Dead  _(Island 2)_
Baba Yaga, Big Bad Wolf, Esmeralda, Grendel, Huck Finn, Jill, Lancelot, Pied Piper, Piglet, Quasimodo, Toto, White Queen

### 46% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 43%→75%)_
Ali Baba, Axe Throw, Bagheera, Beast, Bullseye, Don Quixote, El Charro Negro, Flying Monkey, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Galahad → Sandman; Bass Reeves → Jekyll; Sandman → El Charro Negro; Jekyll → Flying Monkey_

### 44% — Robin Hood  _(Island 4)_
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

### 34% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **70%** _(sim 77%)_ — Pigs Tempo (CC)
- **68%** _(sim 64%)_ — Island 2
- **67%** _(sim 58%)_ — Island 3
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **64%** _(raw — no cal data)_ — Island 4
- **61%** _(sim 58%)_ — Legion Grendel (CC)
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **59%** _(sim 55%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **57%** _(sim 48%)_ — Van Helsing Spellbook (CC)
- **57%** _(sim 64%)_ — Island 1
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **50%** _(sim 58%)_ — Pigs Grendel (CC)
- **49%** _(sim 40%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **48%** _(sim 55%)_ — Pigs Swarm (CC)
- **46%** _(sim 28%)_ — Dorothy Move (CC)
- **45%** _(sim 36%)_ — Van Helsing Control (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **42%** _(sim 50%)_ — Pigs Ramp (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **37%** _(sim 38%)_ — King Arthur Midrange (CC)
- **33%** _(sim 40%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Barry, Big Bad Wolf, Count Orlok, Don Quixote, Jabberwock, Obliterate, Pied Piper, Reinforcements, Roo, Shahrazad, Stroke of Midnight, Toto

### Island 2 — Legion of the Dead
Baba Yaga, Big Bad Wolf, Esmeralda, Grendel, Huck Finn, Jill, Lancelot, Pied Piper, Piglet, Quasimodo, Toto, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

## Card strength signal (appearances in the top-half decks)

Count Orlok (8), Obliterate (7), Don Quixote (6), Jabberwock (6), Dark Omen (5), Boitata (5), Forbidden Knowledge (5), Watson (5), Bagheera (4), Gargoyle (4), Ali Baba (3), Bass Reeves (3), Li'l Billy Goat Gruff (3), Stroke of Midnight (3), Roo (3)
