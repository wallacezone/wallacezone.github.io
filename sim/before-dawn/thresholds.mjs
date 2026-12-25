// Before Dawn: approved thresholds (GDD sections 3 and 4) applied to first-run logs.
// `lo`/`hi` are pass/fail limits; `aim` is the design target. Do not change without the owner's consent.
import * as E from '../../before-dawn/economy.mjs';

const M = 60; const H = 3600;
const at = (log, id, clock = 't') => log.events.find((e) => e.id === id)?.[clock] ?? Infinity;
const median = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 : NaN; };

/** Gaps between purchases while online, as {gap, online}. The start of a session opens a gap. */
export function gaps(log) {
  const out = [];
  log.sessions.forEach((ses, n) => {
    let last = ses.online0;
    for (const p of log.purchases) if (p.session === n) { out.push({ gap: p.online - last, online: p.online }); last = p.online; }
    const end = log.sessions[n + 1]?.online0 ?? log.end.online;
    if (end > last) out.push({ gap: end - last, online: end, open: true });
  });
  return out;
}

const UNLOCKS = { // minutes online: [aim, lo, hi]
  opening: [['candle', 0.33, 0, 0.5], ['oilLamp', 1, 0.67, 1.5], ['resident:candle:1', 2, 1.5, 2.75], ['meter', 3, 2.25, 4],
    ['dial', 4, 3, 5], ['gasLantern', 5, 4, 6.5], ['beam', 6, 5, 7.5], ['places1', 8, 7, 9.5]],
  active: [['bulk', 15, 10, 20], ['arcLamp', 15, 10, 20], ['places2', 20, 15, 30], ['neonSign', 35, 25, 50], ['places3', 45, 30, 60], ['blackout', 95, 75, 150]],
  optimizer: [['bulk', 15, 10, 20], ['arcLamp', 15, 10, 20], ['places2', 20, 12, 30], ['neonSign', 30, 20, 45], ['places3', 40, 25, 60], ['blackout', 85, 65, 150]],
};
const IDLE = [['bulk', 8], ['arcLamp', 8], ['places2', 8], ['neonSign', 16], ['places3', 16], ['blackout', 24]]; // hours elapsed, latest

