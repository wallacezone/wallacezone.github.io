// Palimpsest: pure economy. No DOM, no clock, no randomness: the game can import it as it is.
import { C, READERS, TRACE_UPS, METHODS, FAMILIES, WORDS, LEAF1_ORDER, TWINS, VELLUM_SHOP, NOTES_SHOP, HANDS } from './data.mjs';
import { LEAVES, NOTES, LAST_SENTENCE } from './texts.mjs';

// ---------- text ----------
// Texts are numbered 1-12 for the top texts and 13-24 for the under-texts of the same leaves.
export const UNDER = 12;
export const leafOf = id => (id > UNDER ? id - UNDER : id);
const SOURCE = [...LEAVES.map(l => l.top), ...LEAVES.map(l => l.under)];
const linePieces = (line, lang = 'en') => (Array.isArray(line) ? line : line[lang]);
export const LEAF = SOURCE.map((src, k) => {
  const lines = src.map(x => linePieces(x).map(p => p[0]));
  const pieces = lines.flat();
  return { id: k + 1, lines, pieces, words: [...new Set(pieces)] };
});
export function renderLine(id, i, lang, known = null) {
  const line = SOURCE[id - 1][i];
  return linePieces(line, lang).map(p => {
    const text = (Array.isArray(line) ? p[lang === 'en' ? 1 : 2] : p[1]).split('|');
    if (known && !known.has(p[0])) return '•'.repeat(WORDS[p[0]].len);
    return text[known ? known.get(p[0]) : 0] ?? text[0];
  }).join(' ');
}

// ---------- state ----------
export function newState() {
  return {
    t: 0, signs: 0, earned: 0, pulp: 0, total: 0, traced: 0,
    readers: READERS.map(() => 0),
    ups: new Set(),                 // upgrades and Methods of this run
    trace: new Set(),               // tracing upgrades, never lost
    words: new Map([['river', 0]]), // word -> index of the reading the player chose
    order: [],                      // words deciphered, in order
    heard: 0,                       // seconds of listening since the last text: reading aloud, plus a little of the quiet time from act 2 on
    fresh: 0,                       // texts read since the last reset
    settled: new Set(),             // Twin words settled
    notes: new Set(),               // margin notes read, as indexes
    leaves: 1,                      // top texts available
    scraped: new Set(),             // leaves scraped
    desk: [1], freeDesk: false,     // texts open; free to arrange at the start of a run
    line: null,                     // { leaf, i, end }
    recent: [],                     // last lines read, newest first
    scrapes: 0, editions: 0, hand: 0, hands: [],
    vellum: 0, vellumTotal: 0, shop: { quills: 0, glosses: 0, quires: 0 },
    note: 0, noteTotal: 0, study: { catalogue: 0, glossary: 0, apprentices: 0 },
    done: false,
    memo: {}, bm: {},               // derived values: dropped at every purchase; at every change of words or Desk
  };
}
export const clone = s => ({ ...s, readers: [...s.readers], ups: new Set(s.ups), trace: new Set(s.trace), words: new Map(s.words),
  order: [...s.order], settled: new Set(s.settled), notes: new Set(s.notes), scraped: new Set(s.scraped), desk: [...s.desk],
  recent: [...s.recent], hands: [...s.hands], shop: { ...s.shop }, study: { ...s.study }, memo: {}, bm: {} });
export const dirty = s => { s.memo = {}; s.bm = {}; };

export const act = s => (s.editions ? 2 : s.scrapes ? 1 : 0);
export const slots = s => C.DESK_SLOTS[Math.min(s.editions, 3)];
export const isLegible = (s, id) => LEAF[id - 1].words.every(w => s.words.has(w));
export const lineLegible = (s, id, i) => LEAF[id - 1].lines[i].every(w => s.words.has(w));
export const texts = s => LEAF.filter(l => (l.id <= UNDER ? l.id <= s.leaves : s.scraped.has(l.id - UNDER)));
// Texts that may lie on the Desk. Before the first New Edition a scraped leaf shows only its under-text.
export const deskTexts = s => texts(s).filter(l => l.id > UNDER || s.editions > 0 || !s.scraped.has(l.id)).map(l => l.id);

