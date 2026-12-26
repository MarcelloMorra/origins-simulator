# Origins TCG — deck grind results

_Run #17 · 600 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 61% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 64%→86%)_
Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Cockatrice, Don Quixote, Galahad, Lancelot, Li'l Billy Goat Gruff, Sandman, Thumbelina
_school swaps: Ali Baba → Cockatrice; Humpty → Sandman_

### 57% — Three Not So Little Pigs  _(Island 1, schooled 64%→71%)_
Axe Throw, Barry, Buffalo Bill, Bullseye, Card Soldier, Don Quixote, Glinda, Jabberwock, Morgiana, Pied Piper, Reinforcements, Shield Maiden
_school swaps: White Queen → Morgiana_

### 56% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 46%→71%)_
Ali Baba, Bagheera, Bass Reeves, Bell Witch, Bullseye, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Morgiana, Red Knight, Stroke of Midnight
_school swaps: Dark Omen → Morgiana; Don Quixote → Bell Witch_

### 56% — Legion of the Dead  _(Island 2, schooled 57%→68%)_
Baloo, Billy, Count Orlok, Cowardly Lion, Esmeralda, Guy of Gisborne, Impundulu, Itsy Bitsy Spider, Mowgli, Musketeer, Rain of Arrows, White Queen
_school swaps: Bagheera → Rain of Arrows_

### 56% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 41% — Legion of the Dead  _(Legion Rumble (CC))_
Boitata, Butch Cassidy, Count Orlok, Dark Omen, El Charro Negro, Forbidden Knowledge, Obliterate, Roo, Rumple, Scarecrow, Sherlock, Watson

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **71%** _(sim 67%)_ — Island 2
- **71%** _(sim 78%)_ — Pigs Tempo (CC)
- **70%** _(sim 61%)_ — Island 3
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **62%** _(sim 70%)_ — Island 1
- **61%** _(sim 58%)_ — Legion Control (CC)
- **61%** _(sim 68%)_ — Pigs Beatdown (CC)
- **60%** _(sim 57%)_ — Legion Grendel (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 49%)_ — Van Helsing Spellbook (CC)
- **53%** _(sim 43%)_ — Van Helsing Midrange (CC)
- **52%** _(sim 60%)_ — Pigs Aggro (CC)
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **51%** _(sim 59%)_ — Pigs Swarm (CC)
- **50%** _(raw — no cal data)_ — Island 4
- **47%** _(sim 29%)_ — Dorothy Move (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Grendel (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 52%)_ — Pigs Midnight (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **38%** _(sim 46%)_ — Pigs Ramp (CC)
- **37%** _(sim 38%)_ — King Arthur Midrange (CC)
- **37%** _(sim 45%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Axe Throw, Barry, Buffalo Bill, Bullseye, Card Soldier, Don Quixote, Glinda, Jabberwock, Pied Piper, Reinforcements, Shield Maiden, White Queen

### Island 2 — Legion of the Dead
Bagheera, Baloo, Billy, Count Orlok, Cowardly Lion, Esmeralda, Guy of Gisborne, Impundulu, Itsy Bitsy Spider, Mowgli, Musketeer, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Aladdin, Ali Baba, Animate Object, Cockatrice, Dark Omen, Esmeralda, Fairy Godmother, Lady of the Lake, Obliterate, Red Knight, Toto, Watson

## Card strength signal (appearances in the top-half decks)

Bagheera (5), Don Quixote (5), Li'l Billy Goat Gruff (5), Count Orlok (5), Obliterate (5), Bass Reeves (4), Bullseye (4), Dark Omen (4), Galahad (4), Jabberwock (4), Boitata (4), Forbidden Knowledge (4), Watson (4), Ali Baba (3), Red Knight (3)
