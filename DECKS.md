# Origins TCG — deck grind results

_Run #16 · 564 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 56% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 61%→75%)_
Ali Baba, Bagheera, Bullseye, Dark Omen, Don Quixote, Galahad, Glinda, Impundulu, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight
_school swaps: Frog Prince → Impundulu; Bass Reeves → Glinda_

### 55% — Three Not So Little Pigs  _(Island 1)_
Axe Throw, Barry, Buffalo Bill, Bullseye, Card Soldier, Don Quixote, Glinda, Jabberwock, Pied Piper, Reinforcements, Shield Maiden, White Queen

### 51% — Legion of the Dead  _(Island 2)_
Bagheera, Balor, Billy, Blue Knight, Don Quixote, Galahad, Golden Egg, Jack, Mind Palace, Mowgli, Obliterate, White Queen

### 50% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 45% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 57%→71%)_
Ali Baba, Axe Throw, Bagheera, Beast, Bullseye, Don Quixote, Galahad, Lancelot, Li'l Billy Goat Gruff, Sherlock, Thumbelina, Wicked Stepsisters
_school swaps: Humpty → Sherlock; Bass Reeves → Wicked Stepsisters_

### 38% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **73%** _(sim 64%)_ — Island 3
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **68%** _(sim 64%)_ — Island 2
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **62%** _(sim 70%)_ — Island 1
- **61%** _(sim 58%)_ — Legion Control (CC)
- **61%** _(sim 68%)_ — Pigs Beatdown (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **57%** _(sim 53%)_ — Legion Midrange (CC)
- **56%** _(sim 47%)_ — Van Helsing Spellbook (CC)
- **56%** _(sim 47%)_ — Van Helsing Midrange (CC)
- **51%** _(sim 59%)_ — Pigs Aggro (CC)
- **50%** _(sim 58%)_ — Pigs Swarm (CC)
- **50%** _(raw — no cal data)_ — Island 4
- **47%** _(sim 54%)_ — Pigs Grendel (CC)
- **47%** _(sim 54%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 36%)_ — Van Helsing Control (CC)
- **45%** _(sim 41%)_ — Legion Spellbook (CC)
- **45%** _(sim 52%)_ — Pigs Midnight (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **38%** _(sim 46%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Axe Throw, Barry, Buffalo Bill, Bullseye, Card Soldier, Don Quixote, Glinda, Jabberwock, Pied Piper, Reinforcements, Shield Maiden, White Queen

### Island 2 — Legion of the Dead
Bagheera, Balor, Billy, Blue Knight, Don Quixote, Galahad, Golden Egg, Jack, Mind Palace, Mowgli, Obliterate, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Buffalo Bill, Christopher Robin, Esmeralda, Flying Monkey, Grendel, Humpty, Itsy Bitsy Spider, Marian, Mowgli, Paul Bunyan, Rain of Arrows, Thumbelina

## Card strength signal (appearances in the top-half decks)

Don Quixote (5), Galahad (5), Obliterate (5), Bagheera (4), Bullseye (4), Dark Omen (4), Jabberwock (4), Li'l Billy Goat Gruff (4), Ali Baba (3), Bass Reeves (3), Red Knight (3), White Queen (3), Boitata (3), Count Orlok (3), Forbidden Knowledge (3)
