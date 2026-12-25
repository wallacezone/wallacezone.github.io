// The three players of the GDD, section 2.
import { C, WORDS, VELLUM_SHOP, NOTES_SHOP } from './data.mjs';
import * as E from './core.mjs';

const H = 3600, M = 60, DAY = 86400;
const sessionsActive = d => [[0, 45], [300, 345], [630, 675], [810, 855]].map(([a, b]) => [d * DAY + a * M, d * DAY + b * M]);
const every = days => f => Array.from({ length: days }, (_, d) => f(d)).flat();

export const PROFILES = {
  active: {
    look: 5, uptime: 0.80, trace: [4, 2], save: [10, 45], reading: 0, leaf: 'low', hand: 0, spend: 'cheap', reset: resetActive,
    sessions: every(30)(sessionsActive), shop: shopActive, desk: deskActive, line: lineNext,
  },
  optimizer: {
    look: 2, uptime: 0.95, trace: [6, 4], save: [0, 0], reading: 'best', leaf: 'best', hand: 1, spend: 'cheap', reset: resetOptimizer,
    sessions: every(30)(sessionsActive), shop: shopOptimizer, desk: deskOptimizer, line: lineBest,
  },
  idle: {
    look: 3, uptime: 0.80, trace: [4, 0], save: [0, 0], reading: 1, leaf: 'high', hand: 2, spend: 'cheap', reset: resetIdle,
    sessions: [[0, 10 * M], ...Array.from({ length: 90 }, (_, k) => [(k + 1) * 8 * H, (k + 1) * 8 * H + 2 * M])],
    shop: shopIdle, desk: deskIdle, line: lineNext,
  },
};
export const bulkUnlocked = s => s.readers[C.BULK_AT_READER] > 0;

// Each shop function returns the next purchase, or null to wait.
const words = s => { // cheapest first; the price also falls while a line is read
  const f = E.heardFactor(s);
  s.bm.shop ??= [...E.candidates(s).map(w => ({ kind: 'word', id: w, base: E.wordCost(s, w) / f })),
    ...E.readableNotes(s).slice(0, 1).map(k => ({ kind: 'note', id: k, base: E.noteCost(s, k) / f }))].sort((a, b) => a.base - b.base);
  for (const x of s.bm.shop) x.cost = x.base * f * (1 + 1e-13);
  return s.bm.shop;
};
const ups = s => E.visibleUpgrades(s).map(u => ({ kind: 'upgrade', id: u.id, cost: u.cost, trace: u.trace }));
const readers = s => E.visibleReaders(s).map(i => ({ kind: 'reader', id: i, n: 1, cost: E.readerCost(s, i) }));
const by = f => (a, b) => f(a) - f(b);
const lastOwned = s => s.readers.reduce((a, n, i) => (n ? i : a), -1);

// Extra unattended output of a purchase, kept in the state memo until something is bought.
const gainOf = (s, x) => (x.kind === 'reader' ? E.gainReader(s, x.id, x.n ?? 1) : E.gainUpgrade(s, x.id));
// After minute 10 nobody bothers with a reader that raises output by less than 1%.
// From act 2 on they still take whatever costs less than 1% of the Signs held.
const petty = (s, x) => s.scrapes > 0 && x.cost <= 0.01 * s.signs;
const worth = (s, x, ctx) => ctx.online < 600 || petty(s, x) || gainOf(s, x) >= 0.01 * E.unattended(s);
// Once x10 is unlocked, a reader already owned 10 times is bought ten at a time.
// From act 2 on a rebuilding player buys as many as possible, when that is at least 20 units.
const pack = (s, x) => {
  if (s.scrapes && bulkUnlocked(s)) { const n = E.readerMax(s, x.id); if (n >= 20) return { ...x, n, cost: E.readerCost(s, x.id, n) }; }
  return bulkUnlocked(s) && s.readers[x.id] >= 10 ? { ...x, n: 10, cost: E.readerCost(s, x.id, 10) } : x;
};
// The Optimizer never spends more than a minute of output, or 1% of its Signs, on a pack.
const packBest = (s, x, rate) => {
  if (s.scrapes && bulkUnlocked(s)) { const n = E.readerFor(s, x.id, Math.max(0.01 * s.signs, Math.min(s.signs, 60 * rate))); if (n >= 10) return { ...x, n, cost: E.readerCost(s, x.id, n) }; }
  const y = pack(s, x); return y.cost > 60 * rate ? x : y;
};

