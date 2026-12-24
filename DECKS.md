# Origins TCG — deck grind results

_Run #11 · 387 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 60% — Legion of the Dead  _(Island 2, schooled 61%→68%)_
Aladdin, Bandersnatch, Bullseye, Cockatrice, Davy Crockett, Esmeralda, Fairy Godmother, Gargoyle, Jabberwock, Red Knight, Stroke of Midnight, White Queen
_school swaps: Don Quixote → Davy Crockett_

### 55% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 64%→71%)_
Ali Baba, Axe Throw, Bagheera, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina, White Queen
_school swaps: Bass Reeves → Imhotep; Imhotep → White Queen_

### 49% — Three Not So Little Pigs  _(Island 1)_
Asanbosam, Cockatrice, Don Quixote, Galahad, Gargoyle, Heroic Charge, Humpty, Huntsman, Jill, Koschei, Lady of the Lake, Poison Apple

### 48% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 54%→75%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Frog Prince, Galahad, It's Alive, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Don Quixote → It's Alive_

### 48% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 38% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **74%** _(sim 71%)_ — Island 2
- **70%** _(sim 77%)_ — Pigs Tempo (CC)
- **67%** _(sim 63%)_ — Legion Rumble (CC)
- **60%** _(sim 51%)_ — Island 3
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **59%** _(sim 50%)_ — Van Helsing Spellbook (CC)
- **59%** _(sim 55%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **54%** _(sim 62%)_ — Island 1
- **53%** _(sim 61%)_ — Pigs Aggro (CC)
- **52%** _(raw — no cal data)_ — Island 4
- **52%** _(sim 42%)_ — Van Helsing Midrange (CC)
- **51%** _(sim 59%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 54%)_ — Pigs Grendel (CC)
- **47%** _(sim 54%)_ — Pigs Midnight (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **41%** _(sim 49%)_ — Pigs Ramp (CC)
- **38%** _(sim 46%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Cockatrice, Don Quixote, Galahad, Gargoyle, Heroic Charge, Humpty, Huntsman, Jill, Koschei, Lady of the Lake, Poison Apple

### Island 2 — Legion of the Dead
Aladdin, Bandersnatch, Bullseye, Cockatrice, Don Quixote, Esmeralda, Fairy Godmother, Gargoyle, Jabberwock, Red Knight, Stroke of Midnight, White Queen

### Island 3 — Van Helsing
Baba Yaga, Buffalo Bill, Fairy Godmother, First Aid, Franken Bride, Gargoyle, Impundulu, Kanga, Piglet, Reinforcements, The Green Knight, Toto

### Island 4 — Robin Hood
Big Bad Wolf, Christopher Robin, Doppelganger, Esmeralda, Glinda, Impundulu, Itsy Bitsy Spider, Jabberwock, Jekyll, Morgiana, Toto, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Count Orlok (5), Forbidden Knowledge (5), Obliterate (5), Bagheera (4), Bullseye (4), Galahad (4), Jabberwock (4), Li'l Billy Goat Gruff (4), Gargoyle (4), Boitata (4), Watson (4), Ali Baba (3), Bass Reeves (3), Dark Omen (3)
