# Origins TCG — deck grind results

_Run #18 · 651 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 60% — Three Not So Little Pigs  _(Island 1, schooled 75%→79%)_
Aladdin, Billy, Buffalo Bill, Captain Ahab, Cockatrice, Count Orlok, Don Quixote, Fairy Godmother, Mummy, Piglet, Toto, White Queen
_school swaps: Dark Omen → Toto_

### 57% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 57%→75%)_
Axe Throw, Baba Yaga, Bass Reeves, Bullseye, Don Quixote, Freeze!, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Roo, Thumbelina
_school swaps: Bagheera → Baba Yaga; Beast → Roo; Ali Baba → Freeze!_

### 53% — Van Helsing  _(Island 3, schooled 50%→68%)_
Big Bad Wolf, Buffalo Bill, Cockatrice, Galahad, Huck Finn, Jabberwock, Morgiana, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen
_school swaps: Rain of Arrows → Big Bad Wolf; Phuong Hoang → Jabberwock_

### 53% — Legion of the Dead  _(Island 2, schooled 46%→68%)_
Axe Throw, Big Bad Wolf, Blue Knight, Cowardly Lion, Don Quixote, Ellen Trechend, Humpty, Huntsman, Mowgli, Piglet, Tin Woodman, White Queen
_school swaps: Esmeralda → Huntsman; Slime → Piglet; Baloo → Blue Knight_

### 43% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 61%→79%)_
Ali Baba, Bass Reeves, Butch Cassidy, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Scarecrow, Stroke of Midnight, Twister Toss
_school swaps: Bullseye → Twister Toss; Frog Prince → Butch Cassidy; Bagheera → Scarecrow_

### 33% — Legion of the Dead  _(Legion Rumble (CC), schooled 57%→68%)_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Toto, Watson
_school swaps: El Charro Negro → Toto_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **73%** _(sim 64%)_ — Island 3
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **63%** _(sim 60%)_ — Island 2
- **60%** _(sim 67%)_ — Island 1
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **58%** _(raw — no cal data)_ — Island 4
- **55%** _(sim 46%)_ — Van Helsing Spellbook (CC)
- **52%** _(sim 42%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Swarm (CC)
- **48%** _(sim 18%)_ — Wicked Stepmother (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **47%** _(sim 54%)_ — Pigs Orlok Control (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **45%** _(sim 27%)_ — Dorothy Move (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **41%** _(sim 49%)_ — Pigs Midnight (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **36%** _(sim 37%)_ — King Arthur Midrange (CC)
- **34%** _(sim 41%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Aladdin, Billy, Buffalo Bill, Captain Ahab, Cockatrice, Count Orlok, Dark Omen, Don Quixote, Fairy Godmother, Mummy, Piglet, White Queen

### Island 2 — Legion of the Dead
Axe Throw, Baloo, Big Bad Wolf, Cowardly Lion, Don Quixote, Ellen Trechend, Esmeralda, Humpty, Mowgli, Slime, Tin Woodman, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Count Orlok, Dark Omen, El Charro Negro, Fairy Godmother, Galahad, Jabberwock, Marian, Phuong Hoang, Searing Light, Three Blind Mice, Toto, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Count Orlok (6), Dark Omen (5), Galahad (5), Li'l Billy Goat Gruff (5), Bagheera (4), Bass Reeves (4), White Queen (4), Boitata (4), Forbidden Knowledge (4), Obliterate (4), Ali Baba (3), Bullseye (3), Jabberwock (3), Toto (3)