// ---------- bonuses ----------
// Weight of a known word on an open text, split by reading.
const textWeight = (s, id) => (isLegible(s, id) ? C.LEGIBLE_EXP : 1) * (id > UNDER ? C.UNDER_WEIGHT : 1)
  * (s.hand === 1 && id <= UNDER ? HANDS[1].mult : 1) * (s.hand === 4 && id > UNDER ? HANDS[4].mult : 1);
function weights(s, w, e) {
  const k = s.words.get(w), n = WORDS[w].fam.length;
  if (s.hand === 7 && s.desk.filter(d => LEAF[d - 1].words.includes(w)).length > 1) e *= HANDS[7].mult;
  if (n < 2) return [[0, e]];
  if (!s.settled.has(w)) return [[k, e]];
  if (s.hand === 5) return [[k, e * HANDS[5].weight], [1 - k, e * HANDS[5].weight]];
  return TWINS[w].holds === k ? [[k, e * C.TWIN_RIGHT]] : [[k, e], [1 - k, e * C.TWIN_OTHER]];
}
export const softWeight = (soft, x) => (x <= soft ? x : soft * (1 + Math.log(x / soft) / 2));
export function bonuses(s, withLine = false) {
  if (withLine) return s.bm[`l${s.line?.leaf}.${s.line?.i}`] ??= computeBonuses(s, true);
  return s.bm.b ??= computeBonuses(s, false);
}
function computeBonuses(s, withLine) {
  const w8 = { water: 0, people: READERS.map(() => 0), work: 0, speech: 0, endings: 0 }; // total weights
  const add = (w, e, echo) => {
    for (const [r, exp] of weights(s, w, e)) {
      const fam = WORDS[w].fam[r];
      if (fam === 'people') w8.people[WORDS[w].reader[r]] += exp;
      else if (fam === 'water' || !echo) w8[fam] += exp;
    }
  };
  for (const id of s.desk) { const e = textWeight(s, id); for (const w of LEAF[id - 1].words) if (s.words.has(w)) add(w, e, false); }
  if (withLine && s.line) { // echo: only words that raise output
    const e = textWeight(s, s.line.leaf);
    for (const w of new Set(LEAF[s.line.leaf - 1].lines[s.line.i])) add(w, e, true);
  }
  const f = (fam, x) => FAMILIES[fam].mult ** softWeight(FAMILIES[fam].soft, x);
  return { all: f('water', w8.water), reader: w8.people.map(x => f('people', x)), work: f('work', w8.work), speech: f('speech', w8.speech), endings: f('endings', w8.endings) };
}

