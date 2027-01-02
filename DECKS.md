# Origins TCG — deck grind results

_Run #32 · 1086 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 69% — Legion of the Dead  _(Island 2, schooled 54%→79%)_
Ali Baba, Billy, Cockatrice, Count Orlok, Don Quixote, Galahad, Glinda, Queen Guinevere, Rain of Arrows, Reinforcements, Thumbelina, White Queen
_school swaps: Huntsman → Count Orlok; Necromancer → Glinda; Rumple → Don Quixote; Esmeralda → Rain of Arrows_

### 59% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 61%→64%)_
Ali Baba, Axe Throw, Bass Reeves, Beast, Bridge Troll, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Bagheera → Bridge Troll_

### 56% — Three Not So Little Pigs  _(Island 1, schooled 54%→61%)_
Bass Reeves, Fairy Godmother, Grendel, Impundulu, Kanga, Lady of the Lake, Necromancer, Old MacDonald, Queen Guinevere, Stroke of Midnight, Tweedledum, White Queen
_school swaps: Don Quixote → Impundulu_

### 43% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

### 40% — Three Not So Little Pigs  _(Pigs Orlok Control (CC))_
Balor, Blue Knight, Boogeyman, Count Orlok, Forbidden Knowledge, Gargoyle, Jabberwock, Morgiana, Moriarty, Obliterate, Rumple, Watson

### 39% — Merlin  _(Pigs Tempo (CC), schooled 50%→57%)_
Ali Baba, Bagheera, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight, Wicked Stepsisters
_school swaps: Three Not So Little Pigs → Merlin; Bass Reeves → Wicked Stepsisters_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **82%** _(sim 78%)_ — Island 2
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **62%** _(sim 53%)_ — Island 3
- **61%** _(sim 58%)_ — Legion Grendel (CC)
- **61%** _(sim 68%)_ — Pigs Beatdown (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 65%)_ — Island 1
- **55%** _(sim 46%)_ — Van Helsing Spellbook (CC)
- **52%** _(sim 60%)_ — Pigs Orlok Control (CC)
- **51%** _(sim 59%)_ — Pigs Aggro (CC)
- **49%** _(sim 40%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **47%** _(raw — no cal data)_ — Island 4
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **43%** _(sim 51%)_ — Pigs Grendel (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **41%** _(sim 49%)_ — Pigs Ramp (CC)
- **33%** _(sim 40%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Bass Reeves, Don Quixote, Fairy Godmother, Grendel, Kanga, Lady of the Lake, Necromancer, Old MacDonald, Queen Guinevere, Stroke of Midnight, Tweedledum, White Queen

### Island 2 — Legion of the Dead
Ali Baba, Billy, Cockatrice, Esmeralda, Galahad, Huntsman, Necromancer, Queen Guinevere, Reinforcements, Rumple, Thumbelina, White Queen

### Island 3 — Van Helsing
Baloo, Count Orlok, Dark Omen, Don Quixote, Ellen Trechend, Gargoyle, Jabberwock, Jack, Lightning Strike, Rumple, The Green Knight, Watson

### Island 4 — Robin Hood
Baloo, Blue Knight, Butch Cassidy, Captain Ahab, Cockatrice, Davy Crockett, Frog Prince, Little Miss Muffet, Paul Bunyan, Shahrazad, Stroke of Midnight, White Queen

## Card strength signal (appearances in the top-half decks)

Don Quixote (5), Count Orlok (5), Forbidden Knowledge (5), Obliterate (5), Galahad (4), Ali Baba (4), Bagheera (4), Bass Reeves (4), Li'l Billy Goat Gruff (4), Boitata (4), Watson (4), Rumple (3), Bullseye (3), Dark Omen (3), Jabberwock (3)