export function check(cfg, log) {
  const rows = []; const { name } = log;
  const add = (id, what, value, lo, hi, aim, unit = '') => {
    const pass = value >= lo && value <= hi;
    const near = pass && ((Number.isFinite(hi) && value > hi - 0.2 * (hi - Math.max(lo, 0)) && hi > 0) || (lo > 0 && value < lo + 0.2 * ((Number.isFinite(hi) ? hi : 2 * lo) - lo)));
    rows.push({ id, profile: name, what, value, lo, hi, aim, unit, pass, near });
  };
  for (const [id, aim, lo, hi] of [...UNLOCKS.opening, ...(UNLOCKS[name] ?? [])]) add('T4', id, at(log, id, 'online') / M, lo, hi, aim, 'min online');
  if (name === 'idle') for (const [id, hi] of IDLE) add('T4', id, at(log, id) / H, 0, hi + 0.04, undefined, 'h elapsed');

  const g = gaps(log); const early = g.filter((x) => x.online <= 10 * M + 0.05); const rest = g.filter((x) => x.online > 10 * M + 0.05);
  add('P1', 'longest wait, minutes 0-10', Math.max(...early.map((x) => x.gap)), 0, 30, undefined, 's');
  const buys = log.purchases.filter((p) => p.online <= 10 * M).length / 10;
  add('P3', 'purchases per minute, minutes 0-10', buys, 0, 10, 6, '/min');
  if (name !== 'idle') {
    add('P2', 'longest wait after minute 10', Math.max(...rest.map((x) => x.gap)), 0, 600, undefined, 's');
    const band = (from, to) => median(rest.filter((x) => !x.open && x.online > from * M && x.online <= to * M).map((x) => x.gap));
    const T = name === 'active' ? 20 : 15;
    rows.push(...[['median wait, minutes 0-10', median(early.map((x) => x.gap)), 8, 15], ['median wait, minutes 10-60', band(10, 60), T, 45], ['median wait, minute 60 to Blackout', band(60, 1e9), 30, 90]]
      .map(([what, value, lo, hi]) => ({ id: 'target', profile: name, what, value, lo, hi, aim: Math.sqrt(lo * hi), unit: 's', pass: true, near: value < lo || value > hi })));
    const r = log.ratio.map((x) => x.value);
    add('A1', 'attended / unattended, lowest minute', Math.min(...r), 1.5, 3, undefined, 'x');
    add('A1', 'attended / unattended, highest minute', Math.max(...r), 1.5, 3, undefined, 'x');
    if (name === 'active') add('A1', 'attended / unattended, average', r.reduce((a, b) => a + b, 0) / r.length, 1.8, 2.2, 2, 'x');
    add('A1', 'attended / away (Night Shift included)', (1 + cfg.dial.bonus * (name === 'active' ? 0.8 : 0.95)) / log.awayRatio, 1.5, 3, undefined, 'x');
    const f = [...log.events.filter((e) => e.fragment).map((e) => e.online), log.end.online];
    add('S1', 'longest time online without a fragment', Math.max(...f.slice(1).map((x, i) => x - f[i])) / M, 0, 45, undefined, 'min');
    add('5.4', 'crank at 4 turns/s / unattended output, minute 60', log.crankShare60, 0, 0.1, undefined, 'x');
  } else {
    const checks = log.sessions.slice(1); const inCheck = (c, e) => e.t >= c.from && e.t <= c.to;
    add('P4', 'checks with a meaningful decision', checks.filter((c) => c.out1 >= 1.1 * c.out0 || log.events.some((e) => inCheck(c, e))).length / checks.length, 1, 1, undefined, 'share');
    add('S2', 'checks with a new fragment', checks.filter((c) => log.events.some((e) => e.fragment && inCheck(c, e))).length / checks.length, 0.6, Infinity, undefined, 'share');
    add('P5', 'slowest first purchase or reset in a check', Math.max(...checks.map((c, i) => Math.min(...log.purchases.filter((p) => p.session === i + 1).map((p) => p.t), log.blackout?.t ?? Infinity) - c.from)), 0, 10, undefined, 's');
  }
  add('S3', 'fragments read by minute 10', log.events.filter((e) => e.fragment && e.online <= 10 * M).length, 4, Infinity);
  return rows;
}