// Alternatives to the cheapest text: the dearest it can pay, or the one that raises output most.
function otherWord(s, w, how) {
  if (how === 'dearest') return w.at(-1);
  const out = x => { if (x.kind === 'note') return 0; const z = E.clone(s); z.signs = Infinity; apply(z, x, 0); return E.unattended(z); };
  const v = w.map(out); return w[v.indexOf(Math.max(...v))];
}
function shopActive(s, p, ctx) {
  const w = words(s), u = ups(s).sort(by(x => x.cost)), r = readers(s);
  if (w[0]?.cost <= s.signs) return p.word ? otherWord(s, w.filter(x => x.cost <= s.signs), p.word) : w[0];
  const uu = u.find(x => x.cost <= s.signs);
  if (uu) return uu;
  const limit = p.save[ctx.online < 600 ? 0 : 1];
  const fresh = r.filter(x => !s.readers[x.id]);
  const soon = [...w.slice(0, 1), ...u.slice(0, 1), ...fresh].some(x => x.cost > s.signs && (x.cost - s.signs) / ctx.rate < limit);
  const ok = x => x.cost <= s.signs && worth(s, x, ctx);
  // After a minute with nothing bought, a single unit will do.
  const buy = r.map(x => pack(s, x)).filter(ok).pop() ?? (ctx.waited >= 60 ? r.filter(s.scrapes ? x => x.cost <= s.signs : ok).pop() : null);
  return !buy || (soon && s.readers[buy.id]) ? null : buy;
}
function shopIdle(s, p, ctx) {
  if (ctx.online < 600) return shopActive(s, PROFILES.active, ctx); // the opening is played like Active

  const w = words(s).filter(x => x.cost <= s.signs).sort(by(x => -x.cost));
  if (w[0]) return w[0];
  const u = ups(s).filter(x => x.cost <= s.signs).sort(by(x => x.cost));
  if (u[0]) return u[0];
  const buy = readers(s).filter(x => x.cost <= s.signs).pop();
  if (buy && bulkUnlocked(s)) { buy.n = E.readerMax(s, buy.id); buy.cost = E.readerCost(s, buy.id, buy.n); }
  return buy ?? null;
}
export function apply(s, x, reading = 0) {
  if (x.kind === 'word') return E.buyWord(s, x.id, reading);
  if (x.kind === 'note') return E.buyNote(s, x.id);
  if (x.kind === 'upgrade') return E.buyUpgrade(s, x.id);
  return E.buyReader(s, x.id, x.n);
}
// What a Desk is worth: output, corrected for cheaper readers and, after act 1, for words and Vellum.
const stateValue = z => { const b = E.bonuses(z); return E.unattended(z) / b.work ** 0.5 * (z.scrapes ? (b.endings / b.speech) ** 0.5 : 1); };
export function bestReading(s, w) {
  if (WORDS[w].fam.length < 2) return 0;
  const out = [0, 1].map(r => { const z = E.clone(s); z.words.set(w, r); return stateValue(z); });
  return out[1] > out[0] ? 1 : 0;
}
const SAVE_FOR_WORD = 120; // s
function shopOptimizer(s, p, ctx) {
  // The gain of each purchase changes only when something is bought, so it is kept in the state memo.
  const gains = s.memo.gains ??= [...words(s).filter(x => x.kind === 'word'), ...ups(s), ...readers(s).map(x => packBest(s, x, ctx.rate))].map(x => {
    if (x.kind !== 'word') return { ...x, out: gainOf(s, x), hand: x.trace ? E.traceValue(s) : 0 };
    const z = E.clone(s); z.signs = Infinity; apply(z, x, bestReading(s, x.id));
    return { ...x, out: E.unattended(z) - E.unattended(s), hand: E.traceValue(z) - E.traceValue(s) };
  });
  for (const x of gains) if (x.kind === 'word') x.cost = x.base * E.heardFactor(s) * (1 + 1e-13);
  const note = words(s).find(x => x.kind === 'note');
  if (note && note.cost <= s.signs) return note;
  const small = s.scrapes && gains.find(x => x.kind !== 'word' && petty(s, x));
  if (small) return small;
  let best = null, spare = null;
  // Progress word: the best payback among those it can afford, the cheapest if none raises output.
  const word = gains.filter(x => x.kind === 'word' && x.cost <= s.signs).reduce((a, x) => (!a || x.out / x.cost > a.out / a.cost ? x : a), null);
  if (word && word.cost <= Math.max(600 * ctx.rate, s.signs / 2)) return word;
  spare = word;                                            // bought if nothing else is worth it
  for (const x of gains) {
    const gain = x.out * ctx.mult + x.hand * ctx.trace;
    if (gain <= 0 || (ctx.online >= 600 && x.out < 0.01 * E.unattended(s))) continue;
    const score = Math.max(0, x.cost - s.signs) / ctx.rate + x.cost / gain; // payback, wait included
    if (!best || score < best.score) best = { ...x, score };
  }
  // Saves for the next word when it is close, as long as the opening is over.
  const next = words(s)[0];
  if (ctx.online >= 600 && next?.cost > s.signs && (next.cost - s.signs) / ctx.rate <= SAVE_FOR_WORD) return null;
  if (s.scrapes && ctx.waited >= 60 && (!best || best.cost > s.signs)) return spare ?? readers(s).filter(x => x.cost <= s.signs / (ctx.waited >= 300 ? 1 : 10)).pop() ?? null;
  if (!best) return spare;
  if (best.cost > s.signs) return ctx.waited >= 300 ? readers(s).filter(x => x.cost <= s.signs).pop() ?? null : null;
  return best;
}