// ---------- output ----------
export const vellumMult = (s, v = s.vellumTotal) => 1 + C.VELLUM_BONUS * v;
export const noteMult = (s, n = s.noteTotal) => 1 + C.NOTE_BONUS * n;
export const permanent = s => vellumMult(s) * noteMult(s) * C.LEAF_BONUS ** s.scraped.size * C.TEXT_BONUS ** Math.max(0, textCount(s) - 16) * VELLUM_SHOP.quills.mult ** s.shop.quills * NOTES_SHOP.catalogue.mult ** s.study.catalogue;
export const milestoneMult = n => { let m = 1; for (const at of C.MILESTONES) { if (n < at) break; m *= C.MILESTONE_MULT; } return m; };
const UP_IDS = READERS.map(r => C.UPGRADE_AT.map((_, k) => `${r.id}-${k + 1}`));
export const methodPer = (s, m) => m.per * (s.hand === 3 ? HANDS[3].mult : 1);
export function readerOutputs(s, b = bonuses(s)) {
  const p = permanent(s);
  return READERS.map((_, i) => oneOutput(s, i, b, p, s.readers[i], -1, 0));
}
// Output of reader i with n units; reader `j` counts as `nj` units inside Methods.
function oneOutput(s, i, b, p, n, j, nj) {
  if (!n) return 0;
  let m = milestoneMult(n) * b.all * b.reader[i] * p;
  if (s.ups.size) {
    for (let k = 0; k < C.UPGRADE_AT.length && s.readers[i] >= C.UPGRADE_AT[k]; k++) if (s.ups.has(UP_IDS[i][k])) m *= C.UPGRADE_MULT;
    for (const x of METHODS) if (x.to === i && s.ups.has(x.id)) m *= 1 + methodPer(s, x) * (x.from === j ? nj : s.readers[x.from]);
  }
  return n * READERS[i].out * m;
}
// Extra output of n more units of reader i, or of an upgrade, without buying.
export function gainReader(s, i, n) {
  const b = bonuses(s), p = permanent(s), outs = s.memo.outs ??= readerOutputs(s);
  let d = oneOutput(s, i, b, p, s.readers[i] + n, -1, 0) - outs[i];
  for (const x of METHODS) if (x.from === i && s.ups.has(x.id) && s.readers[x.to]) d += oneOutput(s, x.to, b, p, s.readers[x.to], i, s.readers[i] + n) - outs[x.to];
  return d;
}
const UP_READER = new Map(UP_IDS.flatMap((ids, i) => ids.map(id => [id, i])));
export function gainUpgrade(s, id) {
  const outs = s.memo.outs ??= readerOutputs(s), i = UP_READER.get(id);
  if (i !== undefined) return outs[i] * (C.UPGRADE_MULT - 1);
  const m = METHODS.find(x => x.id === id);
  return m ? outs[m.to] * methodPer(s, m) * s.readers[m.from] : 0;
}
const sum = a => a.reduce((x, y) => x + y, 0);
export const unattended = s => s.memo.un ??= sum(readerOutputs(s));
export function attended(s) { // output while the current line is read aloud
  const base = unattended(s);
  if (!s.line || !base) return base;
  return s.memo[`${s.line.leaf}.${s.line.i}`] ??= base * Math.min(C.READ_CAP, C.READ_MULT * sum(readerOutputs(s, bonuses(s, true))) / base);
}
export const traceValue = s => C.TRACE_VALUE * TRACE_UPS.reduce((m, u) => (s.trace.has(u.id) ? m * u.mult : m), 1) * permanent(s);

// ---------- costs ----------
export const growth = s => (s.hand === 2 ? HANDS[2].r : C.READER_R);
export const readerPrice = (s, i) => READERS[i].cost * bonuses(s).work;
export const geomCost = (b, r, k, n) => b * r ** k * (r ** n - 1) / (r - 1);
export const geomMax = (b, r, k, c) => {
  if (c < b * r ** k) return 0;
  const n = Math.floor(Math.log(c * (r - 1) / (b * r ** k) + 1) / Math.log(r) + 1e-9);
  return geomCost(b, r, k, n) <= c ? n : n - 1;
};
export const readerCost = (s, i, n = 1) => geomCost(readerPrice(s, i), growth(s), s.readers[i], n);
export const readerFor = (s, i, signs) => geomMax(readerPrice(s, i), growth(s), s.readers[i], signs);
export const readerMax = (s, i) => readerFor(s, i, s.signs);

