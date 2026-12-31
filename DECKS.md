# Origins TCG — deck grind results

_Run #29 · 1001 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 68% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 36%→71%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Rain of Arrows, Shahrazad, Stroke of Midnight
_school swaps: Red Knight → Piggy Bank; Dark Omen → Rain of Arrows; Piggy Bank → Shahrazad_

### 65% — Three Not So Little Pigs  _(Island 1, schooled 61%→71%)_
Balor, Beast, Frog Prince, Marian, Mothman, Puck, Reinforcements, Stroke of Midnight, Thumbelina, Toto, Watson, White Queen
_school swaps: Esmeralda → Stroke of Midnight_

### 43% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 50%→71%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Guy of Gisborne, Humpty, Li'l Billy Goat Gruff, The Green Knight
_school swaps: Thumbelina → Guy of Gisborne; Lancelot → The Green Knight_

### 43% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

### 40% — Robin Hood  _(Island 4)_
Big Bad Wolf, Christopher Robin, Cowardly Lion, Dark Omen, Grendel, Huck Finn, Jabberwock, Paul Bunyan, Red Knight, Rumple, Slime, White Queen

### 38% — Legion of the Dead  _(Island 2, schooled 46%→61%)_
Baloo, Big Bad Wolf, Esmeralda, Golden Egg, Grendel, Huck Finn, Jill, Lancelot, Pied Piper, Piglet, Quasimodo, Toto
_school swaps: Baba Yaga → Golden Egg; White Queen → Baloo_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **70%** _(sim 66%)_ — Island 2
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **67%** _(sim 58%)_ — Island 3
- **63%** _(sim 60%)_ — Legion Rumble (CC)
- **63%** _(sim 71%)_ — Pigs Beatdown (CC)
- **62%** _(sim 70%)_ — Island 1
- **59%** _(raw — no cal data)_ — Island 4
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **54%** _(sim 45%)_ — Van Helsing Spellbook (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **48%** _(sim 39%)_ — Van Helsing Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Grendel (CC)
- **47%** _(sim 54%)_ — Pigs Aggro (CC)
- **47%** _(sim 54%)_ — Pigs Swarm (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **43%** _(sim 51%)_ — Pigs Midnight (CC)
- **42%** _(sim 50%)_ — Pigs Ramp (CC)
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
Big Bad Wolf, Christopher Robin, Cowardly Lion, Dark Omen, Grendel, Huck Finn, Jabberwock, Paul Bunyan, Red Knight, Rumple, Slime, White Queen

## Card strength signal (appearances in the top-half decks)

Dark Omen (5), Jabberwock (5), Watson (5), Count Orlok (4), Obliterate (4), Rumple (4), Ali Baba (3), Bagheera (3), Don Quixote (3), Red Knight (3), White Queen (3), Grendel (3), Forbidden Knowledge (3), Gargoyle (3), Bass Reeves (2)
