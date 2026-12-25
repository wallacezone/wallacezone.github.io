// Before Dawn: time, crank, saving and texts. Run with: node --test tests/before-dawn.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG as cfg } from '../before-dawn/config.mjs';
import * as E from '../before-dawn/economy.mjs';
import { newCrank, press, speedometer, advance, away, encode, decode } from '../before-dawn/session.mjs';
import { play } from '../sim/before-dawn/bots.mjs';
import it from '../before-dawn/text/it.mjs';
import en from '../before-dawn/text/en.mjs';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const city = () => Object.assign(E.newGame(cfg), { owned: [12, 9, 4, 0, 0, 0, 0, 0, 0, 0], light: 100, earned: 9000, meterSeen: true, dialOn: true });

test('Crank: 4 turns a second when held, one turn for each press, never more than 8', () => {
  const run = (seconds, crank, every) => { const s = E.newGame(cfg); let turns = 0; for (let i = 0; i < seconds * 10; i += 1) { if (every && i % every === 0) press(crank); turns += advance(cfg, s, 100, crank).turns; } return turns; };
  near(run(10, { held: true, pending: 0 }), 40); near(run(10, newCrank(), 2), 50); assert.ok(run(10, newCrank(), 1) <= 80 + 1e-9);
  const one = newCrank(); press(one); const s = E.newGame(cfg); near(advance(cfg, s, 1000, one).turns, 1); near(s.earned, 0.9);
});

test('Crank speed: full at once when held, counted over a second when pressed, nothing after', () => {
  const speed = speedometer(cfg); assert.equal(speed(0, 0, false), 0); assert.equal(speed(100, 0.4, true), 4); assert.equal(speed(200, 0, false), 0);
  assert.equal(speed(300, 1, false), 1); assert.equal(speed(800, 1, false), 2); assert.equal(speed(1300, 0, false), 1); assert.equal(speed(1900, 0, false), 0);
});

test('Time: the result does not depend on how often the page wakes up', () => {
  const [a, b] = [city(), city()]; let left = 0;
  advance(cfg, a, 30000); for (let ms = 0; ms < 30000;) { const d = Math.min(30000 - ms, 17 + (ms % 90)); left = advance(cfg, b, d + left).left; ms += d; }
  near(a.earned, b.earned); near(a.light, b.light);
});

test('Absence: short gaps are played, long ones use the exact calculation, up to 24 hours', () => {
  const [a, b] = [city(), city()]; assert.equal(away(cfg, a, 40), null); advance(cfg, b, 40000); near(a.earned, b.earned);
  const c = city(); const d = city(); const r = away(cfg, c, 7200); E.offline(cfg, d, 7200); near(c.earned, d.earned); near(r.light, d.earned - 9000); assert.equal(r.units, 0);
  assert.equal(away(cfg, city(), 90000).counted, cfg.offline.capSeconds); const e = city(); assert.equal(away(cfg, e, -500), null); assert.equal(e.earned, 9000);
});

test('Blackout: the wait shown by the lever is the wait of the rules', () => {
  const s = city(); assert.equal(E.blackoutWait(cfg, s, 100), Infinity); s.revealed = ['logbook']; assert.equal(E.blackoutWait(cfg, s, 100), 0);
  s.credit = 3e8; assert.ok(E.blackout(cfg, s)); s.runTime = 3600; s.credit = 0; const out = 2e4; const wait = E.blackoutWait(cfg, s, out); assert.ok(wait > 3 * 3600);
  s.runTime += wait; s.credit = wait * out; assert.ok(E.mayBlackout(cfg, s)); assert.ok(E.blackoutValue(cfg, s) >= cfg.blackout.minGain);
  s.credit *= 0.95; s.runTime += 9e4; assert.ok(!E.mayBlackout(cfg, s)); // the bonus was the last thing missing
  s.credit = 1e12; s.runTime = 100; assert.equal(E.blackoutWait(cfg, s, out), cfg.blackout.interval - 100);
});

test('Saving: a game comes back as it was, and what cannot be read is refused', () => {
  const s = city(); s.exposure = { bakery: 5 }; s.told = ['opening']; const back = decode(cfg, encode(s, 123)); assert.deepEqual(back, { state: s, at: 123 });
  const old = JSON.parse(encode(s, 1)); delete old.state.vows; assert.equal(decode(cfg, JSON.stringify(old)).state.vows, 0); // a field added later gets its starting value
  const wrong = (change) => { const d = JSON.parse(encode(s, 1)); change(d); return decode(cfg, JSON.stringify(d)); };
  for (const text of ['', '{', 'null', '[]', '{"game":"other"}']) assert.equal(decode(cfg, text), null);
  for (const change of [(d) => { d.version = 99; }, (d) => { d.state.owned = [1]; }, (d) => { d.state.owned[0] = -1; }, (d) => { d.state.light = null; }, (d) => { d.state.act = 7; }, (d) => { d.state.revealed = ['nowhere']; }, (d) => { d.at = 'x'; }]) assert.equal(wrong(change), null);
});

test('Texts: same keys and same blanks in both languages, fragments of at most 60 words', () => {
  assert.deepEqual(Object.keys(it), Object.keys(en));
  const blanks = (x) => (x.match(/\{\w+\}/g) ?? []).sort().join();
  for (const k of Object.keys(it)) { assert.ok(it[k].trim() && en[k].trim(), k); assert.equal(blanks(it[k]), blanks(en[k]), k); }
  for (const t of [it, en]) for (const k of Object.keys(t)) if (k.startsWith('tell.') && !k.endsWith('.title')) { assert.ok(t[k].split(/\s+/).length <= 60, k); assert.ok(t[`${k}.title`], k); }
  for (const g of cfg.sources) assert.ok(it[`source.${g.id}`], g.id);
  for (const p of cfg.places.filter((x) => x.act <= 2)) { assert.ok(it[`place.${p.id}`] && it[`family.${p.family}`], p.id); for (const k of Object.keys(p.rule)) assert.ok(it[`rule.${k}`], k); }
  for (const p of cfg.blackout.promises) assert.ok(it[`promise.${p.id}`] && it[`promise.${p.id}.effect`], p.id);
  for (const name of ['active', 'optimizer', 'idle']) { // every page of act 1 is written, whatever the way of playing
    const s = play(cfg, name, { stop: 'blackout', maxDays: 2 }).state; E.blackout(cfg, s); E.tell(cfg, s); for (const id of s.told) assert.ok(it[`tell.${id}`], id);
  }
});
