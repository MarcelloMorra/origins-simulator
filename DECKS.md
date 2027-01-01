# Origins TCG — deck grind results

_Run #30 · 1029 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 61% — Legion of the Dead  _(Island 2, schooled 43%→71%)_
Bass Reeves, Billy, Buffalo Bill, Cockatrice, Esmeralda, Huntsman, Queen Guinevere, Reinforcements, Roo, Rumple, Thumbelina, White Queen
_school swaps: Galahad → Buffalo Bill; Necromancer → Bass Reeves; Ali Baba → Roo_

### 61% — Three Not So Little Pigs  _(Island 1, schooled 50%→68%)_
Balor, Banshee, Beast, Esmeralda, Frog Prince, Mothman, Mowgli, Puck, Reinforcements, Thumbelina, Watson, White Queen
_school swaps: Marian → Mowgli; Toto → Banshee_

### 49% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 43%→75%)_
Ali Baba, Bagheera, Bullseye, Dark Omen, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Little John, Red Knight, Shahrazad, Stroke of Midnight
_school swaps: Don Quixote → Little John; Bass Reeves → Shahrazad_

### 49% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 41% — Robin Hood  _(Island 4)_
Aladdin, Baba Yaga, Balor, Don Quixote, Gargoyle, Impundulu, Jabberwock, Mothman, Red Knight, Stroke of Midnight, Toto, Wicked Stepsisters

### 40% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **81%** _(sim 77%)_ — Island 2
- **65%** _(sim 73%)_ — Pigs Tempo (CC)
- **65%** _(sim 55%)_ — Island 3
- **63%** _(sim 60%)_ — Legion Rumble (CC)
- **60%** _(sim 67%)_ — Island 1
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **59%** _(sim 66%)_ — Pigs Beatdown (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **57%** _(raw — no cal data)_ — Island 4
- **54%** _(sim 45%)_ — Van Helsing Spellbook (CC)
- **51%** _(sim 41%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Orlok Control (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **32%** _(sim 39%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Balor, Beast, Esmeralda, Frog Prince, Marian, Mothman, Puck, Reinforcements, Thumbelina, Toto, Watson, White Queen

### Island 2 — Legion of the Dead
Ali Baba, Billy, Cockatrice, Esmeralda, Galahad, Huntsman, Necromancer, Queen Guinevere, Reinforcements, Rumple, Thumbelina, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Aladdin, Baba Yaga, Balor, Don Quixote, Gargoyle, Impundulu, Jabberwock, Mothman, Red Knight, Stroke of Midnight, Toto, Wicked Stepsisters

## Card strength signal (appearances in the top-half decks)

Don Quixote (5), Jabberwock (5), Watson (5), Galahad (4), Rumple (4), Dark Omen (4), Count Orlok (4), Gargoyle (4), Thumbelina (3), Ali Baba (3), Bullseye (3), Li'l Billy Goat Gruff (3), Balor (3), Forbidden Knowledge (3), Obliterate (3)
