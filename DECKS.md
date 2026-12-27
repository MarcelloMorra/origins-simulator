# Origins TCG — deck grind results

_Run #19 · 680 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 64% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 63% — Three Not So Little Pigs  _(Island 1, schooled 71%→79%)_
Cockatrice, Esmeralda, Heroic Charge, Jabberwock, Lightning Strike, Mummy, Rumple, Scarecrow, Shahrazad, Thumbelina, Watson, White Queen
_school swaps: Big Bad Wolf → Mummy_

### 55% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 64%→79%)_
Ali Baba, Bagheera, Bass Reeves, Bridge Troll, Dark Omen, Don Quixote, Frog Prince, Jabberwock, Lancelot, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Bullseye → Bridge Troll; Galahad → Lancelot_

### 50% — Legion of the Dead  _(Island 2)_
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### 38% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 50%→71%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Genie, Huck Finn, Humpty, Lancelot, Thumbelina
_school swaps: Li'l Billy Goat Gruff → Huck Finn; Galahad → Genie_

### 35% — Legion of the Dead  _(Legion Midrange (CC))_
Bagheera, Bass Reeves, Boitata, Bridge Troll, Count Orlok, Don Quixote, En Passant, Forbidden Knowledge, Li'l Billy Goat Gruff, Obliterate, Paul Bunyan, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **72%** _(sim 63%)_ — Island 3
- **67%** _(sim 75%)_ — Island 1
- **66%** _(sim 74%)_ — Pigs Tempo (CC)
- **63%** _(sim 60%)_ — Island 2
- **62%** _(sim 59%)_ — Legion Midrange (CC)
- **61%** _(sim 58%)_ — Legion Rumble (CC)
- **60%** _(sim 57%)_ — Legion Control (CC)
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **58%** _(raw — no cal data)_ — Island 4
- **57%** _(sim 53%)_ — Legion Grendel (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **55%** _(sim 46%)_ — Van Helsing Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **45%** _(sim 52%)_ — Pigs Grendel (CC)
- **43%** _(sim 34%)_ — Van Helsing Control (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **39%** _(sim 47%)_ — Pigs Midnight (CC)
- **35%** _(sim 42%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Big Bad Wolf, Cockatrice, Esmeralda, Heroic Charge, Jabberwock, Lightning Strike, Rumple, Scarecrow, Shahrazad, Thumbelina, Watson, White Queen

### Island 2 — Legion of the Dead
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Gargoyle, Grendel, Lady of the Lake, Little John, Stroke of Midnight, Watson, White Queen, Wicked Witch of the West

## Card strength signal (appearances in the top-half decks)

Watson (5), Bagheera (5), Don Quixote (5), Scarecrow (4), White Queen (4), Bass Reeves (4), Galahad (4), Li'l Billy Goat Gruff (4), Boitata (4), Count Orlok (4), Forbidden Knowledge (4), Obliterate (4), Jabberwock (3), Esmeralda (3), Cockatrice (3)