// Desk
const newest = s => E.deskTexts(s).filter(id => E.isLegible(s, id)).sort((a, b) => b - a); // under-texts first, then the latest leaves
function pick(s, ids) { // one side per leaf
  const out = []; for (const id of ids) if (out.length < E.slots(s) && !out.some(x => E.leafOf(x) === E.leafOf(id))) out.push(id);
  return out;
}
function deskActive(s, p) { // `oldest`: a bad Desk on purpose, to measure what the Desk is worth
  const want = pick(s, p?.oldest ? newest(s).reverse() : newest(s));
  return want.length === E.slots(s) && want.some(x => !s.desk.includes(x)) ? want : null;
}
function deskIdle(s) {
  if (!s.freeDesk) return null;
  const known = id => E.LEAF[id - 1].words.filter(w => s.words.has(w)).length;
  const want = pick(s, E.deskTexts(s).sort((a, b) => known(b) - known(a) || b - a));
  return want.some(x => !s.desk.includes(x)) ? want : null;
}
export const deskValue = (s, d) => { const z = E.clone(s); z.desk = d; z.line = null; return stateValue(z); };
function deskOptimizer(s) {
  const base = E.unattended(s);
  if (!base) return s.freeDesk && s.scrapes ? deskFree(s) : null;
  if (s.freeDesk) return deskFree(s);
  const now = deskValue(s, s.desk), ids = E.deskTexts(s);
  let best = null;
  const tryDesk = d => {
    const moved = d.filter(x => !s.desk.includes(x)).length;
    const net = (deskValue(s, d) / now - 1) * base * 1800 - moved * C.MOVE_SECONDS * base; // 30 min horizon
    if (net > 0 && (!best || net > best.net)) best = { d, net };
  };
  if (E.slots(s) === 2) { for (const a of ids) for (const b of ids) if (a < b && E.leafOf(a) !== E.leafOf(b)) tryDesk([a, b]); }
  else for (const id of ids) for (let k = 0; k < s.desk.length; k++) {
    const d = s.desk.map((x, i) => (i === k ? id : x));
    if (!s.desk.includes(id) && new Set(d.map(E.leafOf)).size === d.length) tryDesk(d);
  }
  return best?.d ?? null;
}
// Free Desk at the start of a run: the output is judged with 10 units of every reader.
function deskFree(s) {
  const z = E.clone(s); z.readers = z.readers.map((_, i) => (E.visibleReaders({ ...z, readers: z.readers.map(() => 1) }).includes(i) ? 60 : 0));
  let d = pick(z, newest(z)), v = deskValue(z, d);
  for (let go = true; go;) {
    go = false;
    for (const id of E.deskTexts(z)) for (let k = 0; k < E.slots(z); k++) {
      const n = [...d]; n[k] = id;
      if (d.includes(id) || new Set(n.map(E.leafOf)).size !== n.length) continue;
      const w = deskValue(z, n); if (w > v * 1.0001) { v = w; d = n; go = true; }
    }
  }
  return d.some(x => !s.desk.includes(x)) ? d : null;
}

