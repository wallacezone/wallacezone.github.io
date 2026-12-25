// Night Exchange: approved thresholds (GDD sections 3 and 4) applied to first-shift logs.
// `lo`/`hi` are pass/fail limits, `aim` is the design target. Do not change without the owner's consent.
import * as E from './economy.mjs';

const M = 60; const H = 3600;
const at = (log, id, clock = 'online') => log.events.find((e) => e.id === id)?.[clock] ?? Infinity;
const median = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 : NaN; };

/** The part of a wait in which no prestige was available. */
const blocked = (log, a, z) => (log.signable ?? []).reduce((w, [x, y]) => w - Math.max(0, Math.min(z, y) - Math.max(a, x)), z - a);
/** Waits between purchases while online. Each session starts and ends one. */
export function gaps(log) {
  const out = [];
  log.sessions.forEach((ses, n) => {
    let last = ses.online0;
    for (const p of log.purchases) if (p.session === n) { out.push({ gap: p.online - last, blocked: blocked(log, last, p.online), online: p.online }); last = p.online; }
    const end = log.sessions[n + 1]?.online0 ?? log.end.online;
    if (end > last) out.push({ gap: end - last, blocked: blocked(log, last, end), online: end, open: true });
  });
  return out;
}

export const WINDOWS = { // minutes online: [aim, lo, hi]
  opening: [['headset', 0.33, 0, 0.5], ['panel', 1, 0.67, 1.5], ['question', 1.5, 1, 2.25], ['report', 2.5, 1.75, 3], ['lamps', 3.5, 2.75, 4.5],
    ['desk', 4.75, 3.75, 6], ['cord1', 6, 5, 7], ['cord2', 8.5, 7, 9.5], ['quotaBar', 9.5, 8.5, 11]],
  active: [['bulk', 15, 10, 20], ['selector', 15, 10, 20], ['caller3', 20, 14, 28], ['relay', 35, 25, 50], ['caller4', 40, 30, 55], ['prize', 70, 62, 85], ['shiftChange', 85, 65, 120]],
  optimizer: [['bulk', 14, 9, 20], ['selector', 14, 9, 20], ['caller3', 18, 12, 28], ['relay', 30, 20, 45], ['caller4', 36, 25, 55], ['prize', 70, 62, 85], ['shiftChange', 75, 55, 110]],
};
export const IDLE = [['bulk', 8], ['selector', 8], ['caller3', 8], ['prize', 8], ['relay', 16], ['caller4', 16], ['shiftChange', 24]]; // hours elapsed, latest

