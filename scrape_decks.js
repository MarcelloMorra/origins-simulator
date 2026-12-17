/*
 * Origins TCG — deck scraper (node, no WebFetch) for the daily meta-watch in GitHub Actions.
 *
 * Deck pages on originsmeta.com and originsvault.net are server-rendered: the card NAMES appear in the
 * raw HTML. We extract a decklist by matching our known 163 card names against the page (word-boundary),
 * which in practice yields exactly the 13 distinct cards (12 non-legendary + 1 legendary) with little noise.
 *
 *   node scrape_decks.js deck <url>          → print {legend, cards[]} (or why it couldn't resolve)
 *   node scrape_decks.js list <index-url>    → print candidate deck slugs/paths found on an index page
 */
const E = require('./engine');
const POOL = E.loadCards();
const deEnt = (s) => String(s).replace(/&#x27;|&#39;/g, "'").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function getHtml(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (origins-sim meta-watch)' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
  return deEnt(await r.text());
}

// which known cards are named on the page (longest names first so "Billy Goat Gruff" wins over "Billy")
function cardsInHtml(html) {
  const byLen = POOL.slice().sort((a, b) => b.name.length - a.name.length);
  const found = [];
  const taken = new Set();
  for (const c of byLen) {
    if (taken.has(c.code)) continue;
    const re = new RegExp('(^|[>"\\s(\\[])' + esc(deEnt(c.name)) + '($|[<"\\s).,\\]])');
    if (re.test(html)) { found.push(c); taken.add(c.code); }
  }
  return found;
}

function extractDeck(html) {
  const found = cardsInHtml(html);
  const legends = found.filter((c) => c.rarity === 'Legendary');
  const nonLeg = found.filter((c) => c.rarity !== 'Legendary');
  if (legends.length === 1 && nonLeg.length === 12) return { ok: true, legend: legends[0].name, cards: nonLeg.map((c) => c.name) };
  return { ok: false, legendCount: legends.length, nonLegCount: nonLeg.length, legends: legends.map((c) => c.name), cards: nonLeg.map((c) => c.name) };
}

// pull candidate deck paths from an index page's hrefs
function listSlugs(html) {
  const out = new Set();
  const re = /\/(?:[a-z]{2}\/)?(?:decks\/community\/[A-Za-z0-9-]+|decks\/[A-Za-z0-9_-]+|tournaments\/[A-Za-z0-9-]+\/[A-Za-z0-9-]+)/g;
  let m;
  while ((m = re.exec(html))) out.add(m[0]);
  return [...out];
}

async function main() {
  const [mode, url] = process.argv.slice(2);
  if (mode === 'deck' && url) {
    const d = extractDeck(await getHtml(url));
    console.log(JSON.stringify(d, null, 2));
  } else if (mode === 'list' && url) {
    console.log(listSlugs(await getHtml(url)).join('\n'));
  } else {
    console.log('usage: node scrape_decks.js deck <url> | list <index-url>');
  }
}
if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { getHtml, extractDeck, listSlugs, cardsInHtml };