export function wordContext(s, w) { // best share of known pieces around the word
  let best = 0;
  for (const l of texts(s)) {
    if (!l.words.includes(w)) continue;
    const others = l.pieces.filter(p => p !== w);
    best = Math.max(best, others.filter(p => s.words.has(p)).length / others.length);
  }
  return best;
}
// Price of the (k+1)-th text (words and margin notes together) before length, context and discounts.
// Act 1: growth accelerates. From the 17th text on: growth slows down inside each stage, as output does.
export function wordBase(k) {
  const j = Math.min(k, 15);
  let v = C.WORD_BASE * C.WORD_A ** j * C.WORD_B ** (j * (j - 1) / 2), left = k - j;
  for (const st of C.WORD_STAGES) { const n = Math.min(left, st.texts); v *= st.a ** n * st.b ** (n * (n - 1) / 2); left -= n; }
  return v;
}
export const heardFactor = s => { const m = Math.max(0, s.heard / 60 - (s.scrapes ? 0 : C.HEARD_ACT1)); return C.HEARD ** (m * Math.max(1, m / C.HEARD_TURN)); };
// Discount that changes only with a purchase; heardFactor also changes while a line is read.
export const wordDiscount = s => heardFactor(s) * bonuses(s).speech * VELLUM_SHOP.glosses.mult ** s.shop.glosses * NOTES_SHOP.glossary.mult ** s.study.glossary;
export const textCount = s => s.order.length + s.notes.size;
export function wordCost(s, w) {
  const len = (1 + WORDS[w].len) / 3;
  const ctx = w === 'forgive' ? 1 : C.WORD_CTX - (C.WORD_CTX - 1) * wordContext(s, w);
  return wordBase(textCount(s)) * len * ctx * wordDiscount(s);
}
export const noteCost = (s, k) => wordBase(textCount(s)) * NOTES[k].signs / C.NOTE_SIGNS * wordDiscount(s);
export const readableNotes = s => NOTES.map((n, k) => k).filter(k => !s.notes.has(k) && s.scraped.has(NOTES[k].leaf) && isLegible(s, NOTES[k].leaf + UNDER)
  && NOTES.every((n, j) => j >= k || n.leaf !== NOTES[k].leaf || s.notes.has(j))); // in order on each leaf
export const lastReady = s => s.editions >= 3 && s.scraped.size === 12 && s.notes.size === NOTES.length && LEAF.every(l => isLegible(s, l.id));
export function candidates(s) {
  const out = new Set();
  if (!isLegible(s, 1)) out.add(LEAF1_ORDER.find(w => !s.words.has(w)));
  for (const l of texts(s).slice(1)) for (const w of l.words)
    if (!s.words.has(w) && !LEAF1_ORDER.includes(w)) out.add(w);
  if (lastReady(s) && !s.words.has('forgive')) out.add('forgive');
  return [...out];
}

// ---------- shop ----------
export const upgradeCost = (r, at) => C.UPGRADE_COST * r.cost * C.READER_R ** at;
export function visibleUpgrades(s) {
  const list = [];
  READERS.forEach((r, i) => C.UPGRADE_AT.forEach((at, k) => {
    if (s.readers[i] >= at && !s.ups.has(UP_IDS[i][k])) list.push({ id: UP_IDS[i][k], cost: upgradeCost(r, at) });
  }));
  for (const u of TRACE_UPS) if (s.traced >= u.traced && !s.trace.has(u.id)) list.push({ id: u.id, cost: u.cost, trace: true });
  for (const m of METHODS) if (m.leaf <= s.leaves && isLegible(s, m.leaf) && !s.ups.has(m.id)
    && s.readers[m.to] > 0) list.push({ id: m.id, cost: methodCost(m) });
  return list;
}
export const methodCost = m => C.METHOD_COST * READERS[m.to].cost;
export const visibleReaders = s => { // everything owned plus the next one
  const last = s.readers.reduce((a, n, i) => (n ? i : a), -1);
  return READERS.map((_, i) => i).filter(i => i <= last + 1 && s.order.length >= (READERS[i].words ?? 0)
    && s.scrapes >= (READERS[i].scrapes ?? 0) && s.editions >= (READERS[i].editions ?? 0));
};

