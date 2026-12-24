# Origins TCG — deck grind results

_Run #12 · 421 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 60% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 50%→82%)_
Bagheera, Bass Reeves, Bullseye, Dark Omen, Don Quixote, Frog Prince, Galahad, Heroic Charge, Jabberwock, Phuong Hoang, Red Knight, Stroke of Midnight
_school swaps: Li'l Billy Goat Gruff → Heroic Charge; Ali Baba → Phuong Hoang_

### 60% — Legion of the Dead  _(Island 2, schooled 46%→79%)_
Aladdin, Bagheera, Bandersnatch, Christopher Robin, Don Quixote, Fairy Godmother, Gargoyle, Jabberwock, Red Knight, Stroke of Midnight, Three Blind Mice, White Queen
_school swaps: Cockatrice → Christopher Robin; Esmeralda → Three Blind Mice; Bullseye → Bagheera_

### 57% — Three Not So Little Pigs  _(Pigs Beatdown (CC), schooled 54%→75%)_
Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Ellen Trechend, Flying Monkey, Galahad, Lancelot, Li'l Billy Goat Gruff, Puck, Thumbelina
_school swaps: Ali Baba → Puck; Axe Throw → Flying Monkey; Humpty → Ellen Trechend_

### 53% — Three Not So Little Pigs  _(Island 1, schooled 36%→61%)_
Asanbosam, Banshee, Don Quixote, Eeyore, Esmeralda, Franken Bride, Galahad, Guy of Gisborne, Heroic Charge, Imhotep, Musketeer, Shahrazad
_school swaps: Gargoyle → Asanbosam; Bridge Troll → Little John; Little John → Musketeer_

### 45% — Van Helsing  _(Island 3)_
Beast, Billy, Buffalo Bill, Esmeralda, Fairy Godmother, First Aid, Impundulu, Prince Charming, Sinbad, Stroke of Midnight, Toto, White Queen

### 43% — Robin Hood  _(Island 4)_
Christopher Robin, Don Quixote, Esmeralda, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Queen Guinevere, Reinforcements, Roo, Thumbelina

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **73%** _(sim 64%)_ — Island 3
- **70%** _(sim 66%)_ — Island 2
- **65%** _(sim 73%)_ — Pigs Tempo (CC)
- **64%** _(sim 61%)_ — Legion Rumble (CC)
- **63%** _(raw — no cal data)_ — Island 4
- **60%** _(sim 67%)_ — Pigs Beatdown (CC)
- **59%** _(sim 66%)_ — Island 1
- **58%** _(sim 54%)_ — Legion Control (CC)
- **58%** _(sim 54%)_ — Legion Grendel (CC)
- **57%** _(sim 48%)_ — Van Helsing Spellbook (CC)
- **56%** _(sim 52%)_ — Legion Midrange (CC)
- **52%** _(sim 60%)_ — Pigs Aggro (CC)
- **51%** _(sim 21%)_ — Wicked Stepmother (CC)
- **48%** _(sim 45%)_ — Legion Spellbook (CC)
- **47%** _(sim 38%)_ — Van Helsing Midrange (CC)
- **47%** _(sim 54%)_ — Pigs Grendel (CC)
- **47%** _(sim 54%)_ — Pigs Swarm (CC)
- **45%** _(sim 52%)_ — Pigs Orlok Control (CC)
- **44%** _(sim 35%)_ — Van Helsing Control (CC)
- **43%** _(sim 25%)_ — Dorothy Move (CC)
- **40%** _(sim 48%)_ — Pigs Midnight (CC)
- **39%** _(sim 47%)_ — Pigs Ramp (CC)
- **37%** _(sim 38%)_ — King Arthur Midrange (CC)
- **36%** _(sim 43%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Banshee, Bridge Troll, Don Quixote, Eeyore, Esmeralda, Franken Bride, Galahad, Gargoyle, Guy of Gisborne, Heroic Charge, Imhotep, Shahrazad

### Island 2 — Legion of the Dead
Aladdin, Bandersnatch, Bullseye, Cockatrice, Don Quixote, Esmeralda, Fairy Godmother, Gargoyle, Jabberwock, Red Knight, Stroke of Midnight, White Queen

### Island 3 — Van Helsing
Beast, Billy, Buffalo Bill, Esmeralda, Fairy Godmother, First Aid, Impundulu, Prince Charming, Sinbad, Stroke of Midnight, Toto, White Queen

### Island 4 — Robin Hood
Christopher Robin, Don Quixote, Esmeralda, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Queen Guinevere, Reinforcements, Roo, Thumbelina

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Jabberwock (5), Bullseye (4), Dark Omen (4), Galahad (4), Li'l Billy Goat Gruff (4), Red Knight (4), Gargoyle (4), Esmeralda (4), Obliterate (4), Ali Baba (3), Bagheera (3), Bass Reeves (3), Stroke of Midnight (3), Beast (3)
