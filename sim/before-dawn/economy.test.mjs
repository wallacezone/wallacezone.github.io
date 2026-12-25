import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG as cfg } from '../../before-dawn/config.mjs';
import * as E from '../../before-dawn/economy.mjs';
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
  const code = readFileSync(new URL('../../before-dawn/economy.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /Date\b|Math\.random|performance|document\.|window\.|localStorage|^import/m);
});

test('the simulation is deterministic', () => {
  const [a, b] = [1, 2].map(() => firstRun(cfg, 'active', { maxDays: 1 }));
  assert.deepEqual(a.purchases, b.purchases);
});

// ---------- prestige ----------
/** A city in act 3, after two Changes of Course, with residents that buy on their own. */
function lateCity() {
  const s = E.newGame(cfg);
  Object.assign(s, { act: 3, blackouts: 9, courses: 2, sourcesOpen: 10, headway: 1e6, glow: 500, share: 0.3, heading: 'polar', dialOn: true, beamOn: true, meterSeen: true, bulkOn: true });
  s.owned = cfg.sources.map((g, i) => 60 - 5 * i); s.earned = 1e16; s.credit = 1e16;
  s.revealed = cfg.places.slice(0, 25).map((p) => p.id); E.keep(cfg, s, ['archive', 'telegraph', 'hospital', 'pawnshop']);
  return s;
}

test('offline with automatic purchases and Afterglow rules: analytic equals tick by tick', () => {
  const [a, b] = [lateCity(), lateCity()]; const seconds = 3 * 3600; const fine = { ...cfg, tick: 0.05 };
  E.offline(cfg, a, seconds);
  b.needle = 1e12; const counts = E.mods(cfg, b).awayGlow; assert.ok(counts > 1);
  let counted = 0;
  for (let i = 0; i < seconds / fine.tick; i += 1) counted += E.step(fine, b, 0) * (counts - 1);
  const units = (s) => s.owned.reduce((x, y) => x + y, 0);
  assert.ok(units(a) > units(lateCity()), 'residents bought something');
  assert.ok(Math.abs(units(a) - units(b)) <= 1);
  near(a.earned, b.earned, 2e-3); near(a.credit, b.credit + counted, 2e-3);
});

test('Afterglow: sublinear, and it never goes down', () => {
  const s = lateCity(); const at = (x) => E.glowAfter(cfg, { ...s, glow: 0, credit: x }); const ref = cfg.blackout.glow.reference[2];
  assert.equal(at(ref), cfg.blackout.glow.base);
  assert.ok(at(1000 * ref) < 1000 * at(ref) && at(1000 * ref) > at(ref));
  assert.equal(E.glowAfter(cfg, { ...s, glow: 1e6, credit: 1 }), 1e6);
});

test('Blackout: what is lost, what stays, and the interval', () => {
  const s = lateCity(); s.credit = 1e6 * cfg.blackout.glow.reference[2]; s.runTime = cfg.blackout.interval - 1; assert.equal(E.blackout(cfg, s), false);
  s.runTime += 1; const { headway, revealed, courses } = structuredClone(s); s.exposure = { cinema: 5 };
  assert.ok(E.blackout(cfg, s));
  assert.deepEqual([s.light, s.earned, s.credit, s.runTime, s.owned.reduce((x, y) => x + y, 0)], [0, 0, 0, 0, 0]);
  assert.deepEqual([s.headway, s.revealed, s.courses, s.exposure], [headway, revealed, courses, { cinema: 5 }]);
});

test('Change of Course: loses Afterglow and promises, gives Headway for the Light fed', () => {
  const s = lateCity(); s.revealed = cfg.places.slice(0, cfg.course.needsPlaces[2]).map((p) => p.id); s.promises = { openDoor: true }; s.fed = cfg.course.headway.reference;
  assert.ok(E.changeCourse(cfg, s, 'coast'));
  assert.equal(s.headway, 1e6 + cfg.course.headway.base * cfg.course.headway.each[2]);
  assert.deepEqual([s.glow, s.vows, s.fed, s.promises, s.heading, s.courses], [0, 0, 0, {}, 'coast', 3]);
  assert.equal(E.mayChangeCourse(cfg, s), false, 'there are only three');
});

test('Kept Lights: free at the start of a run, only empty slots later', () => {
  const s = lateCity(); const max = E.slots(cfg, s); s.runTime = 60;
  E.keep(cfg, s, ['clockTower', 'bakery', 'radioShop']);
  assert.equal(s.kept.length, max); assert.deepEqual(s.kept.slice(0, 4), ['telegraph', 'hospital', 'pawnshop', 'clockTower']);
  s.runTime = 0; E.keep(cfg, s, ['bakery', 'engineRoom', 'bakery', 'archive']); assert.deepEqual(s.kept, ['bakery'], 'no key, unknown or repeated places');
});

