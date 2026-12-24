# Origins TCG — deck grind results

_Run #10 · 360 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 59% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 56% — Legion of the Dead  _(Island 3, schooled 46%→82%)_
Baba Yaga, Beast, Buffalo Bill, Frank's Monster, Gargoyle, Impundulu, Kanga, Obliterate, Queen Guinevere, Scarecrow, Stroke of Midnight, Watson
_school swaps: Van Helsing → Legion of the Dead; Esmeralda → Impundulu; Cockatrice → Stroke of Midnight_

### 55% — Legion of the Dead  _(Island 2, schooled 54%→71%)_
Boitata, Buffalo Bill, Don Quixote, Grendel, Hare, Humpty, Itsy Bitsy Spider, Jack-in-the-Box, Musketeer, Queen of the Night, Stroke of Midnight, Wicked Stepsisters
_school swaps: Huntsman → Wicked Stepsisters; Scarecrow → Hare; Watson → Musketeer_

### 53% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 64%→79%)_
Ali Baba, Axe Throw, Bagheera, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Little Miss Muffet, Thumbelina
_school swaps: Bass Reeves → Little Miss Muffet_

### 51% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 57%→68%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Butch Cassidy, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Piggy Bank, Red Knight
_school swaps: Frog Prince → Piggy Bank; Stroke of Midnight → Butch Cassidy_

### 38% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **74%** _(sim 65%)_ — Island 3
- **73%** _(sim 70%)_ — Island 2
- **71%** _(sim 78%)_ — Pigs Tempo (CC)
- **67%** _(sim 63%)_ — Legion Rumble (CC)
- **62%** _(sim 70%)_ — Pigs Beatdown (CC)
- **60%** _(sim 57%)_ — Legion Midrange (CC)
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **55%** _(sim 46%)_ — Van Helsing Spellbook (CC)
- **52%** _(raw — no cal data)_ — Island 4
- **51%** _(sim 21%)_ — Wicked Stepmother (CC)
- **51%** _(sim 41%)_ — Van Helsing Midrange (CC)
- **50%** _(sim 58%)_ — Pigs Aggro (CC)
- **49%** _(sim 57%)_ — Island 1
- **47%** _(sim 54%)_ — Pigs Midnight (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 52%)_ — Pigs Swarm (CC)
- **43%** _(sim 25%)_ — Dorothy Move (CC)
- **42%** _(sim 50%)_ — Pigs Ramp (CC)
- **42%** _(sim 33%)_ — Van Helsing Control (CC)
- **41%** _(sim 49%)_ — Pigs Orlok (CC)
- **40%** _(sim 41%)_ — King Arthur Midrange (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Ali Baba, Baloo, Banshee, Big Bad Wolf, Card Soldier, Don Quixote, Fairy Godmother, Grendel, Itsy Bitsy Spider, Jack, Necromancer, Paul Bunyan

### Island 2 — Legion of the Dead
Boitata, Buffalo Bill, Don Quixote, Grendel, Humpty, Huntsman, Itsy Bitsy Spider, Jack-in-the-Box, Queen of the Night, Scarecrow, Stroke of Midnight, Watson

### Island 3 — Van Helsing
Baba Yaga, Beast, Buffalo Bill, Cockatrice, Esmeralda, Frank's Monster, Gargoyle, Kanga, Obliterate, Queen Guinevere, Scarecrow, Watson

### Island 4 — Robin Hood
Big Bad Wolf, Christopher Robin, Doppelganger, Esmeralda, Glinda, Impundulu, Itsy Bitsy Spider, Jabberwock, Jekyll, Morgiana, Toto, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Scarecrow (6), Watson (6), Obliterate (6), Dark Omen (5), Grendel (5), Boitata (5), Ali Baba (4), Bagheera (4), Jabberwock (4), Li'l Billy Goat Gruff (4), Count Orlok (4), Forbidden Knowledge (4), Bass Reeves (3), Bullseye (3)
