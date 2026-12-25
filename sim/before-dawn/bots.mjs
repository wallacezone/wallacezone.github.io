// Before Dawn: the three player profiles from GDD section 2, playing the first run.
import * as E from './economy.mjs';

const H = 3600; const M = 60;
const dayPlan = [[0, H], [5 * H, 6 * H], [12.5 * H, 13.5 * H]];

export const BOTS = {
  active: { shop: 5, crank: [4, 2], tune: 0.8, saves: 30, sessions: (d) => dayPlan },
  optimizer: { shop: 2, crank: [6, 3], tune: 0.95, sessions: (d) => dayPlan },
  idle: {
    shop: 3, crank: [4, 0], tune: 0.8, tuneUntil: 10 * M,
    sessions: (d) => (d === 0 ? [[0, 10 * M], [8 * H, 8 * H + 2 * M], [16 * H, 16 * H + 2 * M]]
      : [0, 8, 16].map((h) => [h * H, h * H + 2 * M])),
  },
};

const quantity = (cfg, s, i, how) => {
  const max = E.affordable(cfg, s, i);
  if (!E.bulkOpen(cfg, s) || max < 1) return Math.min(1, max);
  return how === 'max' ? max : max >= cfg.bulk.size ? cfg.bulk.size : 1;
};

/** Active and Idle: an affordable upgrade first, then the most expensive source. Active may save briefly. */
function instinct(cfg, s, bot, income, opening) {
  const open = E.openUpgrades(cfg, s);
  const can = open.filter((u) => u.cost <= s.light).sort((a, b) => b.cost - a.cost)[0];
  if (can) return { type: 'upgrade', id: can.id };
  if (bot.saves || opening) {
    const next = s.owned.findIndex((n, i) => n === 0 && E.onSale(cfg, s, i));
    const goals = [...open.map((u) => u.cost), ...(next >= 0 ? [E.sourceCost(cfg, s, next)] : [])];
    if (goals.some((c) => c > s.light && (c - s.light) / income < BOTS.active.saves)) return null;
  }
  for (let i = cfg.sources.length - 1; i >= 0; i -= 1) {
    if (!E.onSale(cfg, s, i)) continue;
    const k = quantity(cfg, s, i, bot === BOTS.idle ? 'max' : 'ten');
    if (k > 0) return { type: 'source', i, k };
  }
  return null;
}

/** Optimizer: the lowest cost / gain in current output, waiting for it if needed. */
function payback(cfg, s, bot, turns) {
  const tune = s.dialOn ? 1 + (E.dialMult(cfg, s) - 1) * bot.tune : 1;
  const value = (x) => E.output(cfg, x) * tune + turns * E.crankValue(cfg, x);
  const now = value(s); let best = null;
  const consider = (act, cost, next) => {
    const gain = value(next) - now;
    if (gain <= 0) { if (cost <= s.light && cost <= 0.05 * s.earned && !best?.free) best = { act, cost, pb: 0, free: true }; return; }
    if (!best || cost / gain < best.pb) best = { act, cost, pb: cost / gain };
  };
  cfg.sources.forEach((g, i) => {
    if (!E.onSale(cfg, s, i)) return;
    for (const k of E.bulkOpen(cfg, s) ? [1, cfg.bulk.size] : [1]) {
      const owned = s.owned.slice(); owned[i] += k;
      consider({ type: 'source', i, k }, E.sourceCost(cfg, s, i, k), { ...s, owned });
    }
  });
  for (const u of E.openUpgrades(cfg, s)) consider({ type: 'upgrade', id: u.id }, u.cost, { ...s, upgrades: { ...s.upgrades, [u.id]: true } });
  return best && best.cost <= s.light ? best.act : null;
}

function chooseTarget(cfg, s, name, rate) {
  const t = E.targets(cfg, s); if (!t.length) return null;
  const key = t.find((p) => p.key); if (key) return key.id; // everyone follows the story
  if (name === 'optimizer') {
    const gain = (p) => (p.rule.output ?? 0) + -(p.rule.cost ?? 0) + 0.5 * (p.rule.dial ?? 0);
    return t.slice().sort((a, b) => a.exposure / (gain(a) + 1e-9) - b.exposure / (gain(b) + 1e-9))[0].id;
  }
  if (name === 'idle') {
    const fits = t.filter((p) => E.exposureLeft(cfg, s, p.id) <= rate * 8 * H + s.reserve);
    if (fits.length) return fits.at(-1).id;
  }
  return t.slice().sort((a, b) => a.exposure - b.exposure)[0].id;
}

