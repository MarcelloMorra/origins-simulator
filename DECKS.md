# Origins TCG — deck grind results

_Run #9 · 323 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 55% — Three Not So Little Pigs  _(Island 1, schooled 61%→75%)_
Big Bad Wolf, Bridge Troll, Card Soldier, Don Quixote, Esmeralda, First Aid, Heroic Charge, Huck Finn, Huntsman, Jack, Li'l Billy Goat Gruff, Stroke of Midnight
_school swaps: El Charro Negro → First Aid; Baba Yaga → Esmeralda_

### 53% — Legion of the Dead  _(Island 2, schooled 57%→75%)_
Boitata, Buffalo Bill, Don Quixote, Grendel, Humpty, Itsy Bitsy Spider, Jack-in-the-Box, Musketeer, Pied Piper, Scarecrow, Stroke of Midnight, Watson
_school swaps: Queen of the Night → Pied Piper; Huntsman → Musketeer_

### 51% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 79%→86%)_
Ali Baba, Bagheera, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Hare, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Bass Reeves → Hare_

### 51% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 45% — Van Helsing  _(Island 3)_
Count Orlok, Don Quixote, Eeyore, Franken Bride, Lancelot, Mind Palace, Red Knight, Reinforcements, Shahrazad, Sinbad, Stroke of Midnight, Watson

### 35% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **74%** _(sim 82%)_ — Pigs Tempo (CC)
- **71%** _(sim 62%)_ — Island 3
- **70%** _(sim 66%)_ — Island 2
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **62%** _(sim 59%)_ — Legion Midrange (CC)
- **62%** _(sim 70%)_ — Island 1
- **60%** _(sim 57%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **57%** _(sim 64%)_ — Pigs Beatdown (CC)
- **55%** _(sim 46%)_ — Van Helsing Spellbook (CC)
- **54%** _(raw — no cal data)_ — Island 4
- **53%** _(sim 23%)_ — Wicked Stepmother (CC)
- **52%** _(sim 42%)_ — Van Helsing Midrange (CC)
- **51%** _(sim 59%)_ — Pigs Aggro (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **45%** _(sim 52%)_ — Pigs Swarm (CC)
- **45%** _(sim 52%)_ — Pigs Orlok Control (CC)
- **43%** _(sim 51%)_ — Pigs Midnight (CC)
- **43%** _(sim 25%)_ — Dorothy Move (CC)
- **42%** _(sim 33%)_ — Van Helsing Control (CC)
- **41%** _(sim 49%)_ — Pigs Ramp (CC)
- **39%** _(sim 47%)_ — Pigs Orlok (CC)
- **37%** _(sim 38%)_ — King Arthur Midrange (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Baba Yaga, Big Bad Wolf, Bridge Troll, Card Soldier, Don Quixote, El Charro Negro, Heroic Charge, Huck Finn, Huntsman, Jack, Li'l Billy Goat Gruff, Stroke of Midnight

### Island 2 — Legion of the Dead
Boitata, Buffalo Bill, Don Quixote, Grendel, Humpty, Huntsman, Itsy Bitsy Spider, Jack-in-the-Box, Queen of the Night, Scarecrow, Stroke of Midnight, Watson

### Island 3 — Van Helsing
Count Orlok, Don Quixote, Eeyore, Franken Bride, Lancelot, Mind Palace, Red Knight, Reinforcements, Shahrazad, Sinbad, Stroke of Midnight, Watson

### Island 4 — Robin Hood
Baloo, Billy, Christopher Robin, Count Orlok, Impundulu, Itsy Bitsy Spider, Quasimodo, Queen Guinevere, Rain of Arrows, Searing Light, Thumbelina, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (7), Watson (6), Count Orlok (6), Li'l Billy Goat Gruff (5), Boitata (5), Obliterate (5), Bagheera (4), Dark Omen (4), Stroke of Midnight (4), Scarecrow (4), Forbidden Knowledge (4), Ali Baba (3), Bass Reeves (3), Bullseye (3), Galahad (3)
