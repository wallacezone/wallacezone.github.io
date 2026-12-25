// node --test sim/night-exchange/economy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';

const close = (a, b, rel = 1e-9) => assert.ok(Math.abs(a - b) <= rel * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
/** A mid-game state with the given callers on the line. */
function state(ids = [], owned = [60, 55, 40, 20, 10, 3, 0, 0, 0, 0]) {
  const s = E.newGame(cfg); s.owned = owned.slice(); s.life = s.run = 1e7; E.unlock(cfg, s);
  s.cords = 4; s.known = 4; ids.forEach((id) => assert.ok(E.openLine(cfg, s, id))); return s;
}
const copy = (x) => structuredClone(x);

test('bulk price equals the sum of single prices', () => {
  for (const [i, k] of [[0, 1], [0, 10], [3, 37], [9, 100]]) {
    const s = state(); let sum = 0; const x = copy(s);
    for (let n = 0; n < k; n += 1) { sum += E.price(cfg, x, i); x.owned[i] += 1; }
    close(E.price(cfg, s, i, k), sum);
  }
});
test('most affordable units: one more would cost too much', () => {
  const s = state();
  for (const i of [0, 2, 5]) for (const calls of [0, 74, 1e3, 123456, 7.7e8, 1e20]) {
    const k = E.affordable(cfg, s, i, calls); let left = calls; let n = 0; const x = copy(s);
    while (E.price(cfg, x, i) <= left * (1 + 1e-12)) { left -= E.price(cfg, x, i); x.owned[i] += 1; n += 1; }
    assert.equal(k, n);
  }
});
test('time away equals time open without hands and lamps', () => {
  for (const [ids, hours] of [[[], 2], [['ada', 'teo'], 2], [['ada', 'teo', 'bruna', 'ivo'], 9.25]]) {
    const a = state(ids); const b = copy(a); const c = { ...cfg, tick: 1 }; const base = E.base(cfg, b);
    let calls = 0;
    for (let k = 0; k < hours * 3600; k += 1) { calls += E.away(c, b, base); E.step(c, b, 0, base); }
    const made = E.offline(cfg, a, hours * 3600);
    close(made, calls, 2e-4); // the loop holds the bonus still for one second
    a.lines.forEach((l, k) => { close(l.age, b.lines[k].age, 2e-4); close(l.open, b.lines[k].open); });
  }
});
test('time away matches the exact integral when only one line is open', () => {
  const s = state(['ada']); s.lines[0].age = 1234; const T = 8 * 3600; const c = E.caller(cfg, 'ada'); const h = cfg.temper.steady.half;
  close(E.awayIntegral(cfg, s, T), T + c.ceiling * (T - h * Math.log((1234 + T + h) / (1234 + h))), 1e-9);
});
test('splitting an absence changes nothing, also across the Nights cap', () => {
  const low = { ...cfg, familyCap: { ...cfg.familyCap, nights: 0.08 } };
  for (const c of [cfg, low]) {
    const a = state(['ada', 'teo', 'bruna', 'ivo']); const b = copy(a);
    const one = E.offline(c, a, 9 * 3600); const two = E.offline(c, b, 2.3 * 3600) + E.offline(c, b, 6.7 * 3600);
    close(one, two, 1e-8); a.lines.forEach((l, k) => close(l.age, b.lines[k].age));
  }
});
test('calls stop at the cap, conversations do not', () => {
  const a = state(['bruna']); const b = copy(a);
  close(E.offline(cfg, a, cfg.offline.capSeconds), E.offline(cfg, b, cfg.offline.capSeconds * 3));
  close(b.lines[0].open, cfg.offline.capSeconds * 3);
});
test('Waiting is always 9 times the calls connected', () => {
  const s = E.newGame(cfg);
  for (let k = 0; k < 6000; k += 1) { E.step(cfg, s, 4); if (k % 40 === 0) E.buy(cfg, s, 0, 1); E.answer(cfg, s); assert.equal(E.waiting(cfg, s), 9 * s.life); }
  assert.ok(s.life > s.calls);
});
test('a line reaches half of its ceiling on time and never passes it', () => {
  for (const c of cfg.callers) { const h = cfg.temper[c.temper].half; close(E.lineBonus(cfg, c.id, h), c.ceiling / 2); assert.ok(E.lineBonus(cfg, c.id, 1e9) < c.ceiling); }
});
test('the prize is fixed, needs its time, and is paid once', () => {
  const s = state(['teo']); s.lines[0].open = 3599; assert.equal(E.closeLine(cfg, s, 'teo'), 0); assert.equal(s.names, 0);
  E.openLine(cfg, s, 'teo'); assert.equal(s.lines[0].age, 0); E.offline(cfg, s, 50 * 3600);
  assert.equal(E.closeLine(cfg, s, 'teo'), 1); assert.equal(E.closeLine(cfg, s, 'teo'), 0); assert.equal(s.names, 1);
});
test('lamps: the board holds 6, and answering all gives the intended ratio', () => {
  const s = state(); const b = E.base(cfg, s); for (let k = 0; k < 3000; k += 1) E.step(cfg, s, 0, b);
  assert.equal(s.lamps, 6); s.lamps = 0; const from = s.life; const T = 600; let idle = 0;
  for (let k = 0; k < T / cfg.tick; k += 1) { idle += E.unattended(cfg, s, b) * cfg.tick; E.step(cfg, s, 0, b); E.answer(cfg, s, s.lamps, b); }
  close((s.life - from) / idle, 1 + cfg.lamps.share, 1e-6);
});
test('the first shift cannot end before its minimum time', () => {
  const s = E.newGame(cfg); s.run = s.life = cfg.quota * 2; E.unlock(cfg, s); assert.ok(!s.seen.quota);
  E.offline(cfg, s, cfg.minShift - 1); assert.ok(!s.seen.quota); E.offline(cfg, s, 1); assert.ok(s.seen.quota);
});
test('cannot buy what is not on sale or not affordable, nor open more lines than cords', () => {
  const s = E.newGame(cfg); s.calls = 1e9; assert.ok(!E.buy(cfg, s, 1)); assert.ok(E.buy(cfg, s, 0, 3)); assert.ok(E.buy(cfg, s, 1));
  s.calls = 1; assert.ok(!E.buy(cfg, s, 0)); assert.ok(!E.openLine(cfg, s, 'ada'));
});
