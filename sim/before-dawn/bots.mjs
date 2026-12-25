// Before Dawn: the three player profiles from GDD section 2.
import * as E from '../../before-dawn/economy.mjs';

const H = 3600; const M = 60; const DAY = 24 * H;
const three = [[0, H], [5 * H, 6 * H], [12.5 * H, 13.5 * H]];

export const BOTS = {
  active: { shop: 5, crank: [4, 2], tune: 0.8, saves: 30, buys: 'ten', sessions: () => three },
  optimizer: { shop: 2, crank: [6, 3], tune: 0.95, sessions: () => three },
  idle: {
    shop: 3, crank: [4, 0], tune: 0.8, tuneUntil: 10 * M, buys: 'max',
    sessions: (d) => [0, 8, 16].map((h) => [h * H, h * H + (d === 0 && h === 0 ? 10 * M : 2 * M)]),
  },
};

// ---------- purchases ----------
const quantity = (cfg, s, i, how) => {
  const max = E.affordable(cfg, s, i);
  if (!E.bulkOpen(cfg, s) || max < 1) return Math.min(1, max);
  return how === 'max' ? max : max >= cfg.bulk.size ? cfg.bulk.size : 1;
};

/** Active and Idle: an affordable upgrade first, then the most expensive source. Active may save briefly. */
function instinct(cfg, s, bot, income, opening) {
  const open = E.openUpgrades(cfg, s); let can = null;
  const off = E.priceMult(cfg, s);
  for (const u of open) if (u.cost * off <= s.light && (!can || u.cost > can.cost)) can = u;
  if (can) return { type: 'upgrade', id: can.id };
  if (bot.saves || opening) {
    const next = s.owned.findIndex((n, i) => n === 0 && E.onSale(cfg, s, i));
    const goals = [...open.map((u) => u.cost * off), ...(next >= 0 ? [E.sourceCost(cfg, s, next)] : [])];
    if (goals.some((c) => c > s.light && (c - s.light) / income < BOTS.active.saves)) return null;
  }
  for (let i = cfg.sources.length - 1; i >= 0; i -= 1) {
    if (!E.onSale(cfg, s, i)) continue;
    const k = quantity(cfg, s, i, bot.buys);
    if (k > 0) return { type: 'source', i, k };
  }
  return null;
}

/** Optimizer: the lowest cost / gain in current output. While it waits, it buys what pays back before the wait ends. */
function payback(cfg, s, bot, turns) {
  const g = E.globalMult(cfg, s) * (s.dialOn ? 1 + (E.dialMult(cfg, s) - 1) * bot.tune : 1);
  const now = cfg.sources.map((x, i) => E.sourceOutput(cfg, s, i)); const { gap } = cfg.favour;
  let best = null; let free = null; let quick = null;
  const consider = (act, cost, gain) => {
    if (gain <= 0) { if (!free && cost <= s.light && cost <= 0.05 * s.earned) free = act; return; }
    const pb = cost / gain;
    if (!best || pb < best.pb) best = { act, cost, pb };
    if (cost <= s.light && (!quick || pb < quick.pb)) quick = { act, cost, pb };
  };
  const trial = { ...s, owned: s.owned.slice() };
  for (let i = 0; i < cfg.sources.length; i += 1) {
    if (!E.onSale(cfg, s, i)) continue;
    for (const k of E.bulkOpen(cfg, s) ? [1, cfg.bulk.size] : [1]) {
      trial.owned[i] = s.owned[i] + k;
      let gain = E.sourceOutput(cfg, trial, i) - now[i];
      if (s.upgrades[`favour${i + gap + 1}`]) gain += E.sourceOutput(cfg, trial, i + gap) - now[i + gap];
      consider({ type: 'source', i, k }, E.sourceCost(cfg, s, i, k), gain * g);
      trial.owned[i] = s.owned[i];
    }
  }
  for (const u of E.openUpgrades(cfg, s)) {
    const gain = u.kind === 'source' ? now[u.source] * (u.mult - 1) * g
      : u.kind === 'favour' ? now[u.source] * cfg.favour.perUnit * s.owned[u.from] * g
        : u.kind === 'crank' ? turns * E.crankValue(cfg, s) * (u.mult - 1) : 0;
    consider({ type: 'upgrade', id: u.id }, E.upgradeCost(cfg, s, u), gain);
  }
  if (free) return free;
  if (!best || best.cost <= s.light) return best?.act ?? null;
  if (best.act.k > 1 && E.affordable(cfg, s, best.act.i) >= 1) return { ...best.act, k: 1 }; // same price in the end, and output rises sooner
  const income = E.output(cfg, s) * (s.dialOn ? 1 + (E.dialMult(cfg, s) - 1) * bot.tune : 1) + turns * E.crankValue(cfg, s);
  return quick && quick.pb < (best.cost - s.light) / income ? quick.act : null;
}

