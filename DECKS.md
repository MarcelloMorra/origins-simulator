# Origins TCG — deck grind results

_Run #31 · 1058 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 65% — Three Not So Little Pigs  _(Island 2, schooled 43%→71%)_
Ali Baba, Axe Throw, Billy, Esmeralda, Galahad, Huntsman, Necromancer, Queen Guinevere, Reinforcements, Rumple, Thumbelina, White Queen
_school swaps: Legion of the Dead → Three Not So Little Pigs; Cockatrice → Axe Throw_

### 64% — Three Not So Little Pigs  _(Island 1, schooled 50%→68%)_
Balor, Beast, Don Quixote, Esmeralda, Frog Prince, Hare, Lightning Strike, Mothman, Thumbelina, Toto, Watson, White Queen
_school swaps: Reinforcements → Don Quixote; Puck → Hare; Marian → Lightning Strike_

### 49% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 61%→64%)_
Ali Baba, Axe Throw, Bass Reeves, Beast, Bullseye, Don Quixote, First Aid, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Bagheera → First Aid_

### 44% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 36%→75%)_
Bagheera, Bass Reeves, Bullseye, Don Quixote, Frog Prince, Galahad, Jabberwock, Jack, Lady of the Lake, Li'l Billy Goat Gruff, Rain of Arrows, Stroke of Midnight
_school swaps: Ali Baba → Lady of the Lake; Dark Omen → Rain of Arrows; Red Knight → Jack_

### 41% — Van Helsing  _(Island 3)_
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### 33% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **82%** _(sim 78%)_ — Island 2
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **66%** _(sim 57%)_ — Island 3
- **63%** _(sim 60%)_ — Legion Rumble (CC)
- **60%** _(sim 67%)_ — Island 1
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **51%** _(raw — no cal data)_ — Island 4
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **48%** _(sim 39%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 54%)_ — Pigs Aggro (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **43%** _(sim 51%)_ — Pigs Swarm (CC)
- **40%** _(sim 48%)_ — Pigs Midnight (CC)
- **38%** _(sim 46%)_ — Pigs Ramp (CC)
- **33%** _(sim 40%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Balor, Beast, Esmeralda, Frog Prince, Marian, Mothman, Puck, Reinforcements, Thumbelina, Toto, Watson, White Queen

### Island 2 — Legion of the Dead
Ali Baba, Billy, Cockatrice, Esmeralda, Galahad, Huntsman, Necromancer, Queen Guinevere, Reinforcements, Rumple, Thumbelina, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Baloo, Blue Knight, Cockatrice, Don Quixote, Eeyore, Fairy Godmother, Frog Prince, Impundulu, Little Miss Muffet, Stroke of Midnight, White Queen, Wicked Witch of the West

## Card strength signal (appearances in the top-half decks)

Count Orlok (6), Watson (5), Forbidden Knowledge (5), Obliterate (5), Rumple (4), Ali Baba (4), Bagheera (4), Don Quixote (4), Boitata (4), Thumbelina (3), Galahad (3), Bass Reeves (3), Dark Omen (3), Jabberwock (3), Li'l Billy Goat Gruff (3)