export function check(cfg, log) {
  const rows = []; const { name } = log;
  const add = (id, what, value, lo, hi, aim, unit = '') => {
    const pass = value >= lo && value <= hi; const span = Number.isFinite(hi) ? hi - Math.max(lo, 0) : lo;
    const near = pass && ((Number.isFinite(hi) && value > hi - 0.2 * span) || (lo > 0 && value < lo + 0.2 * span));
    rows.push({ id, profile: name, what, value, lo, hi, aim, unit, pass, near: near && lo !== hi });
  };
  const warn = (what, value, lo, hi) => rows.push({ id: 'target', profile: name, what, value, lo, hi, aim: Math.sqrt(lo * hi), unit: 's', pass: true, near: value < lo || value > hi });
  for (const [id, aim, lo, hi] of [...WINDOWS.opening, ...(WINDOWS[name] ?? [])]) add('T4', id, at(log, id) / M, lo, hi, aim, 'min online');
  if (name === 'idle') for (const [id, hi] of IDLE) add('T4', id, at(log, id, 't') / H, 0, hi + 0.04, undefined, 'h elapsed');
  const news = [0, ...WINDOWS.opening.map(([id]) => at(log, id))].sort((a, b) => a - b);
  add('3.2', 'longest time without a new element, opening', Math.max(...news.slice(1).map((x, i) => x - news[i])), 0, 150, undefined, 's');

  const g = gaps(log); const early = g.filter((x) => x.online <= 10 * M + 0.05); const rest = g.filter((x) => x.online > 10 * M + 0.05);
  const band = (from, to) => median(rest.filter((x) => !x.open && x.online > from * M && x.online <= to * M).map((x) => x.gap));
  add('P1', 'longest wait, minutes 0-10', Math.max(...early.map((x) => x.gap)), 0, 30, undefined, 's');
  add('P3', 'purchases per minute, minutes 0-10', log.purchases.filter((p) => p.online <= 10 * M).length / 10, 0, 8, undefined, '/min');
  warn('median wait, minutes 0-10', median(early.map((x) => x.gap)), 8, 15);
  if (name !== 'idle') {
    add('P2', 'longest wait after minute 10', Math.max(...rest.map((x) => x.gap)), 0, 600, undefined, 's');
    const [a, b] = name === 'active' ? [[15, 40], [25, 75]] : [[10, 45], [10, 90]];
    warn('median wait, minutes 10-60', band(10, 60), ...a); warn('median wait, minute 60 to the Shift Change', band(60, 1e9), ...b);
    const r = log.ratio.map((x) => x.value);
    add('A1', 'attended / unattended, lowest minute', Math.min(...r), 1.5, 3, undefined, 'x');
    add('A1', 'attended / unattended, highest minute', Math.max(...r), 1.5, 3, undefined, 'x');
    if (name === 'active') add('A1', 'attended / unattended, average', r.reduce((x, y) => x + y, 0) / r.length, 1.9, 2.3, 2.1, 'x');
    add('A2', 'attended / away, Nights at its cap', (1 + (name === 'active' ? 0.8 : 0.95) * cfg.lamps.share) / (1 + cfg.familyCap.nights), 1.5, Infinity, undefined, 'x');
    add('A3', 'by hand / unattended output, minute 60', log.handShare ?? Infinity, 0, 0.1, undefined, 'x');
    const f = [...log.texts.map((x) => x.online), log.end.online];
    add('S1', 'longest time online without a new text', Math.max(...f.slice(1).map((x, i) => x - f[i])) / M, 0, 45, undefined, 'min');
  } else {
    const checks = log.sessions.slice(1); const inside = (c, e) => e.t >= c.from && e.t <= c.to;
    add('P4', 'checks with a meaningful decision', checks.filter((c) => c.out1 >= 1.1 * c.out0 || log.events.some((e) => e.choice && inside(c, e))).length / checks.length, 1, 1, undefined, 'share');
    add('P5', 'slowest first purchase or reset in a check', Math.max(...checks.map((c) => Math.min(c.first ?? Infinity, log.shift && inside(c, log.shift) ? log.shift.t - c.from : Infinity))), 0, 10, undefined, 's');
    const has = checks.map((c, k) => log.texts.some((x) => x.session === k + 1) || (log.shift && inside(c, log.shift)));
    add('S2', 'checks with a new text', has.filter(Boolean).length / checks.length, 0.75, Infinity, undefined, 'share');
  }
  add('S3', 'texts heard by minute 10', log.texts.filter((x) => x.online <= 10 * M).length, 5, Infinity);
  return rows;
}

const DAY = 24 * H;
export const GAME = { // days elapsed: [aim, lo, hi]
  active: { transfer1: [3, 2, 4.5], transfer2: [5.5, 4, 8], transfer3: [7.5, 5.5, 11], end: [9, 7, 14] },
  optimizer: { transfer1: [2.5, 1.5, 4], transfer2: [4.5, 3, 6.5], transfer3: [6.2, 4.5, 9], end: [7.5, 5.5, 11.5] },
  idle: { transfer1: [6, 4, 8.5], transfer2: [10.5, 7, 14.5], transfer3: [14.5, 10, 20], end: [18, 13, 24] },
};
const DAY1 = { active: [2, 3], optimizer: [2, 4], idle: [0, 1] };
const BAND = { active: [[30, 120], [60, 180]], optimizer: [[15, 150], [30, 240]] };
export const back = (r) => (r.done ? r.on / r.was.on : Infinity);