// ---------- the Beam ----------
/** Optimizer: how much a place raises output in the long run, as a logarithm. Cheaper prices count as cfg.bots.rich, a faster Beam as cfg.bots.beam. */
const projected = (cfg, { rule: r }) => Math.log(r.output ?? 1) + cfg.bots.beam * Math.log(r.beam ?? 1) - cfg.bots.rich * Math.log((r.cost ?? 1) * (r.tuneCost ?? 1) ** BOTS.optimizer.tune);

function chooseTarget(cfg, s, name, rate) {
  const t = E.targets(cfg, s).filter((p) => p.id !== s.target); if (!t.length) return null;
  const key = t.find((p) => p.key); if (key) return key.id; // everyone follows the story
  if (name === 'optimizer' && s.act === 1) {
    const gain = (p) => (p.rule.output ?? 1) - 1 + 1 - (p.rule.cost ?? 1) + 0.5 * (p.rule.dial ?? 0);
    return t.slice().sort((a, b) => a.exposure / (gain(a) + 1e-9) - b.exposure / (gain(b) + 1e-9))[0].id;
  }
  if (name === 'optimizer') return t.slice().sort((a, b) => a.exposure / (projected(cfg, a) + 0.05) - b.exposure / (projected(cfg, b) + 0.05))[0].id;
  if (name === 'idle') {
    const fits = t.filter((p) => E.exposureLeft(cfg, s, p.id) <= rate * 8 * H + s.reserve);
    if (fits.length) return fits.at(-1).id;
  }
  return t.slice().sort((a, b) => a.exposure - b.exposure)[0].id;
}

// ---------- resets ----------
/** Kept Lights by profile (GDD 2.3), best first. */
export function chooseKept(cfg, s, name, plan) {
  if (plan?.kept) return plan.kept(cfg, s);
  const open = s.revealed.map((id) => cfg.places.find((p) => p.id === id)).filter((p) => !p.key).reverse(); // newest first
  const first = (test) => [...open.filter(test), ...open.filter((p) => !test(p))].map((p) => p.id);
  if (name === 'idle') return first((p) => p.family === 'nightShift' || p.family === 'lens');
  if (name === 'active') return first((p) => ['works', 'thrift', 'hands'].includes(p.family));
  return open.sort((x, y) => projected(cfg, y) - projected(cfg, x)).map((p) => p.id); // Optimizer: highest projected output
}

/** In the order of the list, unless the plan names the one to make first. */
const makePromises = (cfg, s, plan) => { for (const id of [plan.promise, ...cfg.blackout.promises.map((p) => p.id)]) E.makePromise(cfg, s, id); };

