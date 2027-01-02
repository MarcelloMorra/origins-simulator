# Origins TCG — deck grind results

_Run #33 · 1120 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 59% — Three Not So Little Pigs  _(Island 1, schooled 46%→82%)_
Asanbosam, Baloo, Bandersnatch, Bass Reeves, Bridge Troll, Bullseye, Don Quixote, Fairy Godmother, Gargoyle, Pied Piper, Rumple, White Queen
_school swaps: Twister Toss → Asanbosam; Fairy Godmother → Pied Piper; Jack → Fairy Godmother_

### 54% — Legion of the Dead  _(Island 2, schooled 64%→68%)_
Ali Baba, Big Bad Wolf, Buffalo Bill, Card Soldier, Esmeralda, Golden Egg, Jabberwock, Mothman, Piglet, Rumple, Stroke of Midnight, Three Blind Mice
_school swaps: Mowgli → Mothman_

### 51% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 57%→86%)_
Ali Baba, Axe Throw, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Bagheera → Axe Throw_

### 46% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 54%→75%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Dark Omen, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Don Quixote → Dark Omen_

### 44% — Van Helsing  _(Island 3)_
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### 40% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **72%** _(sim 68%)_ — Island 2
- **70%** _(sim 77%)_ — Pigs Tempo (CC)
- **69%** _(sim 60%)_ — Island 3
- **62%** _(sim 59%)_ — Legion Rumble (CC)
- **62%** _(sim 70%)_ — Pigs Beatdown (CC)
- **61%** _(sim 68%)_ — Island 1
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **57%** _(sim 48%)_ — Van Helsing Spellbook (CC)
- **57%** _(sim 53%)_ — Legion Control (CC)
- **50%** _(sim 58%)_ — Pigs Aggro (CC)
- **50%** _(sim 20%)_ — Wicked Stepmother (CC)
- **48%** _(sim 39%)_ — Van Helsing Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Swarm (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **45%** _(sim 27%)_ — Dorothy Move (CC)
- **45%** _(sim 52%)_ — Pigs Midnight (CC)
- **45%** _(raw — no cal data)_ — Island 4
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **42%** _(sim 50%)_ — Pigs Grendel (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **37%** _(sim 45%)_ — Pigs Orlok (CC)
- **36%** _(sim 37%)_ — King Arthur Midrange (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Baloo, Bandersnatch, Bass Reeves, Bridge Troll, Bullseye, Don Quixote, Fairy Godmother, Gargoyle, Jack, Rumple, Twister Toss, White Queen

### Island 2 — Legion of the Dead
Ali Baba, Big Bad Wolf, Buffalo Bill, Card Soldier, Esmeralda, Golden Egg, Jabberwock, Mowgli, Piglet, Rumple, Stroke of Midnight, Three Blind Mice

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Captain Ahab, Card Soldier, Cockatrice, Cowardly Lion, Freeze!, Gargoyle, Hare, Koschei, Little John, Necromancer, Rain of Arrows, Stroke of Midnight

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Count Orlok (6), Bass Reeves (5), Jabberwock (5), Li'l Billy Goat Gruff (5), Rumple (5), Watson (5), Forbidden Knowledge (5), Obliterate (5), Ali Baba (4), Bagheera (4), Bullseye (4), Dark Omen (4), Gargoyle (4), Boitata (4)
