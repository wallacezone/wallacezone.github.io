// Run: node --test sim/palimpsest/core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { C, READERS, WORDS, METHODS, TWINS, FAMILIES } from './data.mjs';
import { LEAVES, NOTES, ENDINGS, LAST_SENTENCE } from './texts.mjs';
import * as E from './core.mjs';
import { judgeTexts } from './run.mjs';
import { simulate } from './simulate.mjs';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} vs ${b}`);
const lateGame = days => simulate('active', { stop: 'end', days }).s;
const midGame = () => simulate('active', { until: 2400 }).s;

test('bulk price: closed form equals the loop', () => {
  for (const r of [1.07, 1.15, C.READER_R]) for (const k of [0, 1, 37, 250]) for (const n of [1, 10, 100]) {
    let sum = 0; for (let j = 0; j < n; j++) sum += 90 * r ** (k + j);
    near(E.geomCost(90, r, k, n), sum);
  }
});
test('largest affordable quantity is exact', () => {
  for (const k of [0, 5, 80]) for (const c of [0, 89, 90, 91, 1e3, 1e7, 1e30]) {
    const n = E.geomMax(90, C.READER_R, k, c);
    if (n) assert.ok(E.geomCost(90, C.READER_R, k, n) <= c);
    assert.ok(E.geomCost(90, C.READER_R, k, n + 1) > c);
  }
});
test('offline in one step equals the game loop, line in progress included', () => {
  const a = midGame(); a.line = null; a.recent = [];
  const l = E.readableLines(a)[0]; assert.ok(E.startLine(a, l.leaf, l.i));
  const b = E.clone(a), T = 3600;
  E.offline(a, T);
  for (let i = 0; i < T / C.TICK; i++) E.advance(b, C.TICK);
  near(a.signs, b.signs); near(a.earned, b.earned); near(a.t, b.t);
});
test('the length of the tick does not change the result', () => {
  const s = midGame(), out = [0.25, 1, 7].map(dt => { const z = E.clone(s); let left = 210; while (left > 0) { E.advance(z, Math.min(dt, left), 2); left -= dt; } return z.signs; });
  near(out[0], out[1]); near(out[0], out[2]);
});
test('offline production stops at the cap', () => {
  const a = midGame(), b = E.clone(a);
  E.offline(a, C.OFFLINE_CAP); E.offline(b, 10 * C.OFFLINE_CAP);
  near(a.signs, b.signs);
});
test('attended output stays between 1.5 and 3 times unattended while a line is read', () => {
  const s = midGame(); s.line = null; s.recent = [];
  for (const l of E.readableLines(s)) { const z = E.clone(s); E.startLine(z, l.leaf, l.i); const r = E.attended(z) / E.unattended(z); assert.ok(r >= C.READ_MULT - 1e-9 && r <= C.READ_CAP + 1e-9); }
});
test('refused purchases change nothing', () => {
  const s = E.newState(); s.signs = 1;
  assert.equal(E.buyReader(s, 0), false); assert.equal(E.buyWord(s, 'valley'), false); assert.equal(E.buyWord(s, 'bread'), false);
  s.signs = 1e30; assert.equal(E.buyReader(s, 9), false, 'late readers are locked');
  assert.equal(s.signs, 1e30);
});
test('a word only counts on the Desk', () => {
  const s = midGame(), z = E.clone(s); z.words.set('remember', 0);
  if (!s.desk.includes(5)) near(E.unattended(s), E.unattended(z));
});
test('data are consistent', () => {
  assert.equal(Object.keys(WORDS).length, 61);
  for (const l of E.LEAF) for (const w of l.words) assert.ok(WORDS[w], w);
  for (const [w, d] of Object.entries(WORDS)) d.fam.forEach((f, i) => f === 'people' && assert.ok(READERS[d.reader?.[i]], w));
  for (const m of METHODS) assert.ok(READERS[m.from] && READERS[m.to]);
  assert.deepEqual(judgeTexts(), []);
});

test('offline with automatic hiring equals the game loop, in acts 2 and 3', () => {
  for (const days of [1, 5]) {
    const a = lateGame(days); a.line = null; a.recent = [];
    const l = E.readableLines(a)[0]; E.startLine(a, l.leaf, l.i);
    const b = E.clone(a), T = 7200, units = s => s.readers.reduce((x, y) => x + y, 0), before = units(a);
    E.offline(a, T);
    for (let i = 0; i < T; i++) E.advance(b, 1);
    near(a.signs, b.signs, 1e-7); near(a.pulp, b.pulp, 1e-7); assert.deepEqual(a.readers, b.readers); assert.deepEqual(a.ups, b.ups);
    assert.ok(units(a) >= before);
  }
});
test('gains computed without buying equal the real ones', () => {
  const s = lateGame(5); s.signs = 1e200;
  for (const i of E.visibleReaders(s)) { const z = E.clone(s); assert.ok(E.buyReader(z, i, 10)); near(E.gainReader(s, i, 10), E.unattended(z) - E.unattended(s), 1e-6); }
  for (const u of E.visibleUpgrades(s)) { const z = E.clone(s); assert.ok(E.buyUpgrade(z, u.id)); near(E.gainUpgrade(s, u.id), E.unattended(z) - E.unattended(s), 1e-6); }
});
test('a Scrape keeps knowledge and resets the scriptorium', () => {
  const s = lateGame(1), words = [...s.words.keys()]; s.pulp *= 1e30;
  const leaf = E.scrapable(s)[0] ?? null, v = s.vellumTotal, g = E.vellumGain(s);
  assert.ok(E.scrape(s, leaf));
  assert.equal(s.signs, 0); assert.equal(s.vellumTotal, v + g); assert.deepEqual([...s.words.keys()], words);
  assert.equal(E.scrape(s, null), false, 'no gain, no Scrape');
});
test('settling a Twin word never lowers output, right or wrong', () => {
  for (const w of Object.keys(TWINS)) for (const r of [0, 1]) {
    const s = lateGame(6); s.words.set(w, r); s.desk = E.LEAF.filter(l => l.words.includes(w)).slice(0, 1).map(l => l.id);
    s.settled.delete(w); E.dirty(s); const before = E.unattended(s), b = E.bonuses(s);
    s.settled.add(w); E.dirty(s); const a = E.bonuses(s);
    assert.ok(E.unattended(s) >= before * (1 - 1e-12), w); assert.ok(a.work <= b.work + 1e-12 && a.speech <= b.speech + 1e-12 && a.endings >= b.endings - 1e-12);
  }
});
test('the count of every leaf ends exactly one sign short, and the 12 signs are the last sentence', () => {
  assert.equal(E.leafCount(1), 45);
  assert.equal(E.lastSigns(), 12);
  assert.equal(LEAVES.length, 12); assert.equal(NOTES.length, 21);
  assert.equal(NOTES.filter(n => n.leaf <= 6).length, 14);
  for (let h = 1; h <= 7; h++) assert.equal(NOTES.filter(n => n.hand === h).length, 3);
});
test('texts respect the budget and every word appears on two texts', () => {
  const count = t => t.split(/\s+/).length;
  for (const n of NOTES) assert.ok(count(n.en) <= 35 && count(n.it) <= 35);
  for (const e of Object.values(ENDINGS)) assert.ok(count(e.en) <= 80 && count(e.it) <= 80);
  for (const w of Object.keys(WORDS)) if (w !== 'forgive') assert.ok(E.LEAF.filter(l => l.words.includes(w)).length >= 2, w);
  assert.ok(LAST_SENTENCE.flat().some(p => p[0] === 'forgive'));
});
test('nothing overflows: the largest number stays far below 1e308', () => {
  const r = simulate('idle', { stop: 'end' });
  assert.ok(r.s.done); assert.ok(r.s.total < 1e100);
});
test('listening: the price of the next text falls faster and faster, the same online and offline', () => {
  const s = lateGame(2); s.line = null; s.heard = 0;
  const at = m => { const z = E.clone(s); z.heard = 60 * m; return E.heardFactor(z); };
  near(at(10), C.HEARD ** 10); near(at(2 * C.HEARD_TURN), C.HEARD ** (4 * C.HEARD_TURN));
  for (let m = 1; m < 60; m++) assert.ok(at(m) < at(m - 1));
  const a = E.clone(s), b = E.clone(s);
  E.offline(a, 5000); for (let i = 0; i < 5000; i++) E.advance(b, 1);
  near(a.heard, b.heard, 1e-7); near(a.heard, 5000 * C.HEARD_QUIET, 1e-7);
  const w = E.candidates(a)[0] ?? null; if (w) { a.signs = 1e200; assert.ok(E.buyWord(a, w)); assert.equal(a.heard, 0); }
});
test('the button for all upgrades buys the same as one tap at a time, and nothing it cannot pay', () => {
  const a = lateGame(5); a.ups.clear(); E.dirty(a); a.signs = 1e200; const b = E.clone(a);
  const n = E.buyAllUpgrades(a); let k = 0;
  for (let u; (u = E.visibleUpgrades(b).sort((x, y) => x.cost - y.cost)[0]); k++) assert.ok(E.buyUpgrade(b, u.id));
  assert.equal(n, k); assert.deepEqual([...a.ups].sort(), [...b.ups].sort()); near(a.signs, b.signs);
  const c = lateGame(5); c.ups.clear(); E.dirty(c); c.signs = 0; assert.equal(E.buyAllUpgrades(c), 0);
});
test('in act 1 listening starts after 20 minutes read aloud and ignores quiet time', () => {
  const s = E.newState(); s.heard = C.HEARD_ACT1 * 60; assert.equal(E.heardFactor(s), 1);
  s.heard += 600; near(E.heardFactor(s), C.HEARD ** 10);
  const z = midGame(); z.line = null; const h = z.heard; E.advance(z, 3600); assert.equal(z.heard, h);
});
test('a leaf of the Desk can be swapped at a price, not taken away', () => {
  const s = lateGame(1); s.freeDesk = false; s.line = null; s.signs = 1e60;
  const other = E.deskTexts(s).find(id => !s.desk.some(d => E.leafOf(d) === E.leafOf(id)));
  assert.equal(E.setDesk(s, s.desk.slice(1)), false);
  const price = E.moveCost(s); s.signs = price * 1.5;
  assert.ok(E.setDesk(s, [other, ...s.desk.slice(1)])); near(s.signs, price * .5);
});
