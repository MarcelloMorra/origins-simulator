# Origins TCG — deck grind results

_Run #13 · 460 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 71% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 57%→79%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Red Knight, Reinforcements, Stroke of Midnight
_school swaps: Frog Prince → Reinforcements_

### 55% — Robin Hood  _(Island 4)_
Christopher Robin, Don Quixote, Esmeralda, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Queen Guinevere, Reinforcements, Roo, Thumbelina

### 50% — Three Not So Little Pigs  _(Pigs Beatdown (CC))_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina

### 45% — Three Not So Little Pigs  _(Pigs Aggro (CC))_
Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Mary, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson

### 44% — Legion of the Dead  _(Island 2, schooled 57%→82%)_
Aladdin, Baba Yaga, Bullseye, Cockatrice, Franken Bride, Gargoyle, Jekyll, Paul Bunyan, Queen Guinevere, Reinforcements, Watson, Wicked Stepsisters
_school swaps: Puck → Franken Bride; Thumbelina → Paul Bunyan; Count Orlok → Watson; Esmeralda → Aladdin_

### 39% — Robin Hood  _(Island 3, schooled 46%→61%)_
Bandersnatch, Beast, Billy, Buffalo Bill, Esmeralda, Fairy Godmother, First Aid, Impundulu, Prince Charming, Sinbad, Stroke of Midnight, White Queen
_school swaps: Van Helsing → Robin Hood; Toto → Bandersnatch_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **76%** _(sim 66%)_ — Island 3
- **71%** _(sim 67%)_ — Island 2
- **66%** _(sim 74%)_ — Pigs Tempo (CC)
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **65%** _(raw — no cal data)_ — Island 4
- **60%** _(sim 51%)_ — Van Helsing Spellbook (CC)
- **59%** _(sim 55%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Grendel (CC)
- **59%** _(sim 66%)_ — Pigs Beatdown (CC)
- **58%** _(sim 54%)_ — Legion Midrange (CC)
- **55%** _(sim 63%)_ — Pigs Aggro (CC)
- **52%** _(sim 60%)_ — Island 1
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **51%** _(sim 48%)_ — Legion Spellbook (CC)
- **51%** _(sim 41%)_ — Van Helsing Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Grendel (CC)
- **46%** _(sim 53%)_ — Pigs Swarm (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 52%)_ — Pigs Midnight (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **43%** _(sim 25%)_ — Dorothy Move (CC)
- **38%** _(sim 39%)_ — King Arthur Midrange (CC)
- **38%** _(sim 46%)_ — Pigs Ramp (CC)
- **34%** _(sim 41%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Baloo, Beast, Cockatrice, Esmeralda, Frog Prince, King Shahryar, Marian, Mummy, Musketeer, Prince Charming, Three Blind Mice, Tin Woodman

### Island 2 — Legion of the Dead
Baba Yaga, Bullseye, Cockatrice, Count Orlok, Esmeralda, Gargoyle, Jekyll, Puck, Queen Guinevere, Reinforcements, Thumbelina, Wicked Stepsisters

### Island 3 — Van Helsing
Beast, Billy, Buffalo Bill, Esmeralda, Fairy Godmother, First Aid, Impundulu, Prince Charming, Sinbad, Stroke of Midnight, Toto, White Queen

### Island 4 — Robin Hood
Christopher Robin, Don Quixote, Esmeralda, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Queen Guinevere, Reinforcements, Roo, Thumbelina

## Card strength signal (appearances in the top-half decks)

Don Quixote (5), Count Orlok (5), Obliterate (5), Bagheera (4), Bullseye (4), Dark Omen (4), Jabberwock (4), Li'l Billy Goat Gruff (4), Esmeralda (4), Watson (4), Boitata (4), Forbidden Knowledge (4), Ali Baba (3), Bass Reeves (3), Galahad (3)