/** The thresholds that need the whole game. */
export function checkGame(cfg, log) {
  const rows = []; const { name } = log;
  const add = (id, what, value, lo, hi, unit = '') => {
    const pass = value >= lo && value <= hi; const span = Number.isFinite(hi) ? hi - Math.max(lo, 0) : lo;
    const near = pass && lo !== hi && ((Number.isFinite(hi) && value > hi - 0.2 * span) || (lo > 0 && value < lo + 0.2 * span));
    rows.push({ id, profile: name, what, value, lo, hi, unit, pass, near });
  };
  const warn = (what, value, lo, hi) => rows.push({ id: 'target', profile: name, what, value, lo, hi, unit: 's', pass: true, near: value < lo || value > hi });
  for (const [id, [, lo, hi]] of Object.entries(GAME[name])) add(id === 'end' ? { active: 'T1', optimizer: 'T2', idle: 'T3' }[name] : 'T4', id === 'end' ? 'game complete' : `Transfer ${id.at(-1)}`, at(log, id, 't') / DAY, lo, hi, 'days');
  add('T4', 'Shift Changes by the end of day 1', log.resets.filter((r) => r.kind === 'shift' && r.day < 1).length, ...DAY1[name]);
  const online = [...log.texts.map((x) => x.online), log.release?.on0 ?? log.end.online];
  add('S4', 'most texts in the first 5 min of a session', Math.max(...log.sessions.slice(1).map((c, k) => log.texts.filter((x) => x.session === k + 1 && x.t - c.from <= 5 * M).length)), 0, cfg.text.onArrival);
  if (name !== 'idle') {
    const g = gaps(log).filter((x) => x.online > 10 * M); const turn = at(log, 'transfer1'); const first = at(log, 'shiftChange');
    add('P2', 'longest wait, no prestige available', Math.max(...g.map((x) => x.blocked)), 0, 600, 's');
    const band = (a, z) => median(g.filter((x) => !x.open && x.online > a && x.online <= z).map((x) => x.gap));
    warn('median wait, act 2', band(first, turn), ...BAND[name][0]); warn('median wait, act 3', band(turn, Infinity), ...BAND[name][1]);
    add('R1', 'slowest return to the peak / time it took before', Math.max(...log.resets.map(back)), 0, 1 / 3, 'x');
    const r = log.ratio.map((x) => x.value);
    add('A1', 'attended / unattended, lowest minute', Math.min(...r), 1.5, 3, 'x'); add('A1', 'attended / unattended, highest minute', Math.max(...r), 1.5, 3, 'x');
    if (name === 'active') add('A1', 'attended / unattended, average', r.reduce((x, y) => x + y, 0) / r.length, 1.9, 2.3, 'x');
    add('S1', 'longest time online without a new text', Math.max(...online.slice(1).map((x, i) => x - online[i])) / M, 0, 45, 'min');
  } else {
    const checks = log.sessions.slice(1); const inside = (c, e) => e.t >= c.from && e.t <= c.to; const worth = (r, c) => r.t0 >= c.from && r.t0 <= c.to && r.g >= 1.5;
    add('P4', 'checks with a meaningful decision', checks.filter((c) => c.out1 >= 1.1 * c.out0 || log.resets.some((r) => worth(r, c)) || log.events.some((e) => e.choice && inside(c, e))).length / checks.length, 1, 1, 'share');
    add('P5', 'slowest first purchase or reset in a check', Math.max(...checks.map((c) => Math.min(c.first ?? Infinity, ...log.resets.filter((r) => r.t0 >= c.from && r.t0 <= c.to).map((r) => r.t0 - c.from)))), 0, 10, 's');
    const has = checks.map((c, k) => log.texts.some((x) => x.session === k + 1)); let dry = 0; let most = 0; for (const h of has) { dry = h ? 0 : dry + 1; most = Math.max(most, dry); }
    add('S2', 'checks with a new text', has.filter(Boolean).length / checks.length, 0.75, Infinity, 'share'); add('S2', 'most checks in a row without one', most, 0, 1);
  }
  if (name === 'optimizer') {
    add('L2', 'ready prizes left for another hour', log.prizes.filter((p) => p.held >= H).length / log.prizes.length, 0.25, 0.75, 'share');
    add('L2', 'acts 2 and 3 with both choices made', [2, 3].filter((a) => [true, false].every((h) => log.prizes.some((p) => p.act === a && (p.held >= H) === h))).length, 2, 2);
    const all = Object.values(log.cordTime); add('L3', 'largest share of cord time for one caller', Math.max(...all) / all.reduce((a, b) => a + b, 0), 0, 0.35, 'share');
  }
  if (log.release?.seconds) {
    const { release: r } = log;
    add('F1', 'peak output in the Release / attended output before', r.peak / r.output, 100, Infinity, 'x');
    add('F2', 'calls released / Waiting at the start', log.state.released / r.waiting0, 1 - 1e-9, 1 + 1e-9); add('F2', 'Waiting at the end', r.waiting, 0, 0);
    add('F3', 'length of the Release', r.seconds / M, 3, 6, 'min');
  }
  return rows;
}

/** B1: share of positions that differ in the first `n` purchases. */
export function difference(a, b, n = 200) {
  const size = Math.min(n, a.purchases.length, b.purchases.length); let d = 0;
  for (let i = 0; i < size; i += 1) if (a.purchases[i].what !== b.purchases[i].what) d += 1;
  return { size, share: d / size };
}
