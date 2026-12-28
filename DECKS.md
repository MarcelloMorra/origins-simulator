# Origins TCG — deck grind results

_Run #22 · 770 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 64% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 57%→79%)_
Bagheera, Bass Reeves, Bullseye, Cockatrice, Dark Omen, Don Quixote, Galahad, Heroic Charge, Li'l Billy Goat Gruff, Red Knight, Stroke of Midnight, Three Blind Mice
_school swaps: Jabberwock → Cockatrice; Frog Prince → Three Blind Mice; Ali Baba → Heroic Charge_

### 55% — Three Not So Little Pigs  _(Island 1, schooled 57%→75%)_
Blow the House Down, Cockatrice, Count Orlok, Esmeralda, Gargoyle, Jabberwock, Mowgli, Old MacDonald, Reinforcements, Rumple, The Green Knight, Tweedledum
_school swaps: Bridge Troll → Tweedledum; Asanbosam → Blow the House Down_

### 50% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 57%→71%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Galahad, Humpty, Imhotep, Lancelot, Li'l Billy Goat Gruff, Stroke of Midnight, Thumbelina
_school swaps: Bullseye → Stroke of Midnight; Don Quixote → Imhotep_

### 50% — Robin Hood  _(Island 4)_
Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Gargoyle, Grendel, Lady of the Lake, Little John, Stroke of Midnight, Watson, White Queen, Wicked Witch of the West

### 48% — Legion of the Dead  _(Island 2)_
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### 46% — Van Helsing  _(Island 3, schooled 50%→61%)_
Buffalo Bill, Cockatrice, Fairy Godmother, Galahad, Hare, Morgiana, Phuong Hoang, Rain of Arrows, Stroke of Midnight, Toto, Tweedledum, White Queen
_school swaps: Reinforcements → Fairy Godmother; Huck Finn → Hare_

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **76%** _(sim 66%)_ — Island 3
- **68%** _(sim 76%)_ — Pigs Tempo (CC)
- **63%** _(sim 60%)_ — Island 2
- **63%** _(sim 60%)_ — Legion Control (CC)
- **62%** _(sim 59%)_ — Legion Rumble (CC)
- **61%** _(sim 68%)_ — Pigs Beatdown (CC)
- **60%** _(raw — no cal data)_ — Island 4
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **57%** _(sim 48%)_ — Van Helsing Spellbook (CC)
- **57%** _(sim 64%)_ — Island 1
- **54%** _(sim 45%)_ — Van Helsing Midrange (CC)
- **52%** _(sim 22%)_ — Wicked Stepmother (CC)
- **49%** _(sim 57%)_ — Pigs Swarm (CC)
- **48%** _(sim 30%)_ — Dorothy Move (CC)
- **48%** _(sim 55%)_ — Pigs Aggro (CC)
- **46%** _(sim 42%)_ — Legion Spellbook (CC)
- **46%** _(sim 53%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 36%)_ — Van Helsing Control (CC)
- **43%** _(sim 51%)_ — Pigs Grendel (CC)
- **41%** _(sim 49%)_ — Pigs Midnight (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **37%** _(sim 38%)_ — King Arthur Midrange (CC)
- **36%** _(sim 43%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Asanbosam, Bridge Troll, Cockatrice, Count Orlok, Esmeralda, Gargoyle, Jabberwock, Mowgli, Old MacDonald, Reinforcements, Rumple, The Green Knight

### Island 2 — Legion of the Dead
Bagheera, Bass Reeves, Don Quixote, Esmeralda, Frog Prince, Grendel, Jack-in-the-Box, King Shahryar, Old MacDonald, Rain of Arrows, Roo, White Queen

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Cockatrice, Eeyore, Ellen Trechend, Esmeralda, Gargoyle, Grendel, Lady of the Lake, Little John, Stroke of Midnight, Watson, White Queen, Wicked Witch of the West

## Card strength signal (appearances in the top-half decks)

Bagheera (5), Bass Reeves (5), Don Quixote (5), Li'l Billy Goat Gruff (5), Count Orlok (5), Galahad (4), Watson (4), Boitata (4), Forbidden Knowledge (4), Obliterate (4), Ali Baba (3), Bullseye (3), Dark Omen (3), Jabberwock (3), Stroke of Midnight (3)
