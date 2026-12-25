# Origins TCG — deck grind results

_Run #14 · 499 cumulative generations across 4 independent islands (anchored to distinct legendaries). Judged under the MCTS agent (rollouts=8). Caveats: the agent is heuristic (not perfect play), small-sample noise, and the real meta shifts each game patch — treat as directional._

## 🏆 Final MCTS verdict (6-deck tournament of the top ranked decks, 8 games/pairing/seat)

### 64% — Three Not So Little Pigs  _(Pigs Tempo (CC), schooled 54%→79%)_
Ali Baba, Balor, Bass Reeves, Bullseye, Esmeralda, Frog Prince, Galahad, Li'l Billy Goat Gruff, Pied Piper, Red Knight, Sinbad, Stroke of Midnight
_school swaps: Dark Omen → Pied Piper; Don Quixote → Balor; Jabberwock → Baloo; Bagheera → Sinbad; Baloo → Esmeralda_

### 59% — Three Not So Little Pigs  _(Island 1, schooled 46%→68%)_
Banshee, Bridge Troll, Don Quixote, Eeyore, Esmeralda, Galahad, Gargoyle, Guy of Gisborne, Huck Finn, Imhotep, Li'l Billy Goat Gruff, Little John
_school swaps: Shahrazad → Li'l Billy Goat Gruff; Franken Bride → Huck Finn; Heroic Charge → Little John_

### 53% — Van Helsing  _(Island 3)_
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### 51% — Robin Hood  _(Island 4, schooled 50%→61%)_
Christopher Robin, Don Quixote, Esmeralda, Gargoyle, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Little John, Queen Guinevere, Thumbelina
_school swaps: Reinforcements → Little John; Roo → Gargoyle_

### 46% — Legion of the Dead  _(Pigs Beatdown (CC), schooled 61%→68%)_
Ali Baba, Axe Throw, Bagheera, Bass Reeves, Beast, Bullseye, Don Quixote, Galahad, Humpty, Lancelot, Li'l Billy Goat Gruff, Thumbelina
_school swaps: Three Not So Little Pigs → Legion of the Dead_

### 40% — Legion of the Dead  _(Island 2)_
Banshee, Beast, Bigfoot, Bridge Troll, Frog Prince, Itsy Bitsy Spider, Little John, Morgiana, Reinforcements, Rumple, Sinbad, Stroke of Midnight

## Broad ranking — CALIBRATED win-rate (raw sim corrected toward the real Christmas Clash meta per legendary; re-sorted on calibrated)

- **73%** _(sim 64%)_ — Island 3
- **67%** _(sim 75%)_ — Pigs Tempo (CC)
- **65%** _(sim 62%)_ — Island 2
- **65%** _(sim 62%)_ — Legion Rumble (CC)
- **65%** _(raw — no cal data)_ — Island 4
- **62%** _(sim 70%)_ — Pigs Beatdown (CC)
- **61%** _(sim 58%)_ — Legion Grendel (CC)
- **61%** _(sim 68%)_ — Island 1
- **60%** _(sim 57%)_ — Legion Control (CC)
- **59%** _(sim 55%)_ — Legion Midrange (CC)
- **58%** _(sim 49%)_ — Van Helsing Spellbook (CC)
- **53%** _(sim 61%)_ — Pigs Aggro (CC)
- **53%** _(sim 43%)_ — Van Helsing Midrange (CC)
- **51%** _(sim 21%)_ — Wicked Stepmother (CC)
- **49%** _(sim 57%)_ — Pigs Swarm (CC)
- **48%** _(sim 45%)_ — Legion Spellbook (CC)
- **48%** _(sim 55%)_ — Pigs Grendel (CC)
- **48%** _(sim 55%)_ — Pigs Orlok Control (CC)
- **45%** _(sim 27%)_ — Dorothy Move (CC)
- **42%** _(sim 50%)_ — Pigs Midnight (CC)
- **42%** _(sim 33%)_ — Van Helsing Control (CC)
- **40%** _(sim 41%)_ — King Arthur Midrange (CC)
- **40%** _(sim 48%)_ — Pigs Ramp (CC)
- **37%** _(sim 45%)_ — Pigs Orlok (CC)

_Calibration = per-legendary (real − sim) deltas from data/calibration.json. It corrects the agent's known over-tempo/under-control bias (Pigs −7.6, Van Helsing +9.2, …) — fixes the archetype average, not per-deck nuance. Re-calibrate each tournament._

## Island champions (each island evolves independently → a distinct strain)

### Island 1 — Three Not So Little Pigs
Banshee, Bridge Troll, Don Quixote, Eeyore, Esmeralda, Franken Bride, Galahad, Gargoyle, Guy of Gisborne, Heroic Charge, Imhotep, Shahrazad

### Island 2 — Legion of the Dead
Banshee, Beast, Bigfoot, Bridge Troll, Frog Prince, Itsy Bitsy Spider, Little John, Morgiana, Reinforcements, Rumple, Sinbad, Stroke of Midnight

### Island 3 — Van Helsing
Buffalo Bill, Cockatrice, Galahad, Huck Finn, Morgiana, Phuong Hoang, Rain of Arrows, Reinforcements, Stroke of Midnight, Toto, Tweedledum, White Queen

### Island 4 — Robin Hood
Christopher Robin, Don Quixote, Esmeralda, Guy of Gisborne, Huck Finn, Itsy Bitsy Spider, Jabberwock, King Shahryar, Queen Guinevere, Reinforcements, Roo, Thumbelina

## Card strength signal (appearances in the top-half decks)

Don Quixote (6), Galahad (5), Li'l Billy Goat Gruff (5), Bagheera (4), Bass Reeves (4), Bridge Troll (4), Boitata (4), Count Orlok (4), Forbidden Knowledge (4), Obliterate (4), Ali Baba (3), Bullseye (3), Dark Omen (3), Jabberwock (3), Stroke of Midnight (3)
