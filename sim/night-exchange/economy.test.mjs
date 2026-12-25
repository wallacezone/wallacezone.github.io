// node --test sim/night-exchange/economy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { play } from './bots.mjs';
import { constants } from './constants.mjs';
import { playAll } from './pool.mjs';
import { game } from './variants.mjs';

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
  const s = E.newGame(cfg); s.run = s.life = cfg.quota[0] * 2; E.unlock(cfg, s); assert.ok(!s.seen.quota);
  E.offline(cfg, s, cfg.minShift - 1); assert.ok(!s.seen.quota); E.offline(cfg, s, 1); assert.ok(s.seen.quota);
});
test('cannot buy what is not on sale or not affordable, nor open more lines than cords', () => {
  const s = E.newGame(cfg); s.calls = 1e9; assert.ok(!E.buy(cfg, s, 1)); assert.ok(E.buy(cfg, s, 0, 3)); assert.ok(E.buy(cfg, s, 1));
  s.calls = 1; assert.ok(!E.buy(cfg, s, 0)); assert.ok(!E.openLine(cfg, s, 'ada'));
});

/** A late state: third post, a plan, a post, and lines of every family. */
function late(plan = 'watch', post = 'listening', ids = ['ada', 'marta', 'oto', 'irma', 'lea']) {
  const s = state([], [120, 110, 100, 90, 80, 70, 60, 40, 20, 5]); s.shifts = 9; s.transfers = 2; s.life = 1e19; s.run = s.held = 1e18;
  s.seniority = 500; s.clearance = 100; s.plan = plan; s.post = post; s.known = 12; s.cords = 5; ids.forEach((id) => assert.ok(E.openLine(cfg, s, id))); return s;
}
test('time away equals time open with a plan, a post and Trust lines too', () => {
  for (const [plan, post] of [['watch', 'listening'], ['staff', 'machine'], ['overtime', 'directory']]) {
    const a = late(plan, post); const b = copy(a); const c = { ...cfg, tick: 1 }; const base = E.base(cfg, b); let calls = 0;
    for (let k = 0; k < 8 * 3600; k += 1) { calls += E.away(c, b, base); E.step(c, b, 0, base); }
    close(E.offline(cfg, a, 8 * 3600), calls, 2e-4); a.lines.forEach((l, k) => close(l.age, b.lines[k].age, 2e-4));
  }
});
test('one long shift or two short ones with the same calls pay the same Seniority', () => {
  const q = cfg.quota[2]; const a = late('staff', 'machine', []); a.held = 0; a.run = 50 * q; a.seen.quota = true; const b = copy(a); b.run = 20 * q;
  const one = E.shiftChange(cfg, a, 'staff'); let two = E.shiftChange(cfg, b, 'staff'); b.run = 30 * q; b.seen.quota = true; two += E.shiftChange(cfg, b, 'staff');
  assert.ok(one - two >= 0 && one - two <= 1, `${one} and ${two}`); // rounding down, once or twice
});
test('a Shift Change keeps lines, Names and part of the cheap equipment, and takes the rest', () => {
  const s = late(); s.names = 7; s.entries = 3; s.seen.quota = true; const before = copy(s); const gain = E.shiftChange(cfg, s, 'staff');
  assert.ok(gain > 0); assert.equal(s.seniority, before.seniority + gain); assert.equal(s.calls, 0); assert.deepEqual(s.upgrades, {});
  assert.deepEqual(s.lines, before.lines); assert.equal(s.names, 7); assert.equal(s.entries, 3); assert.equal(s.life, before.life);
  const n = cfg.automatic.items[3]; s.owned.forEach((k, i) => assert.equal(k, i < n ? Math.floor(before.owned[i] * cfg.automatic.handover) : 0));
});
test('a later shift lasts at least its minimum time', () => {
  const s = late(); s.seen.quota = true; E.shiftChange(cfg, s, 'staff'); s.run = cfg.quota[2] * 9;
  E.offline(cfg, s, cfg.laterShift - 1); assert.ok(!s.seen.quota); assert.equal(E.shiftChange(cfg, s, 'staff'), 0); E.offline(cfg, s, 1); assert.ok(s.seen.quota);
});
test('a Transfer pays Clearance from lifetime calls and the prizes that are ready', () => {
  const s = late('staff', 'machine', ['ada', 'marta', 'oto']); s.lines[0].open = 5 * 3600; s.clearance = 5; s.seniority = cfg.required[2]; s.seen.quota = true;
  const total = Math.floor(cfg.clearance.scale * (s.life / cfg.clearance.unit) ** cfg.clearance.power);
  E.transfer(cfg, s, 'directory', 'staff'); assert.equal(s.clearance, total); assert.equal(s.names, 3); assert.equal(s.seniority, 0); assert.equal(s.entries, 0);
  assert.equal(s.lines.length, 0); assert.equal(s.transfers, 3); assert.equal(s.post, 'directory'); assert.equal(E.clearanceGain(cfg, s), 0);
});
test('Ten seconds pays half as much again, for a ready pair only', () => {
  const s = late('staff', 'machine', ['oto', 'irma']); assert.equal(E.closePair(cfg, s, 'oto'), 0); s.lines.forEach((l) => { l.open = 11 * 3600; });
  assert.equal(E.closePair(cfg, s, 'oto'), Math.ceil(1.5 * (6 + 3))); assert.equal(s.lines.length, 0);
});
test('automatic buying never spends more than its share at once and leaves the dear items alone', () => {
  const s = late(); s.calls = 1e18; const n = E.automated(cfg, s); const owned = s.owned.slice(); E.autoBuy(cfg, s);
  s.owned.forEach((k, i) => (i < n ? assert.ok(k > owned[i]) : assert.equal(k, owned[i])));
  const spent = 1 - s.calls / 1e18; assert.ok(spent > 0 && spent <= cfg.automatic.budget * (n + 2 * n * cfg.itemUpgrades.at.length), String(spent)); s.calls = 1; assert.ok(!E.autoBuy(cfg, s));
});
test('the Release pays exactly what was waiting and ends at zero', () => {
  const s = late('staff', 'machine', []); s.transfers = 3; s.seniority = cfg.required[3]; s.seen.quota = true; const held = E.waiting(cfg, s); const { life } = s;
  assert.ok(E.refuse(cfg, s)); assert.equal(s.lines.length, 12); let made = 0; let k = 0;
  while (E.waiting(cfg, s) > 0) { assert.ok(!E.directDialling(cfg, s)); made += E.step(cfg, s); k += 1; }
  assert.ok(Math.abs(k * cfg.tick - cfg.release.seconds) <= cfg.tick * 1.01); assert.equal(s.released, held); close(s.life, life + held + made); assert.equal(held, 9 * life);
  s.lines.length = 12; assert.ok(E.directDialling(cfg, s)); assert.ok(s.ended); assert.equal(s.calls, 0);
});
test('Idle finishes the game, and every number stays far from the limits of a double', () => {
  const l = play(cfg, 'idle'); assert.ok(l.state.ended); assert.ok(l.state.life < 1e40 && Number.isFinite(l.state.life));
  assert.ok(Math.max(...E.upgrades(cfg).map((u) => u.price)) < 1e40);
});
test('time away equals time open in every absence of the three games', () => {
  for (const name of ['active', 'optimizer', 'idle']) {
    const seen = []; play(cfg, name, { leave: (c, s, seconds) => seen.push([copy(s), seconds]) }); assert.ok(seen.length > 15);
    for (const [s, seconds] of seen) {
      const a = copy(s); const b = copy(s); const base = E.base(cfg, b); const c = { ...cfg, tick: 5 }; let calls = 0;
      // middle of each step: twice the accuracy of the plain sum, so 5 s are enough
      for (let k = 0; k < seconds / 5; k += 1) { const from = E.away(c, b, base); E.step(c, b, 0, base); calls += 5 * (from + E.away(c, b, base)) / 2; }
      close(E.offline(cfg, a, seconds), calls, 1e-3); close(a.life - s.life, calls, 1e-3);
    }
  }
});
test('the Release in closed form equals the sum of its steps', () => {
  const { seconds, power } = cfg.release; const W = 9e25; let sum = 0;
  for (let k = 0; k < seconds * 10; k += 1) sum += W * (((k + 1) / 10 / seconds) ** power - (k / 10 / seconds) ** power);
  close(sum, W);
});
test('the standing order rebuys what an earlier shift had, within its share, and nothing more', () => {
  const s = late(); s.transfers = 0; s.order = [50, 45, 40, 30, 20, 12, 12, 2, 0, 0]; s.owned = [50, 45, 40, 30, 20, 12, 1, 0, 0, 0]; s.calls = E.price(cfg, s, 6) / cfg.automatic.standing * 1.2;
  E.autoBuy(cfg, s); assert.equal(s.owned[6], 2); assert.equal(s.owned[7], 0);
  s.calls = 1e14; E.autoBuy(cfg, s); E.autoBuy(cfg, s); assert.deepEqual(s.owned.slice(4), [20, 12, 12, 2, 0, 0]);
});
test('games are the same in a worker and in the main thread, and twice in a row', async () => {
  const jobs = [{ bot: 'idle' }, { bot: 'idle', param: 'price', factor: 1.1 }]; const a = await playAll(cfg, jobs); const b = await playAll(cfg, jobs);
  assert.deepEqual(a, b); assert.deepEqual(a, jobs.map((j) => copy(game(cfg, j))));
});
test('the GDD table of constants covers every value of the configuration', () => {
  const names = constants(cfg).flatMap((r) => r[0]); const missing = [];
  const walk = (v, path) => {
    if (Array.isArray(v) && v[0]?.id) v.forEach((x) => walk(x, `${path}.${x.id}`));
    else if (v && typeof v === 'object' && !Array.isArray(v)) for (const k in v) walk(v[k], path ? `${path}.${k}` : k);
    else if (!names.some((n) => (n.endsWith('.*') ? path.startsWith(n.slice(0, -1)) : n === path))) missing.push(path);
  };
  walk(cfg, ''); assert.deepEqual(missing, []);
});