/** Plays from t = 0 until `stop` ('blackout' or 'dawn') or `maxDays`. */
export function play(cfg, name, { stop = 'dawn', maxDays = 40, series = 0, plan = {}, trace = false } = {}) {
  const bot = BOTS[name]; const s = E.newGame(cfg);
  const log = { name, state: s, events: [], purchases: [], sessions: [], series: [], ratio: [], resets: [], waits: [], blackout: null, dawn: null, largest: 0 };
  let t = 0; let online = 0; const seen = new Set(); let revealed = 0; let state = '';
  const event = (id, extra) => { if (!seen.has(id)) { seen.add(id); log.events.push({ id, t, online, ...extra }); } };
  let run = { start: 0, startOnline: 0, peak: 0, peakAt: 0, peakOnline: 0 };
  let course = { ...run };
  let marks = []; // peaks to return to after a reset
  let lastBuy = 0; let resetOnline = -1e9; let trend = null; let wait = 0;
  if (trace) log.trace = []; // every action with its time, to play it again in the real page
  const note = (kind, what) => { log.trace?.push({ t, kind, what }); };
  event('opening', { fragment: true }); E.tell(cfg, s);

  const watch = () => {
    for (const id of E.tell(cfg, s)) event(id, { fragment: true });
    if (s.dialOn) event('dial'); if (s.beamOn) event('beam');
    if (s.bulkOn) event('bulk');
    s.owned.forEach((n, i) => { if (n > 0) event(cfg.sources[i].id); });
    while (revealed < s.revealed.length) { revealed += 1; event(`places${revealed}`); }
  };
  const peaks = (out) => {
    for (const r of [run, course]) if (out > r.peak) { r.peak = out; r.peakAt = t; r.peakOnline = online; }
    if (marks.length) marks = marks.filter((m) => {
      if (out < m.peak) return true;
      m.reset.back = t - m.reset.t; m.reset.backOnline = online - m.reset.online; return false;
    });
  };
  const afterReset = (kind, M0, extra) => {
    const old = kind === 'course' ? course : run;
    const reset = { kind, t, online, M: M0, n: log.resets.filter((r) => r.kind === kind).length + 1, peak: old.peak, took: old.peakAt - old.start, tookOnline: old.peakOnline - old.startOnline, back: null, cut: null, places: s.revealed.length, ...extra };
    log.resets.push(reset); marks.push({ peak: old.peak, reset });
    run = { start: t, startOnline: online, peak: 0, peakAt: t, peakOnline: online };
    if (kind === 'course') { course = { ...run }; marks = marks.filter((m) => { if (m.reset === reset) return true; m.reset.cut = t - m.reset.t; return false; }); }
    resetOnline = online; lastBuy = online; trend = null;
    event(`${kind}#${reset.n}`);
  };
  const tryReset = (left, first) => {
    log.largest = Math.max(log.largest, s.light, s.earned, s.fed);
    const enough = name === 'idle' ? first : left >= 15 * M;
    if (E.mayChangeCourse(cfg, s) && enough) {
      const heading = plan.heading?.(s) ?? cfg.bots.heading[name];
      const headway = s.headway + E.headwayGain(cfg, s);
      const M0 = E.permanent(cfg, s, 0, headway) / E.permanent(cfg, s);
      E.changeCourse(cfg, s, heading); // The Optimizer knows that Headway is useless in the last course.
      E.setLever(cfg, s, plan.lever?.(s) ?? cfg.course.lever[name === 'optimizer' && s.courses === cfg.course.opens.length ? 0 : 1]);
      E.keep(cfg, s, chooseKept(cfg, s, name, plan)); afterReset('course', M0, { headway }); return true;
    }
    if (!E.mayBlackout(cfg, s) || !enough) return false;
    const value = E.blackoutValue(cfg, s); let go = !s.blackouts;
    if (!go && name === 'optimizer') {
      const rate = Math.log(value) / Math.max(1, t - run.start);
      go = value >= 1.2 && trend !== null && rate < trend; trend = Math.max(rate, trend ?? 0);
    } else if (!go) go = value >= 1.5 && (name === 'idle' || online - lastBuy >= 60);
    if (!go) return false;
    E.blackout(cfg, s); makePromises(cfg, s, plan); E.keep(cfg, s, chooseKept(cfg, s, name, plan)); afterReset('blackout', value, { glow: s.glow });
    return true;
  };

  const { tick } = cfg; const every = Math.max(1, Math.round(bot.shop / tick)); const minute = Math.round(M / tick); let count = 0;
  let over = false; const sessions = plan.sessions ?? bot.sessions; const habit = plan.buys ? { ...bot, buys: plan.buys } : bot;
  for (let d = 0; d < maxDays && !over; d += 1) for (const [a, b] of sessions(d)) {
    const from = d * DAY + a; const to = d * DAY + b;
    if (from > t) {
      const before = E.mayDawn(cfg, s) || s.target !== 'horizon' ? null : structuredClone(s);
      E.offline(cfg, s, from - t);
      if (before && E.mayDawn(cfg, s)) { // when exactly: bisection on copies of the state
        let [lo, hi] = [0, from - t];
        for (let i = 0; i < 20; i += 1) { const mid = (lo + hi) / 2; const c = structuredClone(before); E.offline(cfg, c, mid); if (E.mayDawn(cfg, c)) hi = mid; else lo = mid; }
        log.horizon = t + hi;
      }
      t = from;
    }
    const session = { from, to, out0: E.output(cfg, s), buys: 0, resets: 0, online0: online };
    log.sessions.push(session); watch();
    let base = E.output(cfg, s); let marker = s.revealed.length; let units = E.sum(s.owned); let attended = 0; let unattended = 0;
    peaks(base); wait = 0; lastBuy = online;
    const ticks = Math.round((to - from) / tick);
    for (let k = 0; k < ticks; k += 1) {
      const turns = online < 10 * M || online - resetOnline < 2 * M ? bot.crank[0] : online < H ? bot.crank[1] : 0;
      if (s.dialOn && online < (bot.tuneUntil ?? Infinity) && s.needle >= cfg.dial.hold[s.act - 1] / bot.tune) { E.tapDial(s); note('tap', 'dial'); }
      if (s.beamOn && !s.target) { const id = chooseTarget(cfg, s, name === 'idle' && online < 8 * M ? 'active' : name, E.beamRate(cfg, s, base)); if (id) { E.aim(cfg, s, id); note('aim', id); } }
      if (s.blackouts && s.target && !s.queue && k % every === 0) { const id = chooseTarget(cfg, s, name, E.beamRate(cfg, s, base)); if (id) E.setQueue(cfg, s, id); }
      // A relaxed plan opens the shop only every plan.look[act] seconds, except in the first 2 minutes of a run, and then buys all it can.
      const relaxed = plan.look && s.act > 1 && online - resetOnline > 2 * M; const look = relaxed ? Math.round(plan.look[s.act - 2] / tick) : every;
      if (k % look === 0) {
        if (E.mayDawn(cfg, s)) {
          log.horizon ??= t;  E.endGame(cfg, s, 'stop'); log.dawn = { t, online }; watch(); over = true; break; }
        if ((relaxed || k % (every * 5) === 0) && s.act + s.blackouts > 0 && stop !== 'blackout' && tryReset(to - t, k === 0)) { base = E.output(cfg, s); session.resets += 1; watch(); units = E.sum(s.owned); }
        for (let press = 0; press < (relaxed ? 20 : 1); press += 1) {
        const act = name === 'optimizer' ? payback(cfg, s, bot, turns)
          : instinct(cfg, s, s.act > 1 ? habit : bot, base * (s.dialOn ? 2 : 1) + turns * E.crankValue(cfg, s), online < 10 * M);
        if (act && (act.type === 'source' ? E.buySource(cfg, s, act.i, act.k) : E.buyUpgrade(cfg, s, act.id))) {
          log.purchases.push({ t, online, session: log.sessions.length - 1, what: act.id ?? cfg.sources[act.i].id, k: act.k ?? 1 });
          note(act.type, act.id ?? act.i); log.waits.push({ gap: wait, online }); wait = 0;
          session.buys += 1; const next = E.output(cfg, s); if (next > base * 1.02) lastBuy = online;
          base = next; units = E.sum(s.owned); peaks(base);
        } else break;
        }
      }
      const gain = E.step(cfg, s, turns, base);
      t += tick; online += tick; count += 1; wait += tick;
      if (wait > 300 && k % every === 0 && (E.mayChangeCourse(cfg, s) || (E.mayBlackout(cfg, s) && E.blackoutValue(cfg, s) >= 1.5))) wait = 0;
      if (s.act > 1) { const u = E.sum(s.owned); if (u !== units) { units = u; base = E.output(cfg, s); peaks(base); } }
      if (s.revealed.length !== marker) { marker = s.revealed.length; base = E.output(cfg, s); }
      const now = `${log.purchases.length}|${s.revealed.length}|${s.meterSeen}|${s.dialOn}|${s.beamOn}`;
      if (now !== state || (s.letters.length && s.quiet >= cfg.letters.quiet)) { state = now; watch(); }
      if (log.crankShare60 === undefined && online >= H) log.crankShare60 = (cfg.crank.holdRate * E.crankValue(cfg, s)) / base;
      attended += gain; unattended += base * tick;
      if (count % minute === 0) {
        if (online > 10 * M + 1 && online - resetOnline > 10 * M) log.ratio.push({ online, value: attended / unattended }); attended = 0; unattended = 0;
      }
      if (series && count % Math.round(series / tick) === 0) log.series.push({
        t, online, light: s.light, earned: s.earned, output: base, places: s.revealed.length, glow: s.glow, headway: s.headway, permanent: E.permanent(cfg, s), owned: s.owned.slice() });
      if (stop === 'blackout' && s.revealed.includes('logbook')) {
        event('logbook');
        if (name === 'idle' || to - t >= 15 * M) { log.blackout = { t, online }; event('blackout'); over = true; break; }
      }
    }
    if (!over) t = to; log.waits.push({ gap: wait, online, open: true });
    log.largest = Math.max(log.largest, s.light, s.earned, s.fed);
    session.out1 = E.output(cfg, s); session.end = t;
    if (over) break;
  }
  log.end = { t, online }; log.awayRatio = 1 + E.awayBonus(cfg, s);
  return log;
}