function pay(s, cost) {
  if (!(cost <= s.signs * (1 + 1e-12))) return false;
  s.signs = Math.max(0, s.signs - cost);
  s.memo = {};
  return true;
}
export function buyReader(s, i, n = 1) {
  if (n < 1 || !visibleReaders(s).includes(i) || !pay(s, readerCost(s, i, n))) return false;
  s.readers[i] += n; s.freeDesk = false;
  return true;
}
export function buyUpgrade(s, id) {
  const u = visibleUpgrades(s).find(x => x.id === id);
  if (!u || !pay(s, u.cost)) return false;
  (u.trace ? s.trace : s.ups).add(id);
  return true;
}
export function buyAllUpgrades(s) { // one button: the cheapest first, as long as it can pay
  let n = 0;
  for (;;) { const u = visibleUpgrades(s).sort((a, b) => a.cost - b.cost)[0]; if (!u || u.cost > s.signs || !buyUpgrade(s, u.id)) return n; n++; }
}
export function buyWord(s, w, reading = 0) {
  if (!candidates(s).includes(w) || !pay(s, wordCost(s, w))) return false;
  s.words.set(w, reading);
  s.order.push(w);
  s.heard = 0; s.fresh += 1;
  if (w === 'forgive') s.done = true;
  dirty(s);
  openLeaves(s); settle(s);
  return true;
}
export function buyNote(s, k) {
  if (!readableNotes(s).includes(k) || !pay(s, noteCost(s, k))) return false;
  s.notes.add(k);
  s.heard = 0; s.fresh += 1;
  dirty(s);
  return true;
}
// Leaf 2 appears with the 4th word; every later leaf when the previous one is fully legible.
function openLeaves(s) {
  const max = s.scrapes ? C.LEAVES_OPEN[1 + Math.min(3, s.editions)] : C.LEAVES_OPEN[0];
  const open = () => { s.leaves += 1; if (s.desk.length < slots(s)) s.desk.push(s.leaves); };
  if (s.leaves === 1 && s.order.length >= C.LEAF2_WORDS) open();
  while (s.leaves >= 2 && s.leaves < max && isLegible(s, s.leaves)) open();
  dirty(s);
}
function settle(s) {
  for (const [w, x] of Object.entries(TWINS)) if (!s.settled.has(w) && s.scraped.has(x.leaf) && isLegible(s, x.leaf + UNDER)) s.settled.add(w);
  dirty(s);
}
export const moveCost = s => (s.freeDesk ? 0 : C.MOVE_SECONDS * unattended(s));
export const deskUnlocked = s => s.leaves >= 3 && LEAF[2].words.some(w => s.words.has(w) && s.order.indexOf(w) >= C.DESK_WORDS - 1);
export function setDesk(s, desk) { // leaves can be swapped, never just taken away: that would make every move free
  const ok = deskTexts(s), moved = desk.filter(x => !s.desk.includes(x)).length - Math.max(0, slots(s) - s.desk.length);
  if (!deskUnlocked(s) || desk.length > slots(s) || desk.length < s.desk.length || new Set(desk.map(leafOf)).size < desk.length || desk.some(x => !ok.includes(x))) return false;
  if (!pay(s, Math.max(0, moved) * moveCost(s))) return false;
  s.desk = [...desk];
  dirty(s);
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
  s.line = { leaf, i, end: s.t + C.LINE_SECONDS[act(s)] };
  s.recent = [`${leaf}.${i}`, ...s.recent].slice(0, 2);
  return true;
}

// ---------- automatic hiring ----------
export function autoReaders(s) {
  if (!s.scrapes) return [];
  const last = s.readers.reduce((a, n, i) => (n ? i : a), -1);
  const n = s.editions ? Math.max(C.AUTO_ACT2, last + 1 - C.AUTO_KEEP) : C.AUTO_ACT2;
  return visibleReaders(s).filter(i => i < n);
}
// Next automatic purchase: the cheapest unit or upgrade of the readers it looks after.
function nextAuto(s) {
  if (s.memo.auto !== undefined) return s.memo.auto;
  let best = null;
  for (const i of autoReaders(s)) {
    const c = readerCost(s, i);
    if (!best || c < best.cost) best = { i, cost: c };
    if (s.editions) for (let k = 0; k < C.UPGRADE_AT.length && s.readers[i] >= C.UPGRADE_AT[k]; k++) {
      const u = upgradeCost(READERS[i], C.UPGRADE_AT[k]);
      if (!s.ups.has(UP_IDS[i][k]) && u < best.cost) best = { up: UP_IDS[i][k], cost: u };
    }
  }
  return s.memo.auto = best;
}
function runAuto(s) {
  for (let a = nextAuto(s); a && a.cost <= s.signs * C.AUTO_SHARE * (1 + 1e-12); a = nextAuto(s)) {
    pay(s, a.cost);
    if (a.up) s.ups.add(a.up); else s.readers[a.i] += 1;
  }
}

