// The three players of the GDD, section 2.
import { C, READERS, METHODS, WORDS } from './data.mjs';
import * as E from './core.mjs';

const H = 3600, M = 60, DAY = 86400;
const sessionsActive = d => [[0, 45], [300, 345], [630, 675], [810, 855]].map(([a, b]) => [d * DAY + a * M, d * DAY + b * M]);
const every = days => f => Array.from({ length: days }, (_, d) => f(d)).flat();

export const PROFILES = {
  active: {
    look: 5, uptime: 0.80, trace: [4, 2], save: [10, 45], reading: 0,
    sessions: every(30)(sessionsActive), shop: shopActive, desk: deskActive, line: lineNext,
  },
  optimizer: {
    look: 2, uptime: 0.95, trace: [6, 4], save: [0, 0], reading: 'best',
    sessions: every(30)(sessionsActive), shop: shopOptimizer, desk: deskOptimizer, line: lineBest,
  },
  idle: {
    look: 3, uptime: 0.80, trace: [4, 0], save: [0, 0], reading: 1,
    sessions: [[0, 10 * M], ...Array.from({ length: 90 }, (_, k) => [(k + 1) * 8 * H, (k + 1) * 8 * H + 2 * M])],
    shop: shopIdle, desk: () => null, line: lineNext,
  },
};
export const bulkUnlocked = s => s.readers[C.BULK_AT_READER] > 0;

// Each shop function returns the next purchase, or null to wait.
const words = s => E.candidates(s).map(w => ({ kind: 'word', id: w, cost: E.wordCost(s, w) }));
const ups = s => E.visibleUpgrades(s).map(u => ({ kind: 'upgrade', id: u.id, cost: u.cost, trace: u.trace }));
const readers = s => E.visibleReaders(s).map(i => ({ kind: 'reader', id: i, n: 1, cost: E.readerCost(s, i) }));
const by = f => (a, b) => f(a) - f(b);
const lastOwned = s => s.readers.reduce((a, n, i) => (n ? i : a), -1);

// Extra unattended output of a purchase, kept in the state memo until something is bought.
const gainOf = (s, x) => (s.memo.g ??= {})[`${x.id}x${x.n ?? 1}`] ??= (() => {
  const z = E.clone(s); z.signs = Infinity; apply(z, x); return E.unattended(z) - E.unattended(s);
})();
// After minute 10 nobody bothers with a reader that raises output by less than 1%.
const worth = (s, x, ctx) => ctx.online < 600 || gainOf(s, x) >= 0.01 * E.unattended(s);
// Once x10 is unlocked, a reader already owned 10 times is bought ten at a time.
const pack = (s, x) => (bulkUnlocked(s) && s.readers[x.id] >= 10 ? { ...x, n: 10, cost: E.readerCost(s, x.id, 10) } : x);

function shopActive(s, p, ctx) {
  const w = words(s).sort(by(x => x.cost)), u = ups(s).sort(by(x => x.cost)), r = readers(s);
  if (w[0]?.cost <= s.signs) return w[0];
  const uu = u.find(x => x.cost <= s.signs);
  if (uu) return uu;
  const limit = p.save[ctx.online < 600 ? 0 : 1];
  const fresh = r.filter(x => !s.readers[x.id]);
  const soon = [...w.slice(0, 1), ...u.slice(0, 1), ...fresh].some(x => x.cost > s.signs && (x.cost - s.signs) / ctx.rate < limit);
  const ok = x => x.cost <= s.signs && worth(s, x, ctx);
  // After a minute with nothing bought, a single unit will do.
  const buy = r.map(x => pack(s, x)).filter(ok).pop() ?? (ctx.waited >= 60 ? r.filter(ok).pop() : null);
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
  if (x.kind === 'upgrade') return E.buyUpgrade(s, x.id);
  return E.buyReader(s, x.id, x.n);
}
export function bestReading(s, w) {
  if (WORDS[w].fam.length < 2) return 0;
  const out = [0, 1].map(r => { const z = E.clone(s); z.words.set(w, r); const b = E.bonuses(z);
    return E.unattended(z) / b.work ** 0.5; });
  return out[1] > out[0] ? 1 : 0;
}
const SAVE_FOR_WORD = 120; // s
function shopOptimizer(s, p, ctx) {
  // The gain of each purchase changes only when something is bought, so it is kept in the state memo.
  const gains = s.memo.gains ??= [...words(s), ...ups(s), ...readers(s).map(x => { const y = pack(s, x); return y.cost > 60 * ctx.rate ? x : y; })].map(x => {
    const z = E.clone(s); z.signs = Infinity; apply(z, x, x.kind === 'word' ? bestReading(s, x.id) : 0);
    return { ...x, out: E.unattended(z) - E.unattended(s), hand: E.traceValue(z) - E.traceValue(s) };
  });
  let best = null, spare = null;
  for (const x of gains) {
    if (x.kind === 'word' && x.cost <= s.signs) {        // progress word
      if (x.cost <= Math.max(600 * ctx.rate, s.signs / 2)) return x;
      spare ??= x;                                         // bought if nothing else is worth it
    }
    const gain = x.out * ctx.mult + x.hand * ctx.trace;
    if (gain <= 0 || (ctx.online >= 600 && x.out < 0.01 * E.unattended(s))) continue;
    const score = Math.max(0, x.cost - s.signs) / ctx.rate + x.cost / gain; // payback, wait included
    if (!best || score < best.score) best = { ...x, score };
  }
  // Saves for the next word when it is close, as long as the opening is over.
  const next = gains.filter(x => x.kind === 'word').sort(by(x => x.cost))[0];
  if (ctx.online >= 600 && next?.cost > s.signs && (next.cost - s.signs) / ctx.rate <= SAVE_FOR_WORD) return null;
  if (!best) return spare;
  if (best.cost > s.signs) return null;
  return best;
}

// Desk
function deskActive(s) {
  const legible = []; for (let l = s.leaves; l >= 1; l--) if (E.isLegible(s, l)) legible.push(l);
  const want = legible.slice(0, C.DESK_SLOTS);
  return want.length === C.DESK_SLOTS && want.some(x => !s.desk.includes(x)) ? want : null;
}
export function pairs(n) { const o = []; for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) o.push([a, b]); return o; }
export const deskValue = (s, d) => { const z = E.clone(s); z.desk = d; z.line = null; return E.unattended(z) / E.bonuses(z).work ** 0.5; };
function deskOptimizer(s) {
  const now = deskValue(s, s.desk), base = E.unattended(s);
  let best = null;
  for (const d of pairs(s.leaves)) {
    const moved = d.filter(x => !s.desk.includes(x)).length;
    const net = (deskValue(s, d) / now - 1) * base * 1800 - moved * C.MOVE_SECONDS * base; // 30 min horizon
    if (net > 0 && (!best || net > best.net)) best = { d, net };
  }
  return best?.d ?? null;
}

// Reading aloud
function lineNext(s) { return E.readableLines(s)[0] ?? null; }
function lineBest(s) {
  let best = null;
  for (const l of E.readableLines(s)) { const z = E.clone(s); z.line = { ...l, end: 1e18 }; const v = E.attended(z); if (!best || v > best.v) best = { ...l, v }; }
  return best;
}
