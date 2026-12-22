# Origins TCG — deck grind results

_Run #6 · 248 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 64% — Three Not So Little Pigs  _(Island 1, schooled 68%→71%)_
Ali Baba, Cockatrice, Count Orlok, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight
_school swaps: Don Quixote → Ali Baba_

### 55% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 68%→75%)_
Ali Baba, Bagheera, Bass Reeves, Dark Omen, Don Quixote, Frog Prince, Galahad, Jabberwock, Li'l Billy Goat Gruff, Rain of Arrows, Red Knight, Stroke of Midnight
_school swaps: Bullseye → Rain of Arrows_

### 54% — Three Not So Little Pigs  _(Pigs Midnight (CC), schooled 36%→68%)_
Christopher Robin, Flying Monkey, Golden Egg, Grendel, Jabberwock, Jack, Morgiana, Reinforcements, Scarecrow, Stroke of Midnight, White Queen, Wicked Witch of the West
_school swaps: Balor → Christopher Robin; Dark Omen → White Queen; Poison Apple → Jack; Boogeyman → Reinforcements_

### 45% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 50%→64%)_
Ali Baba, Axe Throw, Bagheera, Beast, Beauty, Bullseye, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina, Toto
_school swaps: Don Quixote → Toto; Bass Reeves → Beauty_

### 38% — Three Not So Little Pigs  _(Pigs Aggro (CC), schooled 64%→75%)_
Bullseye, Don Quixote, Galahad, Humpty, Imhotep, Li'l Billy Goat Gruff, Obliterate, Rain of Arrows, Scarecrow, Three Blind Mice, Three Musketeers, Watson
_school swaps: Jabberwock → Humpty; Mary → Obliterate; Dark Omen → Imhotep_

### 35% — Legion of the Dead  _(Island 2, schooled 54%→61%)_
Asanbosam, Beast, Billy, Boitata, Christopher Robin, Cowardly Lion, Don Quixote, Itsy Bitsy Spider, Jabberwock, Scarecrow, Thumbelina, Trash for Treasure
_school swaps: White Queen → Trash for Treasure_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **63%** _(sim 71%)_ — Island 1
- **60%** _(sim 57%)_ — Island 2
- **60%** _(sim 67%)_ — Pigs Tempo (CC)
- **58%** _(sim 65%)_ — Pigs Beatdown (CC)
- **57%** _(sim 53%)_ — Legion Control (CC)
- **56%** _(sim 26%)_ — Wicked Stepmother (CC)
- **53%** _(sim 43%)_ — Island 3
- **50%** _(sim 47%)_ — Legion Rumble (CC)
- **50%** _(sim 58%)_ — Pigs Midnight (CC)
- **49%** _(sim 40%)_ — Van Helsing Midrange (CC)
- **49%** _(sim 57%)_ — Pigs Aggro (CC)
- **48%** _(sim 45%)_ — Legion Midrange (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **47%** _(sim 29%)_ — Dorothy Move (CC)
- **46%** _(sim 42%)_ — Legion Grendel (CC)
- **46%** _(raw — no cal data)_ — Island 4
- **44%** _(sim 45%)_ — King Arthur Midrange (CC)
- **43%** _(sim 34%)_ — Van Helsing Control (CC)
- **43%** _(sim 39%)_ — Legion Spellbook (CC)
- **41%** _(sim 32%)_ — Van Helsing Spellbook (CC)
- **39%** _(sim 47%)_ — Pigs Grendel (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **37%** _(sim 45%)_ — Pigs Swarm (CC)
- **32%** _(sim 39%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Cockatrice, Count Orlok, Don Quixote, Eeyore, Esmeralda, Fairy Godmother, Golden Egg, Musketeer, Paul Bunyan, Prince Charming, Reinforcements, Stroke of Midnight

### Island 2 — Legion of the Dead
Asanbosam, Beast, Billy, Boitata, Christopher Robin, Cowardly Lion, Don Quixote, Itsy Bitsy Spider, Jabberwock, Scarecrow, Thumbelina, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Count Orlok, Cowardly Lion, Doppelganger, Eeyore, Esmeralda, Impundulu, Poison Apple, Puck, Reinforcements, Searing Light, Watson

### Island 4 — Robin Hood
Asanbosam, Count Orlok, Franken Bride, Itsy Bitsy Spider, Jack, Lightning Strike, Mind Palace, Morgiana, Mowgli, Musketeer, Old MacDonald, Paul Bunyan

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Jabberwock (6), Count Orlok (5), Dark Omen (5), Golden Egg (4), Li'l Billy Goat Gruff (4), Boogeyman (4), Scarecrow (4), Watson (4), Obliterate (4), Stroke of Midnight (3), Paul Bunyan (3), Ali Baba (3), Bagheera (3), Bass Reeves (3)
