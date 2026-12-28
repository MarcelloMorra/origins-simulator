# Origins TCG — deck grind results

_Run #23 · 805 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 57% — Van Helsing  _(Island 3)_
Ali Baba, Buffalo Bill, Don Quixote, Fairy Godmother, Frog Prince, Itsy Bitsy Spider, Phuong Hoang, Red Knight, Reinforcements, Scarecrow, Stroke of Midnight, Toto

### 56% — Three Not So Little Pigs  _(Island 1, schooled 57%→71%)_
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Hare, Impundulu, Jack, King Shahryar, Morgan le Fay, Queen Guinevere, Stroke of Midnight, White Queen
_school swaps: Roo → Hare; Puck → Morgan le Fay_

### 53% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 64%→68%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Phuong Hoang, Red Knight, Stroke of Midnight
_school swaps: Frog Prince → Phuong Hoang_

### 50% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 61%→68%)_
Ali Baba, Axe Throw, Bagheera, Beast, Bullseye, Count Orlok, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Bass Reeves → Count Orlok_

### 48% — Legion of the Dead  _(Island 2, schooled 50%→68%)_
Bass Reeves, Boitata, Cockatrice, Eeyore, Humpty, Jack, Little John, Little Miss Muffet, Moriarty, Queen Guinevere, Stroke of Midnight, White Queen
_school swaps: Big Bad Wolf → Bass Reeves; Ellen Trechend → Queen Guinevere; Esmeralda → Humpty_

### 40% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **72%** _(sim 68%)_ — Island 2
- **69%** _(sim 60%)_ — Island 3
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **65%** _(sim 73%)_ — Pigs Tempo (CC)
- **60%** _(sim 57%)_ — Legion Midrange (CC)
- **60%** _(sim 67%)_ — Island 1
- **58%** _(sim 54%)_ — Legion Control (CC)
- **55%** _(sim 63%)_ — Pigs Beatdown (CC)
- **55%** _(sim 46%)_ — Van Helsing Spellbook (CC)
- **54%** _(sim 50%)_ — Legion Grendel (CC)
- **53%** _(raw — no cal data)_ — Island 4
- **53%** _(sim 43%)_ — Van Helsing Midrange (CC)
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **49%** _(sim 46%)_ — Legion Spellbook (CC)
- **47%** _(sim 54%)_ — Pigs Aggro (CC)
- **45%** _(sim 52%)_ — Pigs Swarm (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **44%** _(sim 26%)_ — Dorothy Move (CC)
- **43%** _(sim 51%)_ — Pigs Orlok Control (CC)
- **43%** _(sim 51%)_ — Pigs Midnight (CC)
- **41%** _(sim 49%)_ — Pigs Grendel (CC)
- **36%** _(sim 37%)_ — King Arthur Midrange (CC)
- **35%** _(sim 42%)_ — Pigs Orlok (CC)
- **34%** _(sim 41%)_ — Pigs Ramp (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Bell Witch, Don Quixote, Esmeralda, Impundulu, Jack, King Shahryar, Puck, Queen Guinevere, Roo, Stroke of Midnight, White Queen

### Island 2 — Legion of the Dead
Big Bad Wolf, Boitata, Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Jack, Little John, Little Miss Muffet, Moriarty, Stroke of Midnight, White Queen

### Island 3 — Van Helsing
Ali Baba, Buffalo Bill, Don Quixote, Fairy Godmother, Frog Prince, Itsy Bitsy Spider, Phuong Hoang, Red Knight, Reinforcements, Scarecrow, Stroke of Midnight, Toto

### Island 4 — Robin Hood
Big Bad Wolf, Bigfoot, Buffalo Bill, Bullseye, Don Quixote, Doppelganger, Golden Egg, Jabberwock, Thumbelina, Tin Woodman, Tweedledum, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (7), Li'l Billy Goat Gruff (5), Ali Baba (4), Bagheera (4), Bass Reeves (4), Bullseye (4), Jabberwock (4), Stroke of Midnight (4), Boitata (4), Count Orlok (4), Forbidden Knowledge (4), Obliterate (4), Watson (4), Dark Omen (3), Galahad (3)