// ---------- time ----------
// Output is constant between two events (end of a line, automatic purchase), so any interval is exact.
export function advance(s, dt, tracesPerSecond = 0) {
  const end = s.t + dt, traces = Math.min(tracesPerSecond, C.TRACE_MAX);
  runAuto(s);
  while (s.t < end - 1e-9) {
    const rate = attended(s) + traces * traceValue(s), a = nextAuto(s);
    let stop = s.line ? Math.min(end, s.line.end) : end, hire = false;
    if (a && rate > 0) { const at = s.t + (a.cost / C.AUTO_SHARE - s.signs) / rate; if (at < stop) { stop = Math.max(at, s.t); hire = true; } }
    const h = Math.max(0, stop - s.t), gain = rate * h;
    s.signs += gain; s.earned += gain; s.total += gain;
    s.pulp += gain * bonuses(s).endings ** (1 / C.VELLUM_EXP);
    s.traced += traces * h * C.TRACE_VALUE * (s.trace.size ? 2 : 1);
    s.heard += h * (s.line ? 1 : s.scrapes ? C.HEARD_QUIET : 0);
    s.t = stop;
    if (s.line && s.t >= s.line.end - 1e-9) s.line = null;
    if (hire) { s.signs = Math.max(s.signs, a.cost / C.AUTO_SHARE); runAuto(s); }
  }
  s.t = end;
  return s;
}
export function offline(s, seconds) { // same events, no tracing, no new line
  const back = s.t + seconds;
  advance(s, Math.min(seconds, C.OFFLINE_CAP));
  s.t = back; s.line = null;
  return s;
}

// ---------- layer 1: Scrape ----------
export const actOneDone = s => LEAF.slice(0, 5).every(l => isLegible(s, l.id));
// Vellum counts the Signs of the whole edition, so repeating the same run gives almost nothing.
export const vellumOf = s => Math.floor(C.VELLUM_K * (s.pulp / C.VELLUM_BASE[Math.min(s.editions, 3)]) ** C.VELLUM_EXP * (s.hand === 6 ? HANDS[6].mult : 1));
export const vellumGain = s => Math.max(0, vellumOf(s) - s.vellumTotal);
export const scrapeM = s => vellumMult(s, s.vellumTotal + vellumGain(s)) / vellumMult(s);
export const nothingToRead = s => s.bm.none ??= !candidates(s).length && !readableNotes(s).length;
export const scrapeNeeds = s => (nothingToRead(s) && scrapable(s).length ? C.SCRAPE_BARE : C.SCRAPE_MIN);
export const canScrape = s => (s.scrapes ? vellumGain(s) >= C.SCRAPE_SHEETS && scrapeM(s) >= scrapeNeeds(s) - 1e-12 && (s.fresh >= C.SCRAPE_TEXTS || nothingToRead(s)) : actOneDone(s));
export const scrapable = s => { // leaves that can be scraped now
  if (!s.scrapes) return actOneDone(s) ? [1] : [];
  return LEAF.slice(0, C.LEAVES_SCRAPE[Math.min(3, s.editions)]).map(l => l.id).filter(id => id <= s.leaves && !s.scraped.has(id) && isLegible(s, id));
};
export const quires = s => Math.min(READERS.length, s.shop.quires + NOTES_SHOP.apprentices.quires * s.study.apprentices);
function startRun(s) {
  s.signs = 0; s.earned = 0; s.fresh = 0; s.ups = new Set(); s.line = null; s.recent = []; s.freeDesk = true;
  s.readers = READERS.map((r, i) => (i < quires(s) && s.scrapes >= (r.scrapes ?? 0) && s.editions >= (r.editions ?? 0) ? VELLUM_SHOP.quires.units : 0));
  openLeaves(s); settle(s);
}
export function scrape(s, leaf = null) { // leaf = null when nothing is left to uncover
  const list = scrapable(s);
  if (!canScrape(s)) return false;
  if (leaf === null ? list.length : !list.includes(leaf)) return false;
  const g = vellumGain(s);
  if (!s.scrapes) s.heard = 0;
  s.vellum += g; s.vellumTotal += g; s.scrapes += 1;
  if (leaf) { s.scraped.add(leaf); s.desk = s.desk.map(d => (d === leaf ? leaf + UNDER : d)); }
  startRun(s);
  return true;
}

