# Origins TCG — deck grind results

_Run #21 · 730 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 66% — Three Not So Little Pigs  _(Island 1, schooled 71%→79%)_
Balor, Billy, Cockatrice, Cowardly Lion, Dark Omen, Esmeralda, Fairy Godmother, Heroic Charge, Obliterate, Piglet, Stroke of Midnight, Watson
_school swaps: Shahrazad → Billy_

### 59% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 68%→89%)_
Bagheera, Bass Reeves, Big Bad Wolf, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Little John, Morgiana, Paul Bunyan, Stroke of Midnight
_school swaps: Ali Baba → Morgiana; Red Knight → Paul Bunyan; Jabberwock → Big Bad Wolf; Li'l Billy Goat Gruff → Little John_

### 54% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 57%→82%)_
Ali Baba, Animate Object, Axe Throw, Bagheera, Bass Reeves, Don Quixote, Galahad, Humpty, Itsy Bitsy Spider, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Bullseye → Itsy Bitsy Spider; Beast → Animate Object_

### 51% — Legion of the Dead  _(Island 2)_
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### 50% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 29% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **73%** _(sim 64%)_ — Island 3
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **64%** _(sim 61%)_ — Island 2
- **64%** _(sim 72%)_ — Island 1
- **63%** _(sim 60%)_ — Legion Rumble (CC)
- **62%** _(sim 70%)_ — Pigs Beatdown (CC)
- **61%** _(sim 58%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(raw — no cal data)_ — Island 4
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **56%** _(sim 52%)_ — Legion Grendel (CC)
- **54%** _(sim 45%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Aggro (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **42%** _(sim 50%)_ — Pigs Grendel (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **39%** _(sim 47%)_ — Pigs Midnight (CC)
- **35%** _(sim 42%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Balor, Cockatrice, Cowardly Lion, Dark Omen, Esmeralda, Fairy Godmother, Heroic Charge, Obliterate, Piglet, Shahrazad, Stroke of Midnight, Watson

### Island 2 — Legion of the Dead
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Gargoyle, Grendel, Lady of the Lake, Little John, Stroke of Midnight, Watson, White Queen, Wicked Witch of the West

## Card strength signal (appearances in the top-half decks)

Bagheera (5), Don Quixote (5), Watson (5), Bass Reeves (4), Dark Omen (4), Galahad (4), Li'l Billy Goat Gruff (4), Stroke of Midnight (4), Obliterate (4), Ali Baba (3), Bullseye (3), Esmeralda (3), Cockatrice (3), Rain of Arrows (3), White Queen (3)
