# Origins TCG — deck grind results

_Run #28 · 973 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 59% — Three Not So Little Pigs  _(Island 1)_
Balor, Beast, Esmeralda, Frog Prince, Marian, Mothman, Puck, Reinforcements, Thumbelina, Toto, Watson, White Queen

### 54% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 54%→79%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Ellen Trechend, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Stroke of Midnight
_school swaps: Red Knight → Ellen Trechend_

### 44% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 43%→75%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Cockatrice, Galahad, Humpty, Lancelot, Queen Guinevere, Thumbelina
_school swaps: Li'l Billy Goat Gruff → Little Miss Muffet; Little Miss Muffet → Cockatrice; Don Quixote → Queen Guinevere_

### 44% — Legion of the Dead  _(Island 2)_
Baba Yaga, Big Bad Wolf, Esmeralda, Grendel, Huck Finn, Jill, Lancelot, Pied Piper, Piglet, Quasimodo, Toto, White Queen

### 44% — Robin Hood  _(Island 4)_
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

### 28% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **69%** _(sim 60%)_ — Island 3
- **69%** _(sim 65%)_ — Island 2
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **64%** _(raw — no cal data)_ — Island 4
- **61%** _(sim 68%)_ — Pigs Beatdown (CC)
- **60%** _(sim 57%)_ — Legion Grendel (CC)
- **60%** _(sim 67%)_ — Island 1
- **59%** _(sim 55%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **49%** _(sim 57%)_ — Pigs Grendel (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 38%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 54%)_ — Pigs Aggro (CC)
- **47%** _(sim 54%)_ — Pigs Swarm (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **41%** _(sim 49%)_ — Pigs Ramp (CC)
- **34%** _(sim 41%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Balor, Beast, Esmeralda, Frog Prince, Marian, Mothman, Puck, Reinforcements, Thumbelina, Toto, Watson, White Queen

### Island 2 — Legion of the Dead
Baba Yaga, Big Bad Wolf, Esmeralda, Grendel, Huck Finn, Jill, Lancelot, Pied Piper, Piglet, Quasimodo, Toto, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

## Card strength signal (appearances in the top-half decks)

Dark Omen (5), Jabberwock (5), Watson (5), Count Orlok (5), Don Quixote (4), Obliterate (4), Gargoyle (4), Thumbelina (3), White Queen (3), Grendel (3), Boitata (3), Forbidden Knowledge (3), Rumple (3), Ali Baba (2), Bagheera (2)
