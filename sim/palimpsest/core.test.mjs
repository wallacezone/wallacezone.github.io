// Run: node --test sim/palimpsest/core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { C, READERS, WORDS, METHODS } from './data.mjs';
import * as E from './core.mjs';
import { simulate, judgeTexts } from './run.mjs';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${a} vs ${b}`);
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
  assert.equal(Object.keys(WORDS).length, 17);
  for (const l of E.LEAF) for (const w of l.words) assert.ok(WORDS[w], w);
  for (const [w, d] of Object.entries(WORDS)) d.fam.forEach((f, i) => f === 'people' && assert.ok(READERS[d.reader?.[i]], w));
  for (const m of METHODS) assert.ok(READERS[m.from] && READERS[m.to]);
  assert.deepEqual(judgeTexts(), []);
});