// Prestige: which reset, if any. ctx.left = seconds left in the session.
const ready = s => (E.editionReady(s) ? 'edition' : E.actOneDone(s) ? 'scrape' : null);
const gainM = (s, k) => (k === 'edition' ? E.editionM(s) : E.scrapeM(s));
// With a leaf to uncover every possible Scrape is worth it; without one they wait for a larger gain.
// `minM` is for the comparison of the choices: a player who waits longer before each Scrape.
const goodScrape = (s, p) => E.canScrape(s) && E.scrapeM(s) >= (p.minM ?? 0) && (E.scrapable(s).length > 0 || E.scrapeM(s) >= (p.bareM ?? BARE_M));
const BARE_M = 3;
const good = (s, k, p) => (k === 'edition' ? E.editionM(s) >= 1.5 : goodScrape(s, p));
function resetActive(s, p, ctx) {
  const k = ready(s);
  if (!k || ctx.left < 1200) return null;
  if (k === 'scrape' && !s.scrapes) return k;
  if (k === 'edition' && !s.editions) return k;
  if (good(s, k, p) && ctx.waited >= 60) return k;
  return k === 'edition' && goodScrape(s, p) && ctx.waited >= 60 ? 'scrape' : null;
}
function resetOptimizer(s, p, ctx) {
  const k = ready(s);
  if (!k) return null;
  const m = gainM(s, k), v = Math.log(m) / Math.max(1, s.t - ctx.runStart);
  s.memo.bestV = 0; ctx.track.best = ctx.track.kind === k ? Math.max(ctx.track.best, v) : v; ctx.track.kind = k;
  if (ctx.left < (k === 'edition' && s.editions ? 2400 : 1200)) return null; // a New Edition only with a whole session ahead
  if ((k === 'scrape' && !s.scrapes) || (k === 'edition' && !s.editions)) return k;
  if (good(s, k, p)) return v < ctx.track.best * 0.999 ? k : null;
  return k === 'edition' && goodScrape(s, p) && ctx.waited >= 60 ? 'scrape' : null;
}
function resetIdle(s, p, ctx) {
  const k = ready(s);
  if (!k || ctx.since > p.look) return null;
  if ((k === 'scrape' && !s.scrapes) || (k === 'edition' && !s.editions)) return k;
  return good(s, k, p) ? k : k === 'edition' && goodScrape(s, p) ? 'scrape' : null;
}
export function chooseLeaf(s, how) {
  const l = E.scrapable(s);
  if (!l.length) return null;
  if (how === 'low') return l[0];
  if (how === 'high') return l.at(-1);
  // the leaf whose under-text lights up the most known words
  const known = id => E.LEAF[id + E.UNDER - 1].words.filter(w => s.words.has(w)).length / E.LEAF[id + E.UNDER - 1].words.length;
  return l.reduce((a, b) => (known(b) > known(a) ? b : a));
}
// Spends Vellum and Notes. `how`: 'cheap' = always the cheapest level, or the id of the upgrade that comes first.
export function spend(s, how) {
  for (const [shop, cost, buy, purse] of [[VELLUM_SHOP, E.shopCost, E.buyShop, () => s.vellum], [NOTES_SHOP, E.studyCost, E.buyStudy, () => s.note]]) {
    for (;;) {
      const ids = Object.keys(shop), first = { quills: 0, glosses: 1, quires: 2 }[how];
      const o = ids.map((id, i) => ({ id, c: cost(s, id) * (i === first ? 1 / 27 : 1), real: cost(s, id) })).sort(by(x => x.c));
      const x = o.find(y => y.real <= purse() && buyable(s, shop, y.id));
      if (!x || !buy(s, x.id)) break;
    }
  }
}
const buyable = (s, shop, id) => (s.shop[id] ?? s.study[id]) < shop[id].max;

// Reading aloud
function lineNext(s) { return E.readableLines(s)[0] ?? null; }
function lineBest(s) {
  let best = null;
  for (const l of E.readableLines(s)) { const z = E.clone(s); z.line = { ...l, end: 1e18 }; const v = E.attended(z); if (!best || v > best.v) best = { ...l, v }; }
  return best;
}
