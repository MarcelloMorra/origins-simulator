# Origins TCG — deck grind results

_Run #24 · 840 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 61% — Robin Hood  _(Island 4)_
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

### 55% — Three Not So Little Pigs  _(Island 1, schooled 57%→71%)_
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Huntsman, Impundulu, Jack, Puck, Queen Guinevere, Roo, Stroke of Midnight, White Queen
_school swaps: King Shahryar → Huntsman_

### 54% — Legion of the Dead  _(Island 2, schooled 57%→79%)_
Big Bad Wolf, Boitata, Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Huck Finn, Jack, Lady of the Lake, Little John, Little Miss Muffet, White Queen
_school swaps: Moriarty → Huck Finn; Stroke of Midnight → Lady of the Lake_

### 48% — Legion of the Dead  _(Legion Rumble (CC), schooled 36%→50%)_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Pegasus, Reinforcements, Rumple, Scarecrow, Sherlock, Watson
_school swaps: Obliterate → Reinforcements; Roo → Pegasus_

### 48% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 44% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 64%→79%)_
Bagheera, Basilisk, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Old MacDonald, Red Knight, Stroke of Midnight
_school swaps: Ali Baba → Basilisk; Bass Reeves → Old MacDonald_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **71%** _(sim 67%)_ — Island 2
- **69%** _(sim 65%)_ — Legion Rumble (CC)
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **63%** _(raw — no cal data)_ — Island 4
- **60%** _(sim 57%)_ — Legion Midrange (CC)
- **60%** _(sim 67%)_ — Island 1
- **59%** _(sim 55%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **58%** _(sim 65%)_ — Pigs Beatdown (CC)
- **56%** _(sim 47%)_ — Island 3
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **51%** _(sim 41%)_ — Van Helsing Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **47%** _(sim 54%)_ — Pigs Swarm (CC)
- **46%** _(sim 37%)_ — Van Helsing Control (CC)
- **46%** _(sim 28%)_ — Dorothy Move (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **45%** _(sim 52%)_ — Pigs Orlok Control (CC)
- **43%** _(sim 51%)_ — Pigs Midnight (CC)
- **37%** _(sim 45%)_ — Pigs Ramp (CC)
- **36%** _(sim 37%)_ — King Arthur Midrange (CC)
- **35%** _(sim 42%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Impundulu, Jack, King Shahryar, Puck, Queen Guinevere, Roo, Stroke of Midnight, White Queen

### Island 2 — Legion of the Dead
Big Bad Wolf, Boitata, Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Jack, Little John, Little Miss Muffet, Moriarty, Stroke of Midnight, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Doppelganger, El Charro Negro, Franken Bride, Jabberwock, Jack, Jekyll, Pied Piper, Rumple

### Island 4 — Robin Hood
Boitata, Count Orlok, Cowardly Lion, Dark Omen, Don Quixote, Ellen Trechend, Jabberwock, Necromancer, Stroke of Midnight, Thumbelina, Tin Woodman, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Boitata (6), Dark Omen (5), Li'l Billy Goat Gruff (5), Count Orlok (5), Obliterate (5), Bagheera (4), Bass Reeves (4), Jabberwock (4), Stroke of Midnight (4), Forbidden Knowledge (4), Watson (4), Ali Baba (3), Bullseye (3), Galahad (3)
