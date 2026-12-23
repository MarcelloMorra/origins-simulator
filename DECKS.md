# Origins TCG — deck grind results

_Run #7 · 265 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 57% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 68%→89%)_
Ali Baba, Baloo, Bass Reeves, Bullseye, Dark Omen, Frog Prince, Galahad, Huntsman, Pegasus, Red Knight, Scarecrow, Stroke of Midnight
_school swaps: Don Quixote → Baloo; Jabberwock → Huntsman; Bagheera → Scarecrow; Li'l Billy Goat Gruff → Pegasus_

### 56% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 71%→79%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Scarecrow, Thumbelina
_school swaps: Beast → Scarecrow_

### 51% — Three Not So Little Pigs  _(Pigs Midnight (CC))_
Balor, Boogeyman, Dark Omen, Flying Monkey, Golden Egg, Grendel, Jabberwock, Morgiana, Poison Apple, Scarecrow, Stroke of Midnight, Wicked Witch of the West

### 46% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 45% — Three Not So Little Pigs  _(Pigs Orlok Control (CC), schooled 36%→61%)_
Axe Throw, Balor, Boogeyman, Count Orlok, Forbidden Knowledge, Gargoyle, Jabberwock, Little John, Moriarty, Obliterate, Watson, Wicked Stepsisters
_school swaps: Rumple → Lightning Strike; Lightning Strike → Little John; Blue Knight → Wicked Stepsisters; Morgiana → Axe Throw_

### 44% — Legion of the Dead  _(Legion Control (CC), schooled 39%→57%)_
Ali Baba, Bagheera, Bridge Troll, Count Orlok, Eeyore's Tail, El Charro Negro, Forbidden Knowledge, Huck Finn, Obliterate, Roo, Searing Light, Sherlock
_school swaps: Cowardly Lion → Eeyore's Tail; Boitata → Huck Finn_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **61%** _(sim 68%)_ — Pigs Tempo (CC)
- **59%** _(sim 66%)_ — Pigs Beatdown (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **52%** _(sim 49%)_ — Legion Rumble (CC)
- **50%** _(sim 58%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 38%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 43%)_ — Legion Grendel (CC)
- **47%** _(sim 54%)_ — Pigs Midnight (CC)
- **46%** _(sim 42%)_ — Legion Midrange (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **45%** _(sim 52%)_ — Pigs Aggro (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **42%** _(sim 33%)_ — Van Helsing Spellbook (CC)
- **41%** _(sim 42%)_ — King Arthur Midrange (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **37%** _(sim 45%)_ — Pigs Grendel (CC)
- **34%** _(sim 41%)_ — Pigs Swarm (CC)
- **27%** _(sim 35%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Baba Yaga, Cockatrice, Count Orlok, Davy Crockett, Don Quixote, Galahad, Phuong Hoang, Quasimodo, Reinforcements, Scarecrow, Sinbad, White Queen

### Island 2 — Legion of the Dead
Asanbosam, Baba Yaga, Count Orlok, Fairy Godmother, Huntsman, Jack, Jill, Puck, Quasimodo, Roo, Stroke of Midnight, Watson

### Island 3 — Van Helsing
Buffalo Bill, Count Orlok, Cowardly Lion, Doppelganger, Eeyore, Esmeralda, Impundulu, Poison Apple, Puck, Reinforcements, Searing Light, Watson

### Island 4 — Robin Hood
Asanbosam, Count Orlok, Franken Bride, Itsy Bitsy Spider, Jack, Lightning Strike, Mind Palace, Morgiana, Mowgli, Musketeer, Old MacDonald, Paul Bunyan

## Card strength signal (appearances in the top-half decks)

Dark Omen (5), Jabberwock (5), Don Quixote (4), Li'l Billy Goat Gruff (4), Boogeyman (4), Obliterate (4), Watson (4), Ali Baba (3), Bagheera (3), Bass Reeves (3), Bullseye (3), Galahad (3), Red Knight (3), Count Orlok (3), Forbidden Knowledge (3)
