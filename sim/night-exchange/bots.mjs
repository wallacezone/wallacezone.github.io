// Night Exchange: the three player profiles (GDD section 2), playing the first shift.
import * as E from './economy.mjs';

const M = 60; const H = 3600;
const evening = [[0, 105 * M], [11 * H, 11 * H + 30 * M], [16.5 * H, 16.5 * H + 45 * M]];
export const BOTS = {
  active: { shop: 4, hand: [4, 2], lamps: 0.8, saves: 20, sessions: () => evening, left: 20 * M },
  optimizer: { shop: 2, hand: [6, 3], lamps: 0.95, sessions: () => evening, left: 20 * M },
  idle: { shop: 4, hand: [4, 0], lamps: 0.8, saves: 0, left: 0,
    sessions: (d) => [0, 8, 16].map((h) => [h * H, h * H + (d === 0 && h === 0 ? 10 : 2) * M]) },
};

/** Active and Idle: an affordable upgrade first, then the dearest equipment. Active may save briefly. */
function instinct(cfg, s, bot, income, opening) {
  const open = E.openUpgrades(cfg, s);
  const can = open.filter((u) => u.price <= s.calls).sort((a, b) => b.price - a.price)[0];
  if (can) return { upgrade: can.id };
  const saves = opening ? BOTS.active.saves : bot.saves;
  if (saves) {
    const goals = open.map((u) => u.price);
    s.owned.forEach((n, i) => { if (!n && E.onSale(cfg, s, i)) goals.push(E.price(cfg, s, i)); });
    if (goals.some((c) => c > s.calls && (c - s.calls) / income < saves)) return null;
  }
  for (let i = s.owned.length - 1; i >= 0; i -= 1) {
    const max = E.onSale(cfg, s, i) ? E.affordable(cfg, s, i) : 0; if (!max) continue;
    if (!E.bulkOpen(cfg, s)) return { i, k: 1 };
    return { i, k: bot === BOTS.idle ? max : max >= cfg.bulk.size ? cfg.bulk.size : 1 };
  }
  return null;
}
/** Optimizer: lowest price / gain in current output, waiting for it if needed. */
function payback(cfg, s, bot, hands) {
  const f = E.families(cfg, s);
  const value = (x) => E.attended(cfg, x, bot.lamps, E.base(cfg, x), f) + hands * E.handValue(cfg, x);
  const now = value(s); let best = null;
  const see = (act, p, next) => { const g = value(next) - now;
    if (g <= 0) return; if (!best || p / g < best.pb) best = { act, p, pb: p / g }; };
  s.owned.forEach((_, i) => {
    if (!E.onSale(cfg, s, i)) return;
    for (const k of E.bulkOpen(cfg, s) ? [1, cfg.bulk.size] : [1]) {
      const owned = s.owned.slice(); owned[i] += k; see({ i, k }, E.price(cfg, s, i, k), { ...s, owned });
    }
  });
  for (const u of E.openUpgrades(cfg, s)) see({ upgrade: u.id }, u.price, { ...s, upgrades: { ...s.upgrades, [u.id]: true } });
  return best && best.p <= s.calls ? best.act : null;
}

/** Texts: scripted beats, instalments and spacing (GDD sections 1.5 and 5.6), act 1 only. */
function reader(cfg, log) {
  const who = {}; const queue = []; let last = 0; let arrived = 0;
  return {
    who, beat: (id) => queue.push(id), arrive: () => { arrived = 0; },
    news: (id) => (who[id]?.waiting || (who[id]?.heard ?? 0) < 3),
    pass(s, t) { for (const l of s.lines) { const w = who[l.id] ??= { heard: 0, clock: 0, waiting: false };
      if (!w.waiting && w.heard < 3) { w.clock += t; if (w.clock >= cfg.instalments[w.heard] - 1e-6) { w.waiting = true; w.clock = 0; } } } },
    listen(s, t, online) {
      if (!(online < cfg.text.scripted || arrived < log.sessions.length - 1 && arrived < cfg.text.onArrival || online - last >= cfg.text.spacing)) return;
      let id = queue.shift();
      if (!id) { const l = s.lines.find((x) => who[x.id]?.waiting); if (!l) return; const w = who[l.id]; w.waiting = false; w.heard += 1; id = `${l.id}:${w.heard}`; }
      log.texts.push({ id, t, online, session: log.sessions.length - 1 }); last = online; arrived += 1;
    },
  };
}