export const firstRun = (cfg, name, options = {}) => play(cfg, name, { maxDays: 2, ...options, stop: 'blackout' });

/** One plan for each alternative of each main choice (threshold C1). A plan replaces the profile's own rule. */
const lead = (family) => ({ kept: (cfg, s) => {
  const p = cfg.places.filter((x) => s.revealed.includes(x.id) && !x.key).reverse();
  return [...p.filter((x) => x.family === family), ...p.filter((x) => x.family !== family)].map((x) => x.id);
} });
export const strategies = (cfg) => [
  ...['works', 'thrift', 'lens', 'nightShift', 'hands'].map((f) => ({ choice: 'Kept Lights', name: f, plan: lead(f) })),
  ...cfg.blackout.promises.map((p) => ({ choice: 'First promise', name: p.name, plan: { promise: p.id } })),
  ...cfg.course.headings.map((h) => ({ choice: 'Heading', name: h.name, plan: { heading: () => h.id } })),
  ...cfg.course.lever.map((x) => ({ choice: 'Engine lever', name: `${x * 100}%`, plan: { lever: () => x } })),
];

/** Active players with other habits. Reported, not judged. */
const hours = (...list) => () => list.map(([a, b]) => [a * H, b * H]);
export const habits = [
  { name: 'Active, as in section 2', plan: {} },
  { name: 'The same, buying Max instead of x10 from act 2', plan: { buys: 'max' } },
  { name: 'Relaxed: looks at the shop every 2 min in act 2 and every 5 min in act 3, buys Max', plan: { buys: 'max', look: [2 * M, 5 * M] } },
  { name: 'Six sessions of 30 min', plan: { sessions: hours([0, 0.5], [2.5, 3], [5, 5.5], [7.5, 8], [10, 10.5], [13, 13.5]) } },
  { name: 'Two sessions of 90 min', plan: { sessions: hours([0, 1.5], [12, 13.5]) } },
  { name: 'One session of 3 h', plan: { sessions: hours([12, 15]) } },
  { name: 'One session of 1 h', plan: { sessions: hours([12, 13]) } },
  { name: 'Two days off every week', plan: { sessions: (d) => (d % 7 === 4 || d % 7 === 5 ? [] : three) } },
];