/** Checks on a whole game (GDD 3.3, 3.4 and 4). */
export function checkGame(cfg, log) {
  const rows = []; const { name } = log; const D = 24 * H; const idle = name === 'idle';
  const add = (id, what, value, lo, hi, aim, unit = '') => {
    const pass = value >= lo && value <= hi; const span = Number.isFinite(hi) ? hi - lo : lo;
    rows.push({ id, profile: name, what, value, lo, hi, aim, unit, pass, near: pass && ((Number.isFinite(hi) && value > hi - 0.2 * span) || (lo > 0 && value < lo + 0.2 * span)) });
  };
  const [d1, d2, d3, end] = { active: [[4, 2.5, 5], [6.5, 5, 9], [8.5, 6, 12], [10, 7, 14]], optimizer: [[3.2, 2, 4.5], [5.2, 3.5, 7.5], [6.8, 4.5, 9.5], [8, 6, 12]], idle: [[8, 5, 11], [13.5, 9, 18], [18, 12, 23], [22, 14, 28]] }[name];
  const course = (n) => (log.resets.find((r) => r.kind === 'course' && r.n === n)?.t ?? Infinity) / D;
  add({ active: 'T1', optimizer: 'T2', idle: 'T3' }[name], 'game complete', (log.dawn?.t ?? Infinity) / D, end[1], end[2], end[0], 'days');
  [d1, d2, d3].forEach(([aim, lo, hi], i) => add('T4', `Change of Course ${i + 1}`, course(i + 1), lo, hi, aim, 'days'));
  add('T4', 'Blackouts by the end of day 1', log.resets.filter((r) => r.kind === 'blackout' && r.t <= D + 120).length, idle ? 0 : 2, idle ? 1 : name === 'active' ? 3 : 4);
  for (const kind of ['blackout', 'course']) {
    const all = log.resets.filter((r) => r.kind === kind);
    // A reset cut short by a Change of Course or by Dawn before the limit has nothing to judge.
    const worst = Math.max(...all.map((r) => r.back !== null ? r.back / r.took
      : (r.cut ?? log.end.t - r.t) < r.took / 3 ? 0 : Infinity));
    add(idle ? 'R2' : 'R1', `slowest return to the peak after a ${kind === 'blackout' ? 'Blackout' : 'Change of Course'}, share of the previous time`, worst, 0, idle ? Infinity : 1 / 3);
  }
  const f = [...log.events.filter((e) => e.fragment).map((e) => e.online), log.end.online];
  if (!idle) {
    add('P2', 'longest wait after minute 10', Math.max(...log.waits.filter((x) => x.online > 10 * M + 0.05).map((x) => x.gap)), 0, 600, undefined, 's');
    add('S1', 'longest time online without a fragment', Math.max(...f.slice(1).map((x, i) => x - f[i])) / M, 0, 45, undefined, 'min');
    const first = log.resets[0]?.online ?? Infinity; const turn = log.resets.find((x) => x.kind === 'course')?.online ?? Infinity;
    for (const [act, from, to, lo, hi] of [[2, first, turn, 30, 120], [3, turn, Infinity, 60, 180]]) {
      const value = median(log.waits.filter((x) => !x.open && x.online > from && x.online <= to).map((x) => x.gap));
      rows.push({ id: 'target', profile: name, what: `median wait, act ${act}`, value, lo, hi, aim: Math.sqrt(lo * hi), unit: 's', pass: true, near: !(value >= lo && value <= hi) });
    }
    const r = log.ratio.map((x) => x.value);
    add('A1', 'attended / unattended, lowest minute', Math.min(...r), 1.5, 3, undefined, 'x');
    add('A1', 'attended / unattended, highest minute', Math.max(...r), 1.5, 3, undefined, 'x');
    if (name === 'active') add('A1', 'attended / unattended, average', r.reduce((a, b) => a + b, 0) / r.length, 1.8, 2.2, 2, 'x');
  } else {
    const checks = log.sessions.slice(1).filter((c) => c.end - c.from > 60 || !log.dawn); const inCheck = (c, e) => e.t >= c.from && e.t <= c.end;
    const useful = checks.map((c) => c.out1 >= 1.1 * c.out0 || c.resets > 0 || log.events.some((e) => inCheck(c, e)));
    const told = checks.map((c) => log.events.some((e) => e.fragment && inCheck(c, e)));
    let row = 0; let longest = 0; for (const x of told) { row = x ? 0 : row + 1; longest = Math.max(longest, row); }
    add('P4', 'checks with a meaningful decision', useful.filter(Boolean).length / checks.length, 1, 1, undefined, 'share');
    add('S2', 'checks with a new fragment', told.filter(Boolean).length / checks.length, 0.6, Infinity, undefined, 'share');
    add('S2', 'most checks in a row without a fragment', longest, 0, 2);
    add('P5', 'slowest first purchase or reset in a check', Math.max(...checks.map((c, i) => Math.min(...log.purchases.filter((p) => p.session === i + 1).slice(0, 1).map((p) => p.t), ...log.resets.filter((r) => inCheck(c, r)).map((r) => r.t)) - c.from)), 0, 10, undefined, 's');
  }
  return rows;
}

/** B1: share of positions that differ in the first `n` purchases. */
export function difference(a, b, n = 200) {
  const size = Math.min(n, a.purchases.length, b.purchases.length); let d = 0;
  for (let i = 0; i < size; i += 1) if (a.purchases[i].what !== b.purchases[i].what) d += 1;
  return { size, share: d / size };
}