test('ending: only after the horizon, both choices complete the game', () => {
  const s = lateCity(); assert.equal(E.endGame(cfg, s, 'stop'), false);
  s.revealed.push('horizon'); assert.equal(E.endGame(cfg, s, 'other'), false);
  assert.ok(E.endGame(cfg, structuredClone(s), 'run')); assert.ok(E.endGame(cfg, s, 'stop')); assert.equal(s.dawn, 'stop');
});

test('a saved game continues exactly like the original', () => {
  const a = lateCity(); E.offline(cfg, a, 5000); const b = JSON.parse(JSON.stringify(a)); assert.deepEqual(b, a);
  for (const s of [a, b]) { E.tapDial(s); for (let i = 0; i < 500; i += 1) E.step(cfg, s, 2); E.offline(cfg, s, 40000); }
  assert.deepEqual(b, a);
});

// ---------- Engine lever, places, Blackout rules ----------
test('Engine lever: only after the first Change of Course, only its three positions, and nothing is lost', () => {
  const s = E.newGame(cfg); assert.equal(E.setLever(cfg, s, 0.5), false);
  const c = lateCity(); assert.equal(E.setLever(cfg, c, 0.2), false);
  for (const x of cfg.course.lever) { assert.ok(E.setLever(cfg, c, x)); const { earned, fed } = c; E.step(cfg, c, 0); near((c.fed - fed) / (c.fed - fed + c.earned - earned), x, 1e-4); }
});

test('every place after the first six raises output for good, kept lit or not', () => {
  const s = lateCity(); const before = E.output(cfg, s); s.revealed.push('foundry'); assert.ok(!s.kept.includes('foundry'));
  near(E.output(cfg, s), before * cfg.placeBonus, 1e-12);
  const early = E.newGame(cfg); early.revealed = cfg.places.slice(0, 6).map((p) => p.id); assert.equal(E.returned(cfg, early), 1);
});

test('Blackout: refused while the permanent bonus would grow too little', () => {
  const s = lateCity(); s.runTime = cfg.blackout.interval; s.credit = 1; assert.equal(E.mayBlackout(cfg, s), false);
  while (E.blackoutValue(cfg, s) < cfg.blackout.minGain) s.credit *= 1.5;
  assert.equal(E.mayBlackout(cfg, s), true);
});

test('Logbook: one line for each Blackout after the first, up to the last one written', () => {
  const s = lateCity(); s.blackouts = 1; E.tell(cfg, s); assert.ok(!s.told.includes('log:1'));
  s.blackouts = 2; assert.ok(E.tell(cfg, s).includes('log:1')); s.blackouts = 99; E.tell(cfg, s); assert.equal(s.told.filter((x) => x.startsWith('log:')).length, cfg.logLines);
});

test('Promises: one for each Blackout, and Neighbours only in act 2', () => {
  const s = lateCity(); assert.equal(E.makePromise(cfg, s, 'openDoor'), false);
  s.credit = 1e6 * cfg.blackout.glow.reference[2]; s.runTime = cfg.blackout.interval; assert.ok(E.blackout(cfg, s));
  assert.equal(E.makePromise(cfg, s, 'neighbours'), false); const before = E.slots(cfg, s);
  assert.ok(E.makePromise(cfg, s, 'openDoor')); assert.equal(E.slots(cfg, s), before + 1);
  assert.equal(E.makePromise(cfg, s, 'spareKeys'), false);
});

test('Story: exactly 142 fragments exist, and each one is told once', () => {
  const s = E.newGame(cfg); const seen = [...E.tell(cfg, s)];
  Object.assign(s, { meterSeen: true, dialOn: true, beamOn: true }); seen.push(...E.tell(cfg, s));
  Object.assign(s, { act: 3, blackouts: 40, courses: 3, revealed: cfg.places.map((p) => p.id), owned: cfg.sources.map(() => 250) });
  for (let i = 0; i < 200; i += 1) { s.quiet = cfg.letters.quiet; seen.push(...E.tell(cfg, s)); }
  assert.ok(E.endGame(cfg, s, 'stop')); seen.push(...E.tell(cfg, s)); s.dawn = 'run'; seen.push(...E.tell(cfg, s));
  assert.equal(seen.length, 142); assert.equal(new Set(seen).size, 142);
});
