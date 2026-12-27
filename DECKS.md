# Origins TCG — deck grind results

_Run #20 · 704 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 60% — Three Not So Little Pigs  _(Island 1, schooled 75%→79%)_
Blue Knight, Cockatrice, Cowardly Lion, Dark Omen, Esmeralda, Fairy Godmother, Heroic Charge, Obliterate, Piglet, Shahrazad, Stroke of Midnight, Watson
_school swaps: Balor → Blue Knight_

### 53% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 68%→79%)_
Bass Reeves, Bullseye, Cockatrice, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Koschei, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Bagheera → Koschei; Ali Baba → Cockatrice_

### 50% — Legion of the Dead  _(Island 2)_
Balor, Beast, Captain Ahab, Esmeralda, Frog Prince, Gargoyle, Grendel, It's Alive, Koschei, Morgiana, Roo, White Queen

### 45% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 64%→75%)_
Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, The Green Knight, Thumbelina
_school swaps: Ali Baba → The Green Knight_

### 45% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 28% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **74%** _(sim 71%)_ — Island 2
- **72%** _(sim 63%)_ — Island 3
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **64%** _(sim 72%)_ — Island 1
- **64%** _(sim 72%)_ — Pigs Beatdown (CC)
- **62%** _(sim 59%)_ — Legion Control (CC)
- **58%** _(raw — no cal data)_ — Island 4
- **57%** _(sim 53%)_ — Legion Grendel (CC)
- **57%** _(sim 53%)_ — Legion Midrange (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **53%** _(sim 43%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Aggro (CC)
- **48%** _(sim 55%)_ — Pigs Swarm (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 43%)_ — Legion Spellbook (CC)
- **45%** _(sim 52%)_ — Pigs Grendel (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **39%** _(sim 47%)_ — Pigs Midnight (CC)
- **38%** _(sim 46%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Balor, Cockatrice, Cowardly Lion, Dark Omen, Esmeralda, Fairy Godmother, Heroic Charge, Obliterate, Piglet, Shahrazad, Stroke of Midnight, Watson

### Island 2 — Legion of the Dead
Balor, Beast, Captain Ahab, Esmeralda, Frog Prince, Gargoyle, Grendel, It's Alive, Koschei, Morgiana, Roo, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Gargoyle, Grendel, Lady of the Lake, Little John, Stroke of Midnight, Watson, White Queen, Wicked Witch of the West

## Card strength signal (appearances in the top-half decks)

Dark Omen (4), Galahad (4), Li'l Billy Goat Gruff (4), Stroke of Midnight (4), Watson (4), Ali Baba (3), Bagheera (3), Bass Reeves (3), Bullseye (3), Don Quixote (3), Esmeralda (3), Obliterate (3), Cockatrice (3), Beast (3), White Queen (3)
