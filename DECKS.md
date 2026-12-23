# Origins TCG — deck grind results

_Run #8 · 288 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 70% — Three Not So Little Pigs  _(Island 1)_
Baba Yaga, Cockatrice, Count Orlok, Davy Crockett, Don Quixote, Galahad, Phuong Hoang, Quasimodo, Reinforcements, Scarecrow, Sinbad, White Queen

### 59% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 54%→71%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Red Knight, Slime, Stroke of Midnight
_school swaps: Li'l Billy Goat Gruff → Slime_

### 57% — Legion of the Dead  _(Island 2, schooled 61%→68%)_
Boitata, Bullseye, Don Quixote, Grendel, Humpty, Huntsman, Itsy Bitsy Spider, Jack-in-the-Box, Moriarty, Queen of the Night, Scarecrow, Stroke of Midnight
_school swaps: Watson → Moriarty; Buffalo Bill → Bullseye_

### 55% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 48% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

### 43% — Three Not So Little Pigs  _(Pigs Grendel (CC))_
Boogeyman, Dark Omen, Gargoyle, Golden Egg, Grendel, Jabberwock, Obliterate, Poison Apple, Red Knight, Three Musketeers, Watson, Wicked Witch of the West

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **69%** _(sim 65%)_ — Island 2
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 49%)_ — Island 3
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **58%** _(sim 65%)_ — Pigs Beatdown (CC)
- **57%** _(sim 48%)_ — Van Helsing Spellbook (CC)
- **57%** _(sim 53%)_ — Legion Control (CC)
- **54%** _(sim 62%)_ — Island 1
- **53%** _(raw — no cal data)_ — Island 4
- **51%** _(sim 59%)_ — Pigs Grendel (CC)
- **49%** _(sim 57%)_ — Pigs Aggro (CC)
- **48%** _(sim 55%)_ — Pigs Swarm (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **43%** _(sim 51%)_ — Pigs Midnight (CC)
- **41%** _(sim 49%)_ — Pigs Ramp (CC)
- **38%** _(sim 46%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Baba Yaga, Cockatrice, Count Orlok, Davy Crockett, Don Quixote, Galahad, Phuong Hoang, Quasimodo, Reinforcements, Scarecrow, Sinbad, White Queen

### Island 2 — Legion of the Dead
Boitata, Buffalo Bill, Don Quixote, Grendel, Humpty, Huntsman, Itsy Bitsy Spider, Jack-in-the-Box, Queen of the Night, Scarecrow, Stroke of Midnight, Watson

### Island 3 — Van Helsing
Baba Yaga, Billy, Blue Knight, Esmeralda, Fairy Godmother, Golden Egg, Grendel, Lancelot, Roo, Stroke of Midnight, Three Blind Mice, Trash for Treasure

### Island 4 — Robin Hood
Asanbosam, Count Orlok, Franken Bride, Itsy Bitsy Spider, Jack, Lightning Strike, Mind Palace, Morgiana, Mowgli, Musketeer, Old MacDonald, Paul Bunyan

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Watson (6), Li'l Billy Goat Gruff (5), Bass Reeves (4), Dark Omen (4), Galahad (4), Jabberwock (4), Scarecrow (4), Count Orlok (4), Obliterate (4), Bagheera (3), Bullseye (3), Red Knight (3), Boitata (3), Forbidden Knowledge (3)
