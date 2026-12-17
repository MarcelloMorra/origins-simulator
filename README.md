# Origins TCG — Simulator & Deck Optimizer (Strada B)

Goal: build a faithful simulator of **Origins TCG** (Koin Games, Steam appid 4429430),
then run self-play / evolutionary search over decks to discover the highest win-rate
deck — the "infinite tests" idea. This is the discover-a-new-optimum path, distinct
from just reading community meta sites (originsvault / originsmeta).

## Status

- **Phase 2 — abilities: IN PROGRESS.** Framework DONE: On Reveal / On Death triggers
  (`revealPhase`, death-sweep `fire`), effect primitives (`api`: across/deal/summonRandom/
  enemies/allies/draw), and combat keywords [K1]–[K6] (First Strike/Double Attack/Deathtouch/
  Trample/Shield) auto-applied from each card's `keywords` field (28 cards covered free).
  Card-specific effects live in `abilities.js` keyed by code — grow batch by batch
  (**14/~198**: batch 0 Black Knight/Three Blind Mice; batch 1 Scarecrow, Piglet, Bagheera,
  Tuck, Little John, Rumple, Frog Prince, Mad Hatter, Jack, Moby, Tweedledum, Cheshire).
  Keyword semantics [K1]–[K7] all CONFIRMED by Marcello. `node test_engine.js` → 32/32.
- **Phase 1 — engine core: DONE (skeleton).** `engine.js` runs full matches with vanilla
  minions + 2 random agents. Sanity: 2000 mirror matches → 50.0%/50.0%, avg 9.2 rounds, no
  crashes. ⚠️ Combat resolution uses DOCUMENTED ASSUMPTIONS [A1]–[A7] (see engine.js header)
  that must be validated against the real game before Phase 2, or the whole sim is garbage-in.
  Run: `node engine.js [N]`.
- **Phase 0 — card data: DONE.** `data/cards.json` = 218 cards scraped from
  originsvault.net (no public API; SSR HTML parsed). Fields per card:
  `code, name, mana, power, health, rarity, type, alignment, number, keywords[], ability, set, isToken`.
  Coverage: 179 Minions (full stats) + 39 Spells (no power/health) ; rarity/type/number 218/218 ;
  ability text 202/218 (16 vanilla, no text). Re-run: `node scrape_cards.js` (`--sample` for 4).

## The game (rules, confirmed)

Marvel-Snap-like. ~7-min matches, **simultaneous reveal** (both players draw/plan/act
at once). **3 lanes/locations**, each holds 3 cards per player; locations have random
effects (pool of 100+, rotating). Win by destroying **2 barriers** (HP 20, regen 40).
Deck = **25 cards** (2× of 12 non-legendary + 1 legendary). Start 4 cards, mulligan once,
draw 1/round. Mana 2 → 10 (+1/round). Keywords: On Reveal, On Death, First Strike,
Double Attack, Deathtouch, Trample, Snipe, Shield, …

## The honest hard part

Card abilities are stored as **natural-language text** (e.g. "On Reveal: Summon a Not So
Little Pig [3⚔/3♥] with Trample on a random space"). The data gives us the text, but the
**simulator requires each effect to be hand-coded** into game logic. ~200 cards have
abilities; that's the bulk of the work — essentially re-implementing the game card by
card. Plus the 100+ location effects. Everything else (board, combat, search) is standard.

## Plan

- **Phase 1 — engine core:** board/lanes, mana, simultaneous reveal, combat, barriers,
  draw/mulligan. Run random-vs-random matches with vanilla minions only. (No abilities yet.)
- **Phase 2 — abilities:** implement keywords first (On Reveal/On Death/Trample/First
  Strike/Deathtouch/Double Attack/Snipe/Shield), then card-specific effects. Incremental;
  each card gets a small effect function keyed by `code`. This is the long pole.
- **Phase 3 — locations:** encode location effects (big second chunk).
- **Phase 4 — optimizer:** self-play baseline agent (greedy/MCTS), then evolutionary /
  tournament search over 25-card decks to maximize win-rate vs the field.
- **Validation:** cross-check emergent win-rates against community meta (originsmeta /
  originsvault) to catch simulator inaccuracies. Garbage-in-garbage-out risk is real.

## Caveat

Game is in **Early Access** — cards/balance change (originsmeta "metashifting" patches).
The sim needs maintenance as the card pool/rules shift; re-run the scraper after patches.

## Files

- `scrape_cards.js` — card database scraper (originsvault SSR → `data/cards.json`).
- `data/cards.json` — the 218-card database.
