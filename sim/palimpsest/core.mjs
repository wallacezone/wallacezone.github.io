// Palimpsest: pure economy. No DOM, no clock, no randomness: the game can import it as it is.
import { C, READERS, TRACE_UPS, METHODS, FAMILIES, WORDS, LEAF1_ORDER, LEAVES } from './data.mjs';

// ---------- text ----------
const linePieces = (line, lang = 'en') => (Array.isArray(line) ? line : line[lang]);
export const LEAF = LEAVES.map(l => {
  const lines = l.lines.map(x => linePieces(x).map(p => p[0]));
  const pieces = lines.flat();
  return { id: l.id, lines, pieces, words: [...new Set(pieces)] };
});
export function renderLine(leaf, i, lang, known = null) {
  const line = LEAVES[leaf - 1].lines[i];
  return linePieces(line, lang).map(p => {
    const text = (Array.isArray(line) ? p[lang === 'en' ? 1 : 2] : p[1]).split('|');
    if (known && !known.has(p[0])) return '•'.repeat(WORDS[p[0]].len);
    return text[known ? known.get(p[0]) : 0] ?? text[0];
  }).join(' ');
}

// ---------- state ----------
export function newState() {
  return {
    t: 0, signs: 0, earned: 0, traced: 0,
    readers: READERS.map(() => 0),
    ups: new Set(),
    words: new Map([['river', 0]]), // word -> index of the reading
    order: [],                      // words deciphered, in order
    leaves: 1,                      // leaves available
    desk: [1],
    line: null,                     // { leaf, i, end }
    recent: [],                     // last lines read, newest first
    act: 0, scrapes: 0, editions: 0,
    memo: {},                       // derived values, dropped at every purchase or move
  };
}
export const clone = s => ({ ...s, readers: [...s.readers], ups: new Set(s.ups), words: new Map(s.words),
  order: [...s.order], desk: [...s.desk], recent: [...s.recent], memo: {} });

export const isLegible = (s, leaf) => LEAF[leaf - 1].words.every(w => s.words.has(w));
export const lineLegible = (s, leaf, i) => LEAF[leaf - 1].lines[i].every(w => s.words.has(w));

// ---------- bonuses ----------
function family(s, w) {
  const d = WORDS[w], i = d.fam.length > 1 ? s.words.get(w) : 0;
  return { fam: d.fam[i], reader: d.reader?.[i] ?? null };
}
// Exponent of each known word: 1 per open leaf, LEGIBLE_EXP if that leaf is fully legible.
export function bonuses(s, withLine = false) {
  if (withLine) return computeBonuses(s, true);
  return s.memo.b ??= computeBonuses(s, false);
}
function computeBonuses(s, withLine) {
  const b = { all: 1, reader: READERS.map(() => 1), work: 1, speech: 1, endings: 1 };
  const add = (w, exp) => {
    const { fam, reader } = family(s, w), m = FAMILIES[fam].mult ** exp;
    if (fam === 'water') b.all *= m;
    else if (fam === 'people') b.reader[reader] *= m;
    else b[fam] *= m;
  };
  for (const id of s.desk) {
    const exp = isLegible(s, id) ? C.LEGIBLE_EXP : 1;
    for (const w of LEAF[id - 1].words) if (s.words.has(w)) add(w, exp);
  }
  if (withLine && s.line) { // echo: only words that raise output
    const exp = isLegible(s, s.line.leaf) ? C.LEGIBLE_EXP : 1;
    for (const w of new Set(LEAF[s.line.leaf - 1].lines[s.line.i]))
      if (['water', 'people'].includes(family(s, w).fam)) add(w, exp);
  }
  return b;
}