// ---------- layer 2: New Edition ----------
export const editionReady = s => s.editions < 3 && s.scraped.size >= C.LEAVES_EDITION[s.editions]
  && LEAF.filter(l => l.id > UNDER && leafOf(l.id) <= C.LEAVES_EDITION[s.editions]).every(l => isLegible(s, l.id))
  && NOTES.every((n, k) => n.leaf > C.LEAVES_EDITION[s.editions] || s.notes.has(k));
export const noteGain = s => Math.floor(C.NOTE_K[Math.min(s.editions, 2)] * ((s.vellumTotal + vellumGain(s)) / C.NOTE_BASE) ** C.NOTE_EXP);
export const editionM = s => noteMult(s, s.noteTotal + noteGain(s)) / noteMult(s);
export function handsOffered(s) {
  const left = n => Array.from({ length: n }, (_, i) => i + 1).filter(h => !s.hands.includes(h));
  return s.editions === 0 ? [1, 2, 3] : s.editions === 1 ? [left(3)[0], 4, 5] : [left(5)[0], 6, 7];
}
export function newEdition(s, hand) {
  if (!editionReady(s) || !handsOffered(s).includes(hand)) return false;
  const g = noteGain(s);
  s.note += g; s.noteTotal += g; s.editions += 1; s.hand = hand; s.hands.push(hand);
  s.vellum = 0; s.vellumTotal = 0; s.pulp = 0; s.shop = { quills: 0, glosses: 0, quires: 0 };
  startRun(s);
  return true;
}

// ---------- permanent upgrades ----------
export const shopCost = (s, id) => VELLUM_SHOP[id].cost * VELLUM_SHOP[id].growth ** s.shop[id];
export const studyCost = (s, id) => NOTES_SHOP[id].cost * NOTES_SHOP[id].growth ** s.study[id];
export function buyShop(s, id) {
  const c = shopCost(s, id);
  if (s.shop[id] >= VELLUM_SHOP[id].max || c > s.vellum) return false;
  s.vellum -= c; s.shop[id] += 1; dirty(s);
  if (id === 'quires') giveQuires(s);
  return true;
}
export function buyStudy(s, id) {
  const c = studyCost(s, id);
  if (s.study[id] >= NOTES_SHOP[id].max || c > s.note) return false;
  s.note -= c; s.study[id] += 1; dirty(s);
  if (id === 'apprentices') giveQuires(s);
  return true;
}
function giveQuires(s) { // a level bought at the start of a run counts at once
  if (!s.freeDesk) return;
  for (let i = 0; i < quires(s); i++) if (s.scrapes >= (READERS[i].scrapes ?? 0) && s.editions >= (READERS[i].editions ?? 0)) s.readers[i] = Math.max(s.readers[i], VELLUM_SHOP.quires.units);
  s.memo = {};
}

// ---------- signs of the book ----------
export const signsOf = id => LEAF[id - 1].pieces.reduce((a, w) => a + WORDS[w].len, 0);
export const leafCount = leaf => signsOf(leaf) + signsOf(leaf + UNDER) + NOTES.filter(n => n.leaf === leaf).reduce((a, n) => a + n.signs, 0) + 1;
export const lastSigns = () => LAST_SENTENCE.flat().reduce((a, p) => a + (p[0] === 'NAME' ? 3 : WORDS[p[0]].len), 0);
