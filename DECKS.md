# Origins TCG — deck grind results

_Run #25 · 875 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 59% — Legion of the Dead  _(Island 2, schooled 57%→64%)_
Big Bad Wolf, Boitata, Burning Oil, Cockatrice, Ellen Trechend, Esmeralda, Jack, Little John, Little Miss Muffet, Moriarty, Stroke of Midnight, White Queen
_school swaps: Eeyore → Burning Oil_

### 55% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 54%→71%)_
Ali Baba, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Glinda, Huck Finn, Jabberwock, Red Knight, Stroke of Midnight, Underworld Flare
_school swaps: Galahad → Underworld Flare; Li'l Billy Goat Gruff → Glinda; Bagheera → Huck Finn_

### 54% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 51% — Robin Hood  _(Island 4)_
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

### 43% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

### 40% — Dracula  _(Island 1, schooled 61%→64%)_
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Impundulu, Jack, King Shahryar, Puck, Queen Guinevere, Roo, Stroke of Midnight, White Queen
_school swaps: Three Not So Little Pigs → Dracula_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **71%** _(sim 67%)_ — Island 2
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **67%** _(sim 58%)_ — Island 3
- **67%** _(sim 63%)_ — Legion Rumble (CC)
- **62%** _(raw — no cal data)_ — Island 4
- **61%** _(sim 68%)_ — Island 1
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **58%** _(sim 65%)_ — Pigs Beatdown (CC)
- **57%** _(sim 53%)_ — Legion Control (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **51%** _(sim 21%)_ — Wicked Stepmother (CC)
- **49%** _(sim 40%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 54%)_ — Pigs Aggro (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 27%)_ — Dorothy Move (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **43%** _(sim 51%)_ — Pigs Grendel (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **38%** _(sim 46%)_ — Pigs Ramp (CC)
- **35%** _(sim 36%)_ — King Arthur Midrange (CC)
- **33%** _(sim 40%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Impundulu, Jack, King Shahryar, Puck, Queen Guinevere, Roo, Stroke of Midnight, White Queen

### Island 2 — Legion of the Dead
Big Bad Wolf, Boitata, Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Jack, Little John, Little Miss Muffet, Moriarty, Stroke of Midnight, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (7), Boitata (6), Count Orlok (6), Dark Omen (5), Li'l Billy Goat Gruff (5), Bagheera (4), Bass Reeves (4), Jabberwock (4), Stroke of Midnight (4), Forbidden Knowledge (4), Obliterate (4), Watson (4), Ali Baba (3), Bullseye (3), Galahad (3)