// ---------- output ----------
export const milestoneMult = n => C.MILESTONE_MULT ** C.MILESTONES.filter(m => n >= m).length;
const UP_IDS = READERS.map(r => C.UPGRADE_AT.map((_, k) => `${r.id}-${k + 1}`));
export function readerOutputs(s, b = bonuses(s)) {
  return READERS.map((r, i) => {
    const n = s.readers[i];
    if (!n) return 0;
    let m = milestoneMult(n) * b.all * b.reader[i];
    for (let k = 0; k < C.UPGRADE_AT.length; k++) if (s.ups.has(UP_IDS[i][k])) m *= C.UPGRADE_MULT;
    for (const x of METHODS) if (x.to === i && s.ups.has(x.id)) m *= 1 + x.per * s.readers[x.from];
    return n * r.out * m;
  });
}
const sum = a => a.reduce((x, y) => x + y, 0);
export const unattended = s => s.memo.un ??= sum(readerOutputs(s));
export function attended(s) { // output while the current line is read aloud
  const base = unattended(s);
  if (!s.line || !base) return base;
  return s.memo[`${s.line.leaf}.${s.line.i}`] ??= base * Math.min(C.READ_CAP, C.READ_MULT * sum(readerOutputs(s, bonuses(s, true))) / base);
}
export const traceValue = s => C.TRACE_VALUE * TRACE_UPS.reduce((m, u) => (s.ups.has(u.id) ? m * u.mult : m), 1);

// ---------- costs ----------
export const readerPrice = (s, i) => READERS[i].cost * bonuses(s).work;
export const geomCost = (b, r, k, n) => b * r ** k * (r ** n - 1) / (r - 1);
export const geomMax = (b, r, k, c) => {
  if (c < b * r ** k) return 0;
  const n = Math.floor(Math.log(c * (r - 1) / (b * r ** k) + 1) / Math.log(r) + 1e-9);
  return geomCost(b, r, k, n) <= c ? n : n - 1;
};
export const readerCost = (s, i, n = 1) => geomCost(readerPrice(s, i), C.READER_R, s.readers[i], n);
export const readerMax = (s, i) => geomMax(readerPrice(s, i), C.READER_R, s.readers[i], s.signs);

export function wordContext(s, w) { // best share of known pieces around the word
  let best = 0;
  for (const l of LEAF.slice(0, s.leaves)) {
    if (!l.words.includes(w)) continue;
    const others = l.pieces.filter(p => p !== w);
    best = Math.max(best, others.filter(p => s.words.has(p)).length / others.length);
  }
  return best;
}
// Price of the (k+1)-th word before length, context and discounts: growth accelerates.
export const wordBase = k => C.WORD_BASE * C.WORD_A ** k * C.WORD_B ** (k * (k - 1) / 2);
export function wordCost(s, w) {
  const len = (1 + WORDS[w].len) / 3;
  const ctx = C.WORD_CTX - (C.WORD_CTX - 1) * wordContext(s, w);
  return wordBase(s.order.length) * len * ctx * bonuses(s).speech;
}
export function candidates(s) {
  const out = new Set();
  if (!isLegible(s, 1)) out.add(LEAF1_ORDER.find(w => !s.words.has(w)));
  for (const l of LEAF.slice(1, s.leaves)) for (const w of l.words)
    if (!s.words.has(w) && !LEAF1_ORDER.includes(w)) out.add(w);
  return [...out];
}

// ---------- shop ----------
export function visibleUpgrades(s) {
  const list = [];
  READERS.forEach((r, i) => C.UPGRADE_AT.forEach((at, k) => {
    const id = UP_IDS[i][k];
    if (s.readers[i] >= at && !s.ups.has(id))
      list.push({ id, cost: C.UPGRADE_COST * r.cost * C.READER_R ** at });
  }));
  for (const u of TRACE_UPS) if (s.traced >= u.traced && !s.ups.has(u.id)) list.push({ id: u.id, cost: u.cost, trace: true });
  for (const m of METHODS) if (m.leaf <= s.leaves && isLegible(s, m.leaf) && !s.ups.has(m.id)
    && s.readers[m.to] > 0) list.push({ id: m.id, cost: methodCost(m) });
  return list;
}
export const methodCost = m => 10 * READERS[m.to].cost;
export const visibleReaders = s => { // everything owned plus the next one
  const last = s.readers.reduce((a, n, i) => (n ? i : a), -1);
  return READERS.map((_, i) => i).filter(i => i <= last + 1 && s.order.length >= (READERS[i].words ?? 0)
    && s.scrapes >= (READERS[i].scrapes ?? 0) && s.editions >= (READERS[i].editions ?? 0));
};

