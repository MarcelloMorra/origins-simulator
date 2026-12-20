/*
 * Origins TCG — validate our data/engine against the GAME'S OWN authoritative rules data.
 * The game ships CardBaseData JSON locally (per-card: ManaCost/Power/Health/Rarity/Type/AbilityDescription +
 * the real ability rules). This cross-checks our scraped data/cards.json + implemented abilities.js handlers
 * against it and reports mismatches: wrong stats, wrong ability text, missing/stale cards.
 *
 * Usage: node validate_vs_game.js            (auto-finds the game data; or pass a CardBaseData dir as arg 1)
 * Read-only: prints a report, writes nothing.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

// ── locate the game's CardBaseData dir ──
function findCardBaseData(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const root = path.join(os.homedir(), 'Library/Application Support/io.koingames.originstcg.game/Data/production');
  let found = null;
  (function walk(d, depth) {
    if (found || depth > 4) return;
    let entries; try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) { if (!e.isDirectory()) continue; const p = path.join(d, e.name); if (e.name === 'CardBaseData') { found = p; return; } walk(p, depth + 1); }
  })(root, 0);
  return found;
}
const dir = findCardBaseData(process.argv[2]);
if (!dir) { console.error('Could not find the game CardBaseData dir (is Origins TCG installed?).'); process.exit(1); }
console.log('Game data:', dir.replace(os.homedir(), '~'));

// ── load game cards (authoritative) ──
const game = {};
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.json')) continue;
  try { const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (d.Key) game[d.Key] = d; } catch { /* skip */ }
}
console.log(`Loaded ${Object.keys(game).length} game cards.\n`);

// ── load ours ──
const ours = require('./data/cards.json'); // [{code,name,mana,power,health,rarity,type,ability,...}]
const byCode = new Map(ours.map((c) => [c.code, c]));
// implemented ability codes (abilities.js registry keys like  C00262_MB: {  )
const absrc = fs.readFileSync(path.join(__dirname, 'abilities.js'), 'utf8');
const implemented = new Set();
for (const m of absrc.matchAll(/^\s*(C\d{5}_[A-Z]{2})\s*:/gm)) implemented.add(m[1]);

const deEnt = (s) => String(s || '').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const stripText = (s) => deEnt(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/[^a-z0-9 ]/g, '');

// ── compare ──
const statMiss = [], textMiss = [], missingFromOurs = [], staleInOurs = [], rarityMiss = [];
for (const [key, g] of Object.entries(game)) {
  const o = byCode.get(key);
  if (!o) { if (g.IsCollectible) missingFromOurs.push(`${key} ${g.Name} (${g.Type}, ${g.Rarity})`); continue; }
  // stats (spells have no power/health)
  const diffs = [];
  if (g.ManaCost != null && Number(o.mana) !== Number(g.ManaCost)) diffs.push(`mana ${o.mana}≠${g.ManaCost}`);
  if (g.Type === 'Minion') {
    if (g.Power != null && Number(o.power) !== Number(g.Power)) diffs.push(`power ${o.power}≠${g.Power}`);
    if (g.Health != null && Number(o.health) !== Number(g.Health)) diffs.push(`health ${o.health}≠${g.Health}`);
  }
  if (diffs.length) statMiss.push(`${key} ${g.Name}: ${diffs.join(', ')}`);
  // rarity (case-insensitive)
  if (o.rarity && g.Rarity && o.rarity.toLowerCase() !== g.Rarity.toLowerCase()) rarityMiss.push(`${key} ${g.Name}: rarity "${o.rarity}"≠"${g.Rarity}"`);
  // ability text (only where we IMPLEMENT it). The game text uses {Placeholders} + numbers that our scrape has
  // already resolved — strip placeholders/numbers/symbols so only a REAL WORDING difference is flagged (a benign
  // template-vs-filled diff disappears; a genuine discrepancy — our code likely wrong — remains).
  if (implemented.has(key)) {
    const wording = (s) => stripText(s).replace(/description[a-z]*/g, '').replace(/[0-9]/g, '').replace(/\s+/g, ' ').trim();
    const go = wording(g.AbilityDescription), oo = wording(o.ability);
    if (go && oo !== go) textMiss.push({ key, name: g.Name, game: g.AbilityDescription, ours: o.ability });
  }
}
for (const o of ours) { if (!game[o.code]) staleInOurs.push(`${o.code} ${o.name}`); }

// ── report ──
const show = (title, arr, n = 999) => { console.log(`\n## ${title} (${arr.length})`); arr.slice(0, n).forEach((x) => console.log('  ' + x)); if (arr.length > n) console.log(`  … +${arr.length - n} more`); };
show('STAT mismatches (our scrape vs game ManaCost/Power/Health)', statMiss);
show('RARITY mismatches', rarityMiss);
show('COLLECTIBLE game cards MISSING from our cards.json', missingFromOurs);
show('Cards in OURS but not in game data (stale/hidden?)', staleInOurs, 40);
console.log(`\n## ABILITY-TEXT differences on IMPLEMENTED cards (${textMiss.length}) — eyeball these (our code may be wrong)`);
for (const t of textMiss.slice(0, 25)) { console.log(`\n  [${t.key}] ${t.name}`); console.log(`    GAME: ${deEnt(t.game).replace(/<[^>]+>/g, '').replace(/\n/g, ' / ')}`); console.log(`    OURS: ${deEnt(t.ours)}`); }
if (textMiss.length > 25) console.log(`\n  … +${textMiss.length - 25} more text diffs`);
console.log(`\nSummary: ${statMiss.length} stat, ${rarityMiss.length} rarity, ${missingFromOurs.length} missing, ${staleInOurs.length} stale, ${textMiss.length} text diffs.`);
