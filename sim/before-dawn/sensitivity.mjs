// Before Dawn: changes one key parameter at a time and plays the first run and the whole game again (threshold X1).
// Works in parallel with worker threads. Used by run.mjs; on its own: node sim/before-dawn/sensitivity.mjs [parameter ...]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../../before-dawn/config.mjs';
import { firstRun, play } from './bots.mjs';
import { check, checkGame } from './thresholds.mjs';

const rules = (cfg, key, f) => { // changes the strength of every place rule of one kind, on a logarithmic scale
  for (const p of [...cfg.places, ...cfg.course.headings]) if (p.rule[key]) p.rule[key] **= f;
};
/** Key parameters: [what the document calls it, how a factor changes it]. */
export const PARAMS = {
  prices: ['Price of every source', (c, f) => c.sources.forEach((g) => { g.baseCost *= f; })],
  outputs: ['Output of every source', (c, f) => c.sources.forEach((g) => { g.output *= f; })],
  growth: ['Price growth, r - 1, sources 1 to 6', (c, f) => { c.growth = 1 + (c.growth - 1) * f; }],
  lateGrowth: ['Price growth, r - 1, sources 7 to 10', (c, f) => c.sources.forEach((g) => { if (g.growth) g.growth = 1 + (g.growth - 1) * f; })],
  upgradePrice: ['Price of source upgrades', (c, f) => { c.sourceUpgrades.priceUnits *= f; }],
  dial: ['Dial bonus', (c, f) => { c.dial.bonus *= f; }],
  exposure: ['Exposure of every place', (c, f) => c.places.forEach((p) => { p.exposure *= f; })],
  beamExponent: ['Exponent of the Beam', (c, f) => { c.beam.exponent *= f; }],
  placeOutput: ['Strength of output rules', (c, f) => rules(c, 'output', f)],
  placeCost: ['Strength of discounts', (c, f) => { rules(c, 'cost', f); rules(c, 'tuneCost', f); }],
  placeBonus: ['Bonus of every place revealed', (c, f) => { c.placeBonus **= f; }],
  glowBase: ['Afterglow, base', (c, f) => { c.blackout.glow.base *= f; }],
  glowExponent: ['Afterglow, exponent', (c, f) => { c.blackout.glow.exponent *= f; }],
  interval: ['Interval between Blackouts', (c, f) => { c.blackout.interval *= f; }],
  minGain: ['Least gain of a Blackout', (c, f) => { c.blackout.minGain *= f; }],
  autoFactor: ['Reserve kept by residents', (c, f) => { c.auto.factor *= f; }],
  headwayBase: ['Headway, base', (c, f) => { c.course.headway.base *= f; }],
  headwayExponent: ['Headway, exponent', (c, f) => { c.course.headway.exponent *= f; }],
};
/** Parameters that act from the first Blackout on: the first run stays the same. */
const LATER = ['placeBonus', 'glowBase', 'glowExponent', 'minGain', 'interval', 'autoFactor', 'headwayBase', 'headwayExponent', 'lateGrowth'];
export const varied = (cfg, name, factor) => { const c = structuredClone(cfg); if (name) PARAMS[name][1](c, factor); return c; };

const slim = (x) => ({ id: x.id, profile: x.profile, what: x.what, value: x.value, pass: x.pass });
/** Every T, P, R, A and S check for one bot in one variant. */
export function evaluate(cfg, bot, tick, sameStart = false) {
  const first = sameStart ? null : firstRun(cfg, bot); const game = play({ ...cfg, tick }, bot, { maxDays: 40 });
  return { bot, dawn: game.dawn ? game.dawn.t / 86400 : Infinity, checks: [...(first ? check(cfg, first) : []), ...checkGame(cfg, game)].filter((x) => /^[TPRAS]\d/.test(x.id)).map(slim),
    resets: game.resets.map((r) => [r.kind, r.n, r.M, r.took, r.back]), waits: game.waits.filter((w) => w.gap > 600 && w.online > 601).map((w) => [w.gap, w.online]) };
}

/** Runs jobs {cfg, bot, tick} on every core and returns the results in the same order. */
export function parallel(jobs) {
  const out = new Array(jobs.length); let next = 0;
  const one = () => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: 'evaluate' });
    const send = () => { if (next < jobs.length) { w.postMessage({ i: next, ...jobs[next] }); next += 1; } else { w.terminate(); done(); } };
    w.on('message', ({ i, result }) => { out[i] = result; send(); }); w.on('error', fail); send();
  });
  return Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, one)).then(() => out);
}

export const BOT_NAMES = ['active', 'optimizer', 'idle'];
export async function sensitivity(cfg, factors = [0.8, 1.2], names = Object.keys(PARAMS), tick = 0.5) {
  const cases = names.flatMap((name) => factors.map((factor) => ({ name, factor })));
  const results = await parallel(cases.flatMap((c) => BOT_NAMES.map((bot) => ({ cfg: varied(cfg, c.name, c.factor), bot, tick, sameStart: LATER.includes(c.name) }))));
  return cases.map((c, i) => {
    const part = results.slice(3 * i, 3 * i + 3);
    return { ...c, dawn: part.map((x) => x.dawn), failed: part.flatMap((x) => x.checks.filter((y) => !y.pass)), part };
  });
}

/** The widest range around 1 in which every check still passes, tested in steps. */
export function safeRange(cases, name, steps) {
  const ok = (f) => cases.find((c) => c.name === name && Math.abs(c.factor - f) < 1e-9)?.failed.length === 0;
  let lo = 1; let hi = 1;
  for (const d of steps) { if (!ok(1 - d)) break; lo = 1 - d; }
  for (const d of steps) { if (!ok(1 + d)) break; hi = 1 + d; }
  return [lo, hi];
}

if (!isMainThread && workerData === 'evaluate') parentPort.on('message', ({ i, cfg, bot, tick, sameStart }) => parentPort.postMessage({ i, result: evaluate(cfg, bot, tick, sameStart) }));
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = process.argv.slice(2);
  for (const r of await sensitivity(CONFIG, [0.8, 1, 1.2], names.length ? names : undefined)) {
    if (r.factor === 1 && r.name !== (names[0] ?? 'prices')) continue;
    console.log(`${r.name.padEnd(16)} x${r.factor}  Dawn ${r.dawn.map((d) => d.toFixed(1)).join(' / ')}  ${r.failed.length} failed`);
    for (const x of r.failed) console.log(`    ${x.id} ${x.profile} ${x.what}: ${+x.value.toPrecision(3)}`);
  }
}