function pay(s, cost) {
  if (cost > s.signs * (1 + 1e-12)) return false;
  s.signs = Math.max(0, s.signs - cost);
  s.memo = {};
  return true;
}
export function buyReader(s, i, n = 1) {
  if (n < 1 || !visibleReaders(s).includes(i) || !pay(s, readerCost(s, i, n))) return false;
  s.readers[i] += n;
  return true;
}
export function buyUpgrade(s, id) {
  const u = visibleUpgrades(s).find(x => x.id === id);
  if (!u || !pay(s, u.cost)) return false;
  s.ups.add(id);
  return true;
}
export function buyWord(s, w, reading = 0) {
  if (!candidates(s).includes(w) || !pay(s, wordCost(s, w))) return false;
  s.words.set(w, reading);
  s.order.push(w);
  s.memo = {};
  // Leaf 2 appears with the 4th word; every later leaf when the previous one is fully legible.
  if (s.leaves === 1 && s.order.length >= 4) openLeaf(s);
  while (s.leaves >= 2 && s.leaves < LEAF.length && isLegible(s, s.leaves)) openLeaf(s);
  return true;
}
function openLeaf(s) {
  s.leaves += 1;
  if (s.desk.length < C.DESK_SLOTS) s.desk.push(s.leaves);
}
export const moveCost = s => C.MOVE_SECONDS * unattended(s);
export const deskUnlocked = s => s.leaves >= 3 && LEAF[2].words.some(w => s.words.has(w) && s.order.indexOf(w) >= 10);
export function setDesk(s, desk) {
  const moved = desk.filter(x => !s.desk.includes(x)).length;
  if (!deskUnlocked(s) || desk.length > C.DESK_SLOTS || new Set(desk).size < desk.length || desk.some(x => x > s.leaves)) return false;
  if (!pay(s, moved * moveCost(s))) return false;
  s.desk = [...desk];
  s.memo = {};
  if (s.line && !desk.includes(s.line.leaf)) s.line = null;
  return true;
}

// ---------- reading aloud ----------
export function readableLines(s) {
  const all = s.desk.flatMap(leaf => LEAF[leaf - 1].lines.map((_, i) => ({ leaf, i })).filter(l => lineLegible(s, l.leaf, l.i)));
  const rest = s.recent.slice(0, Math.min(2, all.length - 1));
  return all.filter(l => !rest.includes(`${l.leaf}.${l.i}`));
}
export function startLine(s, leaf, i) {
  if (s.line || !readableLines(s).some(l => l.leaf === leaf && l.i === i)) return false;
  s.line = { leaf, i, end: s.t + C.LINE_SECONDS[s.act] };
  s.recent = [`${leaf}.${i}`, ...s.recent].slice(0, 2);
  return true;
}

// ---------- time ----------
// Between two purchases output is constant except when a line ends, so any interval is exact.
export function advance(s, dt, tracesPerSecond = 0) {
  const end = s.t + dt;
  while (s.t < end - 1e-9) {
    const stop = s.line ? Math.min(end, s.line.end) : end;
    const h = Math.max(0, stop - s.t);
    const tr = Math.min(tracesPerSecond, C.TRACE_MAX) * h;
    const gain = attended(s) * h + tr * traceValue(s);
    s.signs += gain; s.earned += gain; s.traced += tr * traceValue(s);
    s.t = stop;
    if (s.line && s.t >= s.line.end - 1e-9) s.line = null;
  }
  s.t = end;
  return s;
}
export function offline(s, seconds) {
  const paid = Math.min(seconds, C.OFFLINE_CAP);
  const lineLeft = s.line ? Math.min(paid, s.line.end - s.t) : 0;
  const start = s.t;
  if (lineLeft > 0) advance(s, lineLeft);
  const gain = unattended(s) * (paid - lineLeft) * C.OFFLINE_EFF;
  s.signs += gain; s.earned += gain;
  s.t = start + seconds;
  s.line = null;
  return s;
}
export const actOneDone = s => LEAF.slice(0, 5).every(l => isLegible(s, l.id));
