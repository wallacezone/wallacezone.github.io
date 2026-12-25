import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstRun } from './bots.mjs';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const r = cfg.growth;

/** A city in mid act 1, with one place revealed and the Beam aimed. */
function city() {
  const s = E.newGame(cfg);
  s.owned = cfg.sources.map((g, i) => Math.max(0, 40 - 9 * i));
  s.upgrades = { candle1: true, oilLamp1: true, favour3: true };
  s.earned = 1e6; s.dialOn = true; s.beamOn = true; s.meterSeen = true;
  s.revealed = [cfg.places[0].id];
  return s;
}

test('bulk price: closed form equals the sum in a loop', () => {
  for (const { baseCost: b } of cfg.sources) for (const n of [0, 1, 9, 24, 100, 300]) for (const k of [1, 2, 10, 57]) {
    let loop = 0; for (let i = 0; i < k; i += 1) loop += b * r ** (n + i);
    near(E.bulkCost(b, r, n, k), loop);
  }
});

test('most affordable units: closed form equals buying one by one', () => {
  for (const { baseCost: b } of cfg.sources) for (const n of [0, 7, 40, 150]) for (const f of [0, 0.5, 0.999, 1, 1.001, 3.7, 50, 12345, 1e7]) {
    const money = f * b * r ** n; let spent = 0; let k = 0;
    while (spent + b * r ** (n + k) <= money * (1 + 1e-12)) { spent += b * r ** (n + k); k += 1; }
    assert.ok(Math.abs(E.maxAffordable(b, r, n, money) - k) <= (Math.abs(spent / money - 1) < 1e-9 ? 1 : 0), `n=${n} f=${f}`);
  }
});

test('never sells more than the player can pay', () => {
  for (let m = 1; m < 1e9; m *= 1.37) for (const n of [0, 13, 60]) {
    const b = cfg.sources[1].baseCost; const k = E.maxAffordable(b, r, n, m);
    assert.ok(E.bulkCost(b, r, n, k) <= m && E.bulkCost(b, r, n, k + 1) > m);
  }
});

for (const [label, hours, withTarget] of [['no target', 2, false], ['target not reached', 0.01, true], ['one place revealed on the way', 8, true]]) {
  test(`offline: analytic equals tick by tick (${label})`, () => {
    const [a, b] = [city(), city()];
    if (withTarget) { const id = E.targets(cfg, a)[0].id; E.aim(cfg, a, id); E.aim(cfg, b, id); }
    const seconds = hours * 3600;
    E.offline(cfg, a, seconds);
    b.needle = Infinity;
    for (let i = 0, n = Math.round(seconds / cfg.tick); i < n; i += 1) {
      const base = E.output(cfg, b); const away = E.awayBonus(cfg, b);
      const gain = E.step(cfg, b, 0, base); b.light += gain * away; b.earned += gain * away;
    }
    near(a.earned, b.earned, 1e-4); near(a.reserve, b.reserve, 1e-3);
    assert.deepEqual(a.revealed, b.revealed);
    if (hours === 8) assert.equal(a.revealed.length, 2);
  });
}

test('offline: one long absence equals two short ones', () => {
  const [a, b] = [city(), city()];
  E.offline(cfg, a, 7200); E.offline(cfg, b, 3000); E.offline(cfg, b, 4200);
  near(a.earned, b.earned);
});

test('offline: stops at the cap', () => {
  const [a, b] = [city(), city()];
  E.offline(cfg, a, cfg.offline.capSeconds); E.offline(cfg, b, 30 * 24 * 3600);
  near(a.earned, b.earned);
});

test('the reserve never exceeds the dearest ordinary place, and nothing is lost when aiming', () => {
  const s = city(); E.addExposure(cfg, s, 1e12);
  assert.equal(s.reserve, E.reserveCap(cfg, s));
  const t = E.targets(cfg, s).filter((p) => !p.key).at(-1);
  const before = s.reserve; E.aim(cfg, s, t.id);
  near(before, s.reserve + t.exposure);
});

test('changing target keeps the exposure already given', () => {
  const s = city(); const [p, q] = E.targets(cfg, s);
  E.aim(cfg, s, p.id); E.addExposure(cfg, s, p.exposure / 2); E.aim(cfg, s, q.id); E.aim(cfg, s, p.id);
  near(E.exposureLeft(cfg, s, p.id), p.exposure / 2);
});

test('the module is pure: no clock, chance, page or files', () => {
  const code = readFileSync(new URL('./economy.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /Date\b|Math\.random|performance|document\.|window\.|localStorage|^import/m);
});

test('the simulation is deterministic', () => {
  const [a, b] = [1, 2].map(() => firstRun(cfg, 'active', { maxDays: 1 }));
  assert.deepEqual(a.purchases, b.purchases);
});