/** Plays from t = 0 until the first Blackout is possible (Logbook revealed) or `maxDays`. */
export function firstRun(cfg, name, { maxDays = 2, series = 0 } = {}) {
  const bot = BOTS[name]; const s = E.newGame(cfg);
  const log = { name, state: s, events: [], purchases: [], sessions: [], series: [], ratio: [], blackout: null };
  let t = 0; let online = 0; const seen = new Set(); let revealed = 0; let state = '';
  const event = (id, extra) => { if (!seen.has(id)) { seen.add(id); log.events.push({ id, t, online, ...extra }); } };
  const fragment = (id) => event(id, { fragment: true });
  fragment('opening');
  const watch = () => {
    if (s.meterSeen) fragment('meter');
    if (s.dialOn) event('dial'); if (s.beamOn) event('beam');
    if (E.bulkOpen(cfg, s)) event('bulk');
    s.owned.forEach((n, i) => {
      const { id } = cfg.sources[i];
      if (n > 0) event(id);
      if (n >= cfg.resident.first) fragment(`resident:${id}:1`);
      if (n >= cfg.resident.second) fragment(`resident:${id}:2`);
    });
    while (revealed < s.revealed.length) { fragment(`place:${s.revealed[revealed]}`); revealed += 1; event(`places${revealed}`); }
  };

  for (let d = 0; d < maxDays && !log.blackout; d += 1) for (const [a, b] of bot.sessions(d)) {
    const from = d * 24 * H + a; const to = d * 24 * H + b;
    if (from > t) { E.offline(cfg, s, from - t); t = from; }
    const session = { from, to, out0: E.output(cfg, s), buys: 0, online0: online, newPlaces: s.revealed.length - revealed };
    log.sessions.push(session); watch();
    let base = E.output(cfg, s); let marker = s.revealed.length; let attended = 0; let unattended = 0;
    const ticks = Math.round((to - from) / cfg.tick); const every = Math.round(bot.shop / cfg.tick);
    for (let k = 0; k < ticks; k += 1) {
      const turns = online < 10 * M ? bot.crank[0] : online < H ? bot.crank[1] : 0;
      if (s.dialOn && online < (bot.tuneUntil ?? Infinity) && s.needle >= cfg.dial.hold[0] / bot.tune) E.tapDial(s);
      if (!s.target && s.beamOn) { const id = chooseTarget(cfg, s, name === 'idle' && online < 8 * M ? 'active' : name, E.beamRate(cfg, s, base)); if (id) E.aim(cfg, s, id); }
      if (k % every === 0) {
        const act = name === 'optimizer' ? payback(cfg, s, bot, turns)
          : instinct(cfg, s, bot, base * (s.dialOn ? 2 : 1) + turns * E.crankValue(cfg, s), online < 10 * M);
        if (act) {
          const ok = act.type === 'source' ? E.buySource(cfg, s, act.i, act.k) : E.buyUpgrade(cfg, s, act.id);
          if (ok) {
            log.purchases.push({ t, online, session: log.sessions.length - 1, what: act.id ?? cfg.sources[act.i].id, k: act.k ?? 1 });
            session.buys += 1; base = E.output(cfg, s);
          }
        }
      }
      const gain = E.step(cfg, s, turns, base);
      t += cfg.tick; online += cfg.tick;
      if (s.revealed.length !== marker) { marker = s.revealed.length; base = E.output(cfg, s); }
      const now = `${log.purchases.length}|${s.revealed.length}|${s.meterSeen}|${s.dialOn}|${s.beamOn}`;
      if (now !== state) { state = now; watch(); }
      if (log.crankShare60 === undefined && online >= H) log.crankShare60 = (cfg.crank.holdRate * E.crankValue(cfg, s)) / base;
      attended += gain; unattended += base * cfg.tick;
      if (Math.round(online / cfg.tick) % Math.round(M / cfg.tick) === 0) {
        if (online > 10 * M + 1) log.ratio.push({ online, value: attended / unattended }); attended = 0; unattended = 0;
      }
      if (series && Math.round(online / cfg.tick) % Math.round(series / cfg.tick) === 0) log.series.push({
        t, online, light: s.light, earned: s.earned, output: base, places: s.revealed.length, owned: s.owned.slice() });
      if (s.revealed.includes('logbook')) {
        event('logbook');
        if (name === 'idle' || to - t >= 15 * M) { log.blackout = { t, online }; event('blackout'); break; }
      }
    }
    t = log.blackout ? t : to;
    session.out1 = E.output(cfg, s);
    if (log.blackout) break;
  }
  log.end = { t, online };
  log.awayRatio = 1 + E.awayBonus(cfg, s);
  return log;
}
