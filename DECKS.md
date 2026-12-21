# Origins TCG — deck grind results

_Run #4 · 169 cumulative generations across 3 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 66% — Three Not So Little Pigs  _(Island 1, schooled 71%→75%)_
Cockatrice, Count Orlok, Don Quixote, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Stroke of Midnight, Watson
_school swaps: Reinforcements → Watson_

### 63% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 61%→79%)_
Ali Baba, Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Galahad, Jabberwock, Li'l Billy Goat Gruff, Marian, Stroke of Midnight, Three Musketeers
_school swaps: Red Knight → Marian; Frog Prince → Three Musketeers_

### 46% — Three Not So Little Pigs  _(Pigs Aggro (CC), schooled 61%→68%)_
Billy, Bullseye, Dark Omen, Galahad, Jabberwock, Li'l Billy Goat Gruff, Rain of Arrows, Rumple, Scarecrow, Three Blind Mice, Three Musketeers, Watson
_school swaps: Mary → Billy; Don Quixote → Rumple_

### 39% — Van Helsing  _(Island 3, schooled 36%→64%)_
Baby Bear, Count Orlok, Eeyore, Forbidden Knowledge, Quasimodo, Red Knight, Reinforcements, Shahrazad, Sinbad, Sorcerer's Apprentice, Stroke of Midnight, Watson
_school swaps: Fairy Godmother → Quasimodo; Frank's Monster → Sorcerer's Apprentice; Jack → Baby Bear_

### 36% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 50%→71%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Thumbelina, Tweedledum, Twister Toss
_school swaps: Lancelot → Twister Toss; Li'l Billy Goat Gruff → Tweedledum_

### 29% — Three Not So Little Pigs  _(Pigs Midnight (CC), schooled 36%→57%)_
Balor, Banshee, Boogeyman, Dark Omen, Flying Monkey, Golden Egg, Grendel, Morgiana, Poison Apple, Scarecrow, Stroke of Midnight, Wicked Witch of the West
_school swaps: Dark Omen → Banshee; Jabberwock → Dark Omen_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **67%** _(sim 58%)_ — Island 3
- **64%** _(sim 72%)_ — Island 1
- **60%** _(sim 57%)_ — Island 2
- **59%** _(sim 67%)_ — Pigs Tempo (CC)
- **57%** _(sim 27%)_ — Wicked Stepmother (CC)
- **57%** _(sim 65%)_ — Pigs Beatdown (CC)
- **56%** _(sim 52%)_ — Legion Control (CC)
- **51%** _(sim 42%)_ — Van Helsing Midrange (CC)
- **50%** _(sim 47%)_ — Legion Rumble (CC)
- **50%** _(sim 47%)_ — Legion Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Aggro (CC)
- **49%** _(sim 57%)_ — Pigs Midnight (CC)
- **48%** _(sim 56%)_ — Pigs Orlok Control (CC)
- **46%** _(sim 28%)_ — Dorothy Move (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **44%** _(sim 41%)_ — Legion Grendel (CC)
- **42%** _(sim 43%)_ — King Arthur Midrange (CC)
- **42%** _(sim 39%)_ — Legion Spellbook (CC)
- **41%** _(sim 32%)_ — Van Helsing Spellbook (CC)
- **39%** _(sim 47%)_ — Pigs Grendel (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **33%** _(sim 41%)_ — Pigs Orlok (CC)
- **32%** _(sim 40%)_ — Pigs Swarm (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Cockatrice, Count Orlok, Don Quixote, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight

### Island 2 — Legion of the Dead
Asanbosam, Beast, Billy, Boitata, Christopher Robin, Cowardly Lion, Don Quixote, Itsy Bitsy Spider, Jabberwock, Scarecrow, Thumbelina, White Queen

### Island 3 — Van Helsing
Count Orlok, Eeyore, Fairy Godmother, Forbidden Knowledge, Frank's Monster, Jack, Red Knight, Reinforcements, Shahrazad, Sinbad, Stroke of Midnight, Watson

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Count Orlok (6), Jabberwock (6), Watson (6), Dark Omen (5), Forbidden Knowledge (5), Obliterate (5), Stroke of Midnight (4), Bagheera (4), Li'l Billy Goat Gruff (4), Scarecrow (4), Boitata (4), Golden Egg (3), Ali Baba (3), Bass Reeves (3)