function lineRules(cfg, s, name, story, first, arriving) {
  const free = () => cfg.callers.slice(0, s.known).filter((c) => !s.lines.some((l) => l.id === c.id));
  const half = (c) => cfg.temper[c.temper].half;
  if (name === 'optimizer') {
    // Loss: bonus given up while the line grows back. Gain: the entry, over the time left in the post (3 days in act 1 and 2).
    const worth = { traffic: 1, hands: 0.15, nights: 0.7, trust: 0.15, ledger: 0.3 };
    for (const l of [...s.lines]) if (E.ready(cfg, l)) { const c = E.caller(cfg, l.id); const T = cfg.temper[c.temper];
      const loss = worth[c.family] * E.lineBonus(cfg, l.id, l.age) * 2 * T.half; const gain = cfg.book.perEntry * T.names / E.entryPrice(cfg, s) * 48 * H;
      if (gain > loss) E.closeLine(cfg, s, l.id); }
  } else {
    let closed = 0;
    for (const l of [...s.lines]) if (E.ready(cfg, l) && (name === 'active' ? !story.news(l.id) : arriving && !closed)) { E.closeLine(cfg, s, l.id); closed += 1; }
  }
  while (E.buyEntry(cfg, s));
  while (s.lines.length < s.cords && free().length) {
    const heard = (c) => story.who[c.id]?.heard ?? 0; const list = free();
    const order = name === 'idle' && !first ? (a, b) => (story.news(b.id) - story.news(a.id)) || half(b) - half(a) : (a, b) => heard(a) - heard(b);
    E.openLine(cfg, s, (name === 'optimizer' && !first ? list.sort((a, b) => b.ceiling - a.ceiling) : list.sort(order))[0].id);
  }
}

/** Plays from t = 0 until the first Shift Change, or `maxDays`. */
export function firstShift(cfg, name, { maxDays = 2, series = 0 } = {}) {
  const bot = BOTS[name]; const s = E.newGame(cfg);
  const log = { name, state: s, events: [], purchases: [], sessions: [], texts: [], series: [], ratio: [], end: null };
  const story = reader(cfg, log); let t = 0; let online = 0; const seen = new Set();
  const event = (id, choice) => { if (!seen.has(id)) { seen.add(id); log.events.push({ id, t, online, choice }); if (['question', 'report', 'lamps', 'quotaBar'].includes(id)) story.beat(id); } };
  story.beat('opening');
  const watch = () => {
    for (const k of Object.keys(s.seen)) event(k, ['caller3', 'caller4', 'bulk', 'quota'].includes(k));
    s.owned.forEach((n, i) => { if (n) event(cfg.equipment[i].id, true); });
    if (s.lines.some((l) => E.ready(cfg, l))) event('prize');
  };
  outer: for (let d = 0; d < maxDays; d += 1) for (const [a, z] of bot.sessions(d)) {
    const from = d * 24 * H + a; const to = d * 24 * H + z;
    const before = E.unattended(cfg, s);
    if (from > t) { E.offline(cfg, s, from - t); story.pass(s, from - t); t = from; }
    const ses = { from, to, online0: online, out0: before, buys: 0, first: null }; log.sessions.push(ses); story.arrive();
    let b = E.base(cfg, s); const n = Math.round((to - from) / cfg.tick); const every = Math.round(bot.shop / cfg.tick); const sec = Math.ceil(1 / cfg.tick);
    let made = 0; let quiet = 0;
    for (let k = 0; k < n; k += 1) {
      const opening = online < 10 * M; const hands = opening ? bot.hand[0] : online < 30 * M ? bot.hand[1] : 0;
      if (k % every === 0) {
        lineRules(cfg, s, name, story, d === 0 && a === 0 && opening, k === 0); b = E.base(cfg, s);
        const income = E.attended(cfg, s, bot.lamps, b) + hands * E.handValue(cfg, s);
        const act = name === 'optimizer' ? payback(cfg, s, bot, hands) : instinct(cfg, s, bot, income, opening);
        if (act && (act.upgrade ? E.buyUpgrade(cfg, s, act.upgrade) : E.buy(cfg, s, act.i, act.k))) {
          log.purchases.push({ t, online, session: log.sessions.length - 1, what: act.upgrade ?? cfg.equipment[act.i].id, k: act.k ?? 1 });
          ses.buys += 1; ses.first ??= t - from; b = E.base(cfg, s);
        }
      }
      made += E.step(cfg, s, hands, b);
      if (s.lamps >= 1 && (name !== 'idle' || opening)) { made += E.answer(cfg, s, bot.lamps, b); s.lamps = 0; } // the bot answers a share of each lamp
      quiet += E.unattended(cfg, s, b) * cfg.tick;
      t = from + (k + 1) * cfg.tick; online += cfg.tick; story.pass(s, cfg.tick);
      if (k % sec === 0 || s.seen.quota) { watch(); story.listen(s, t, online); }
      if ((k + 1) % (M / cfg.tick) === 0) { if (online > 15 * M + 1 && name !== 'idle') log.ratio.push({ online, value: made / quiet }); made = 0; quiet = 0; }
      if (!log.handShare && online >= H) log.handShare = cfg.hand.hold * E.handValue(cfg, s) / E.unattended(cfg, s, b);
      if (series && (k + 1) % Math.round(series / cfg.tick) === 0) log.series.push({ t, online, calls: s.calls, life: s.life, waiting: E.waiting(cfg, s), output: E.unattended(cfg, s, b), bonus: E.families(cfg, s), owned: s.owned.slice() });
      if (s.seen.quota && to - t >= bot.left) { ses.out1 = E.unattended(cfg, s); log.shift = { t, online }; event('shiftChange', true); story.beat('turn1'); break outer; }
    }
    t = to; ses.out1 = E.unattended(cfg, s);
  }
  log.end = { t, online }; return log;
}
