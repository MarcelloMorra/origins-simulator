/*
 * Origins TCG — find the locations we DON'T implement (or whose text differs) and print the GAME's exact rules.
 * Reads the game's LocationData (authoritative Description + ability Comments) and compares to our locations.json
 * + the handlers registered in locations.js. Prints a to-do list with the real rules, so we can implement them.
 * Usage: node validate_locations.js [LocationData dir]   (auto-finds; read-only)
 */
const fs = require('fs'), path = require('path'), os = require('os');
function findDir(explicit, leaf) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const root = path.join(os.homedir(), 'Library/Application Support/io.koingames.originstcg.game/Data/production');
  let found = null;
  (function walk(d, depth) { if (found || depth > 4) return; let e; try { e = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const x of e) { if (!x.isDirectory()) continue; const p = path.join(d, x.name); if (x.name === leaf) { found = p; return; } walk(p, depth + 1); } })(root, 0);
  return found;
}
const dir = findDir(process.argv[2], 'LocationData');
if (!dir) { console.error('LocationData dir not found (is the game installed?).'); process.exit(1); }

const slug = (s) => String(s || '').toLowerCase().replace(/['’‘ʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // drop apostrophes (our convention: "treasurers-office")
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function comments(node, out) { if (!node || typeof node !== 'object') return; if (Array.isArray(node)) { for (const x of node) comments(x, out); return; } if (node.Comment) out.push(node.Comment); for (const k of Object.keys(node)) if (k !== 'Comment') comments(node[k], out); }

// game locations
const gameLocs = {};
for (const f of fs.readdirSync(dir)) { if (!f.endsWith('.json')) continue; let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; } if (!d.Name) continue; const cm = []; comments(d.Abilities, cm); gameLocs[slug(d.Name)] = { key: d.Key, name: d.Name, desc: strip(d.Description), comments: cm }; }

// ours
let ourJson = []; try { ourJson = require('./data/locations.json'); } catch {}
const ourSlugs = new Set(ourJson.map((l) => l.slug || slug(l.name)));
// a location slug counts as handled if it's referenced in locations.js OR engine.js (engine handles some directly:
// cost-auras in effectiveCost, repeat-on-death/reveal in fire(), regen in damageBarrier, mana-battery in draw…)
const src = fs.readFileSync(path.join(__dirname, 'locations.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
const handled = new Set();
for (const m of src.matchAll(/['"]([a-z0-9][a-z0-9-]{2,})['"]/g)) handled.add(m[1]);

const gameKeys = Object.keys(gameLocs);
const notImplemented = gameKeys.filter((s) => !handled.has(s)).map((s) => gameLocs[s]);
const notInOurData = gameKeys.filter((s) => !ourSlugs.has(s)).map((s) => gameLocs[s]);

console.log(`Game: ${gameKeys.length} locations · ours handled: ${[...handled].filter((h) => gameLocs[h]).length} · locations.json: ${ourJson.length}\n`);
console.log(`## In the game but NOT in our data/locations.json (${notInOurData.length})`);
for (const l of notInOurData) console.log(`  [${l.key}] ${l.name} — ${l.desc}`);
console.log(`\n## NOT implemented in locations.js (${notImplemented.length}) — with the GAME's exact rules:\n`);
for (const l of notImplemented) {
  console.log(`### ${l.name}  (slug: ${slug(l.name)}, ${l.key})`);
  console.log(`  DESC: ${l.desc}`);
  for (const c of l.comments.slice(0, 3)) console.log(`  RULE: ${strip(c)}`);
  console.log('');
}
