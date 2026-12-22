# Origins TCG — deck grind results

_Run #6 · 237 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 73% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 75%→82%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Mind Palace, Red Knight, Stroke of Midnight
_school swaps: Li'l Billy Goat Gruff → Mind Palace_

### 60% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 54% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 61%→86%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bridge Troll, Bullseye, Humpty, Lancelot, Prince Charming, Thumbelina, White Queen
_school swaps: Don Quixote → Prince Charming; Li'l Billy Goat Gruff → White Queen; Galahad → Bridge Troll_

### 45% — Three Not So Little Pigs  _(Pigs Orlok Control (CC))_
Balor, Blue Knight, Boogeyman, Count Orlok, Forbidden Knowledge, Gargoyle, Jabberwock, Morgiana, Moriarty, Obliterate, Rumple, Watson

### 38% — Legion of the Dead  _(Legion Control (CC))_
Ali Baba, Bagheera, Boitata, Bridge Troll, Count Orlok, Cowardly Lion, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Searing Light, Sherlock

### 36% — Three Not So Little Pigs  _(Pigs Midnight (CC), schooled 43%→50%)_
Boogeyman, Dark Omen, Flying Monkey, Golden Egg, Grendel, Jabberwock, Jill, Morgiana, Poison Apple, Scarecrow, Stroke of Midnight, Wicked Witch of the West
_school swaps: Balor → Jill_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **59%** _(sim 66%)_ — Pigs Tempo (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 65%)_ — Pigs Beatdown (CC)
- **51%** _(sim 48%)_ — Legion Rumble (CC)
- **49%** _(sim 40%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Midnight (CC)
- **48%** _(sim 45%)_ — Legion Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 43%)_ — Legion Grendel (CC)
- **45%** _(sim 46%)_ — King Arthur Midrange (CC)
- **44%** _(sim 40%)_ — Legion Spellbook (CC)
- **43%** _(sim 34%)_ — Van Helsing Control (CC)
- **40%** _(sim 48%)_ — Pigs Grendel (CC)
- **40%** _(sim 30%)_ — Van Helsing Spellbook (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **33%** _(sim 40%)_ — Pigs Swarm (CC)
- **29%** _(sim 37%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Cockatrice, Count Orlok, Don Quixote, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight

### Island 2 — Legion of the Dead
Asanbosam, Beast, Billy, Boitata, Christopher Robin, Cowardly Lion, Don Quixote, Itsy Bitsy Spider, Jabberwock, Scarecrow, Thumbelina, White Queen

### Island 3 — Van Helsing
Baba Yaga, Billy, Blue Knight, Esmeralda, Fairy Godmother, Golden Egg, Grendel, Lancelot, Roo, Stroke of Midnight, Three Blind Mice, Trash for Treasure

### Island 4 — Robin Hood
Asanbosam, Count Orlok, Franken Bride, Itsy Bitsy Spider, Jack, Lightning Strike, Mind Palace, Morgiana, Mowgli, Musketeer, Old MacDonald, Paul Bunyan

## Card strength signal (appearances in the top-half decks)

Dark Omen (5), Jabberwock (5), Don Quixote (4), Li'l Billy Goat Gruff (4), Boogeyman (4), Watson (4), Obliterate (4), Ali Baba (3), Bagheera (3), Bass Reeves (3), Bullseye (3), Galahad (3), Red Knight (3), Golden Egg (3), Scarecrow (3)
