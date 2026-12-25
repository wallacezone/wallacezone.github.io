// Night Exchange: the three player profiles (GDD section 2), playing the whole game or its first shift.
import * as E from './economy.mjs';

const M = 60; const H = 3600; const DAY = 24 * H;
const evening = [[0, 105 * M], [11 * H, 11 * H + 30 * M], [16.5 * H, 16.5 * H + 45 * M]];
// `worth`: smallest permanent multiplier that makes a Shift Change worth it. `left`: session time a reset needs.
// `plan`: one id, or {first, then} for the first shift of each post and the others. `stay`: moves when Seniority is this many times
// what the Transfer needs. `buys`: 'payback', 'dearest' or 'cheapest'.
export const BOTS = {
  active: { worth: 4, stay: 1, buys: 'dearest', shop: 4, hand: [4, 2], lamps: 0.8, saves: 20, sessions: () => evening, left: 20 * M,
    plan: 'staff', posts: ['listening', 'directory', 'machine'], lines: 'story' },
  optimizer: { worth: 4, stay: 1, buys: 'payback', shop: 2, hand: [6, 3], lamps: 0.95, sessions: () => evening, left: 20 * M,
    plan: 'staff', posts: ['machine', 'machine', 'machine'], lines: 'mixed' },
  idle: { worth: 1.5, stay: 1, buys: 'dearest', shop: 4, hand: [4, 0], lamps: 0.8, saves: 0, left: 0,
    sessions: (d) => [0, 8, 16].map((h) => [h * H, h * H + (d === 0 && h === 0 ? 10 : 2) * M]),
    plan: 'staff', posts: ['listening', 'listening', 'listening'], lines: 'checks' },
};

/** Upgrades the player buys: those of automatic items buy themselves. */
const byHand = (cfg, s, auto) => E.openUpgrades(cfg, s).filter((u) => u.kind !== 'item' || u.i >= auto);
/** Active and Idle: an affordable upgrade first, then the dearest equipment. Active may save briefly. */
function instinct(cfg, s, bot, income, opening) {
  const auto = s.toRelease ? 0 : E.automated(cfg, s); const open = byHand(cfg, s, auto);
  const can = open.filter((u) => u.price <= s.calls).sort((a, b) => b.price - a.price)[0];
  if (can) return { upgrade: can.id };
  const saves = opening ? BOTS.active.saves : bot.saves;
  if (saves) {
    const goals = open.map((u) => u.price);
    s.owned.forEach((n, i) => { if (!n && i >= auto && E.onSale(cfg, s, i)) goals.push(E.price(cfg, s, i)); });
    if (goals.some((c) => c > s.calls && (c - s.calls) / income < saves)) return null;
  }
  const order = s.owned.map((_, i) => i).slice(auto); if (bot.buys !== 'cheapest') order.reverse();
  for (const i of order) {
    const max = E.onSale(cfg, s, i) ? E.affordable(cfg, s, i) : 0; if (!max) continue;
    if (!E.bulkOpen(cfg, s)) return { i, k: 1 };
    return { i, k: !bot.saves ? max : max >= cfg.bulk.size ? cfg.bulk.size : 1 };
  }
  return null;
}
/** Optimizer: lowest payback, that is time to save for it + price / gain in current output, among what it can pay for within `patience` seconds. */
function payback(cfg, s, bot, hands, patience) {
  const f = E.families(cfg, s); const by = hands * E.handValue(cfg, s);
  const lamp = E.attended(cfg, s, bot.lamps, 1, f); const now = lamp * E.base(cfg, s) + by; let best = null;
  const see = (act, p, value) => { const g = value - now; const pb = Math.max(0, p - s.calls) / now + p / g; if (g > 0 && p - s.calls <= now * patience && (!best || pb < best.pb)) best = { act, p, pb }; };
  const auto = E.automated(cfg, s);
  s.owned.forEach((_, i) => {
    if (i < auto || !E.onSale(cfg, s, i)) return;
    for (const k of E.bulkOpen(cfg, s) ? [1, cfg.bulk.size] : [1]) {
      s.owned[i] += k; const v = lamp * E.base(cfg, s) + by; s.owned[i] -= k; see({ i, k }, E.price(cfg, s, i, k), v);
    }
  });
  for (const u of byHand(cfg, s, auto)) {
    s.upgrades[u.id] = true; const v = lamp * E.base(cfg, s) + hands * E.handValue(cfg, s); delete s.upgrades[u.id]; see({ upgrade: u.id }, u.price, v);
  }
  return best;
}

/** Texts: scripted beats, instalments, Register notes and their spacing (GDD sections 1.5 and 5.6). */
function reader(cfg, log) {
  const who = {}; const queue = []; const notes = cfg.text.notes.slice(); const all = notes[0] + notes[1]; let last = 0; let arrived = 0;
  const open = (s, id) => { const n = (who[id]?.heard ?? 0) + 1; const c = E.caller(cfg, id); return n <= 3 || (n <= 5 && E.position(cfg, s) >= c.late[n - 4]); };
  return {
    who, beat: (id) => queue.push(id), arrive: () => { arrived = 0; },
    news: (s, id) => !!who[id]?.waiting || open(s, id),
    pass(s, t) { for (const l of s.lines) { const w = who[l.id] ??= { heard: 0, clock: 0, waiting: false }; if (s.shifts) log.cordTime[l.id] = (log.cordTime[l.id] ?? 0) + t;
      if (!w.waiting && open(s, l.id)) { w.clock += t; if (w.clock >= cfg.instalments[w.heard] - 1e-6) { w.waiting = true; w.clock = 0; } } } },
    listen(s, t, online) {
      const back = log.sessions.length > 1; const calm = online - last;
      let id;
      if (online < cfg.text.scripted || (back && arrived < cfg.text.onArrival) || calm >= cfg.text.spacing) {
        id = queue.shift();
        if (!id) { const l = s.lines.find((x) => who[x.id]?.waiting); if (l) { const w = who[l.id]; w.waiting = false; w.heard += 1; id = `${l.id}:${w.heard}`; } }
      }
      if (!id && s.shifts && (calm >= cfg.text.drip || (back && !arrived))) { const a = notes[0] ? 0 : 1; if (notes[a] && (a === 0 || s.transfers)) { notes[a] -= 1; id = `note:${all - notes[0] - notes[1]}`; } }
      if (id) { log.texts.push({ id, t, online, session: log.sessions.length - 1 }); last = online; arrived += 1; }
    },
  };
}

/** Rough worth of each family, as a share of output, for the Optimizer's choices. */
const WORTH = { traffic: 1, nights: 0.85, hands: 0.15, ledger: 3, trust: 0.25 };
function lineRules(cfg, s, bot, story, first, arriving, left, prizes) {
  const style = first ? 'story' : bot.lines; let closed = 0; const T = (id) => cfg.temper[E.caller(cfg, id).temper];
  const free = () => cfg.callers.slice(0, s.known).filter((c) => !s.lines.some((l) => l.id === c.id));
  const entry = () => cfg.book.perEntry / (1 + cfg.book.perEntry * s.entries) / E.entryPrice(cfg, s);
  const top = E.rule(cfg, s, 'ceiling'); prizes.look(s);
  if (s.transfers && style !== 'hold') for (const l of [...s.lines]) if (s.lines.includes(l) && (style !== 'mixed' || entry() * left > 6 * H * 0.5)) closed += E.closePair(cfg, s, l.id) ? 1 : 0;
  for (const l of [...s.lines]) {
    if (!E.ready(cfg, s, l)) continue; const c = E.caller(cfg, l.id); let go = style === 'close';
    if (style === 'story') go = !story.news(s, l.id) && free().some((x) => story.news(s, x.id));
    if (style === 'checks') go = arriving && !closed && l === s.lines.filter((x) => E.ready(cfg, s, x)).sort((a, b) => b.age / T(b.id).half - a.age / T(a.id).half)[0];
    if (style === 'mixed') go = E.prize(cfg, s, l.id) * entry() * left > WORTH[c.family] * E.lineBonus(cfg, l.id, l.age, top) * 2 * T(l.id).half;
    if (go) { E.closeLine(cfg, s, l.id); closed += 1; }
  }
  if (style === 'hold' && s.lines.length === s.cords) { // never closes for the prize, only to give the cord to a much better caller
    const value = (id) => WORTH[E.caller(cfg, id).family] * E.caller(cfg, id).ceiling;
    const worst = [...s.lines].sort((x, y) => value(x.id) - value(y.id))[0]; const better = free().sort((x, y) => value(y.id) - value(x.id))[0];
    if (worst && better && value(better.id) > 1.5 * value(worst.id)) { E.closeLine(cfg, s, worst.id); E.openLine(cfg, s, better.id); closed += 1; }
  }
  prizes.look(s); while (E.buyEntry(cfg, s));
  while (s.lines.length < s.cords && free().length) {
    const heard = (c) => story.who[c.id]?.heard ?? 0; const news = (c) => (story.news(s, c.id) ? 1 : 0); const list = free();
    const score = (c) => WORTH[c.family] * c.ceiling * top * 0.6 + E.prize(cfg, s, c.id) * entry() * left / E.readyTime(cfg, c.id) * 0.5;
    const order = style === 'checks' ? (a, b) => news(b) - news(a) || T(b.id).half - T(a.id).half
      : style === 'story' ? (a, b) => news(b) - news(a) || heard(a) - heard(b) : (a, b) => score(b) - score(a);
    E.openLine(cfg, s, list.sort(order)[0].id);
  }
  return closed;
}

/** What happens to each prize from the moment the player first sees it ready. */
function ledger(cfg, log, now) {
  const seen = {}; const settle = (id, closed) => { log.prizes.push({ id, t: seen[id].t, act: seen[id].act, held: now() - seen[id].t, closed }); delete seen[id]; };
  return {
    look(s) {
      for (const id of Object.keys(seen)) if (!s.lines.some((l) => l.id === id)) settle(id, true);
      for (const l of s.lines) if (!seen[l.id] && E.ready(cfg, s, l)) seen[l.id] = { t: now(), act: E.act(s) };
    },
    end() { for (const id of Object.keys(seen)) settle(id, false); },
  };
}

const planFor = (bot, first) => (typeof bot.plan === 'string' ? bot.plan : first ? bot.plan.first : bot.plan.then);
const ratioShift = (cfg, s) => (1 + cfg.seniority.perPoint * (s.seniority + E.seniorityGain(cfg, s))) / (1 + cfg.seniority.perPoint * s.seniority);
const ratioTransfer = (cfg, s) => (1 + cfg.clearance.perPoint * (s.clearance + E.clearanceGain(cfg, s))) / (1 + cfg.clearance.perPoint * s.clearance);

/**
 * Plays from t = 0. `until`: 'shift' stops at the first Shift Change, 'end' at Direct Dialling.
 * `coarse` is the step in seconds after the first shift. `change` overrides rules of the bot. `leave` is called before each absence.
 */
export function play(cfg, name, { until = 'end', maxDays = 40, series = 0, coarse = 1, change = {}, leave } = {}) {
  const bot = { ...BOTS[name], ...change }; let c = cfg; const s = E.newGame(cfg);
  const log = { name, state: s, events: [], purchases: [], sessions: [], texts: [], series: [], ratio: [], resets: [], signable: [], prizes: [], cordTime: {}, closed: 0, end: null };
  const story = reader(cfg, log); let t = 0; let online = 0; const prizes = ledger(cfg, log, () => t); const seen = new Set();
  const event = (id, choice) => { if (!seen.has(id)) { seen.add(id); log.events.push({ id, t, online, choice }); if (['question', 'report', 'lamps', 'quotaBar'].includes(id)) story.beat(id); } };
  story.beat('opening');
  const watch = () => {
    for (const k of Object.keys(s.seen)) if (s.seen[k]) event(k, ['caller3', 'caller4', 'bulk', 'quota'].includes(k));
    s.owned.forEach((n, i) => { if (n) event(cfg.equipment[i].id, true); });
    for (let k = 4; k < s.known; k += 1) event(cfg.callers[k].id, true);
    if (!seen.has('prize') && s.lines.some((l) => E.ready(c, s, l))) event('prize');
  };
  // Runs: one entry per shift, with its peak and the time it took to reach every new height.
  let run = { t0: 0, on0: 0, climb: [] }; let post = { t0: 0, on0: 0, peak: 0 }; let back = [];
  const climbing = (o) => {
    const top = run.climb.at(-1); if (!top || o > top.o * 1.001) run.climb.push({ o, t: t - run.t0, on: online - run.on0 });
    if (o > post.peak) { post.peak = o; post.t = t - post.t0; post.on = online - post.on0; }
    for (const b of back) if (!b.done && o >= b.peak) { b.done = true; b.t = t - b.t0; b.on = online - b.on0; b.session = b.ses === log.sessions.length; }
  };
  const reset = (kind, gain, g) => {
    const top = run.climb.at(-1);
    const b = kind === 'shift' ? { kind, peak: top.o, was: top } : { kind, peak: post.peak, was: { t: post.t, on: post.on } };
    Object.assign(b, { t0: t, on0: online, ses: log.sessions.length, gain, g, day: t / DAY, length: t - run.t0, lengthOn: online - run.on0, seniority: s.seniority, clearance: s.clearance, calls: run.calls });
    log.signable.push([run.open, online]); log.resets.push(b); back = [b, ...back.filter((x) => x.kind === 'transfer' && !x.done && kind === 'shift')]; run = { t0: t, on0: online, climb: [] };
    if (kind === 'transfer') post = { t0: t, on0: online, peak: 0 };
  };
  const sample = (b) => log.series.push({ t, online, calls: s.calls, life: s.life, waiting: E.waiting(c, s), output: E.unattended(c, s, b), bonus: E.families(c, s), owned: s.owned.slice(), seniority: s.seniority, clearance: s.clearance, names: s.names, entries: s.entries });
  let bestRate = 0; let goal = null;
  outer: for (let d = 0; d < maxDays; d += 1) for (const [a, z] of bot.sessions(d)) {
    const from = d * DAY + a; let to = d * DAY + z;
    if (from > t) { leave?.(c, s, from - t); E.offline(c, s, from - t); story.pass(s, from - t); t = from; }
    const ses = { from, to, online0: online, out0: E.unattended(c, s), buys: 0, first: null, act: E.act(s) }; log.sessions.push(ses); story.arrive();
    let b = E.base(c, s); let k = 0; goal = null; if (series) sample(b);
    while (t < to - 1e-6) {
      const opening = online < 10 * M; const fresh = s.shifts && online - run.on0 < 2 * M;
      const hands = opening || fresh ? bot.hand[0] : online < 30 * M ? bot.hand[1] : 0;
      const every = Math.max(1, Math.round(bot.shop / c.tick)); const sec = Math.ceil(1 / c.tick); const minute = Math.round(M / c.tick);
      if (k % every === 0 && !s.toRelease) {
        const remaining = Math.max(4 * H, (bot.postDays ?? [2.6, 2.1, 1.8, 1.5])[s.transfers] * DAY - (t - post.t0));
        if (k % (every * 5) === 0 || !s.shifts) if (lineRules(c, s, bot, story, d === 0 && a === 0 && opening, k === 0, remaining, prizes)) { log.closed += 1; goal = null; }
        if (!goal) E.autoBuy(c, s); // a player who saves for something makes the automation wait
        b = E.base(c, s); let act;
        if (bot.buys === 'payback') {
          if (!goal || hands) goal = payback(c, s, bot, hands, opening ? 25 : 5 * M);
          act = goal && goal.p <= s.calls ? goal.act : null; if (act) goal = null;
        } else act = instinct(c, s, bot, E.attended(c, s, bot.lamps, b) + hands * E.handValue(c, s), opening);
        if (act && (act.upgrade ? E.buyUpgrade(c, s, act.upgrade) : E.buy(c, s, act.i, act.k))) {
          log.purchases.push({ t, online, session: log.sessions.length - 1, what: act.upgrade ?? cfg.equipment[act.i].id, k: act.k ?? 1 });
          ses.buys += 1; ses.first ??= t - from; b = E.base(c, s); goal = null;
        }
      }
      E.step(c, s, hands, b);
      if (s.lamps >= 1 && (name !== 'idle' || opening)) { E.answer(c, s, bot.lamps, b); s.lamps = 0; } // the bot answers a share of each lamp
      k += 1; t += c.tick; online += c.tick; if (!s.toRelease) story.pass(s, c.tick);
      if (k % sec === 0 || s.seen.quota) { watch(); story.listen(s, t, online); climbing(E.unattended(c, s, b)); }
      if (k % minute === 0) { if (online > 15 * M + 1 && name !== 'idle' && !fresh) log.ratio.push({ online, value: (E.attended(c, s, bot.lamps, b) + hands * E.handValue(c, s)) / E.unattended(c, s, b) }); }
      if (!log.handShare && online >= H) log.handShare = cfg.hand.hold * E.handValue(c, s) / E.unattended(c, s, b);
      if (series && k % Math.round(series / c.tick) === 0) sample(b);
      if (s.toRelease) {
        log.release.peak = Math.max(log.release.peak, (s.released - (log.release.last ?? 0)) / c.tick); log.release.last = s.released;
        const act = instinct(c, s, { saves: 0 }, 1, false); if (act) { if (act.upgrade) E.buyUpgrade(c, s, act.upgrade); else E.buy(c, s, act.i, act.k); b = E.base(c, s); }
        to = Math.max(to, t + 1); if (E.directDialling(c, s)) { log.release.seconds = online - log.release.on0; log.release.after = s.life; log.release.waiting = E.waiting(c, s); event('end', true); ses.to = t; ses.out1 = E.unattended(c, s); ses.act1 = 3; break outer; }
        continue;
      }
      // Prestige
      if (s.seen.quota) run.open ??= online;
      if (!s.seen.quota || to - t < bot.left || (s.shifts && k % sec)) continue;
      run.calls = s.run;
      if (E.releaseOpen(c, s)) { log.release = { t, on0: online, before: s.life, output: E.attended(c, s, bot.lamps, b), waiting0: E.waiting(c, s), peak: 0 }; log.signable.push([run.open, online]); prizes.look(s); prizes.end(); E.refuse(c, s); b = E.base(c, s); continue; }
      const first = s.shifts === 0;
      if (E.transferOpen(c, s) && s.seniority + E.seniorityGain(c, s) >= bot.stay * c.required[s.transfers] && (s.transfers === 0 || ratioTransfer(c, s) >= 1.5)) {
        const g = ratioTransfer(c, s); const entries = s.entries; prizes.look(s); prizes.end(); reset('transfer', E.clearanceGain(c, s), g); Object.assign(log.resets.at(-1), { entries, post: s.post ?? 'desk' }); log.resets.at(-1).seniority += E.seniorityGain(c, s);
        E.transfer(c, s, bot.posts[s.transfers], planFor(bot, true)); event(`transfer${s.transfers}`, true); if (s.transfers === 1) story.beat('turn2');
      } else {
        const g = ratioShift(c, s); const rate = Math.log(g) / (t - run.t0); let go = first;
        if (bot.buys === 'payback') { go ||= g >= bot.worth && rate < 0.995 * bestRate; bestRate = Math.max(bestRate, rate); } else go ||= g >= bot.worth;
        if (!go) continue;
        if (first) log.before = structuredClone(s);
        reset('shift', E.seniorityGain(c, s), g); E.shiftChange(c, s, planFor(bot, false));
        if (first) { ses.out1 = b; log.shift = { t, online }; event('shiftChange', true); story.beat('turn1'); if (until === 'shift') { log.end = { t, online }; return log; } c = { ...cfg, tick: coarse }; k = 0; }
      }
      bestRate = 0; goal = null; b = E.base(c, s);
    }
    t = Math.max(t, to); ses.to = t; ses.out1 = E.unattended(c, s); ses.act1 = E.act(s); if (series) sample();
  }
  if (series) sample();
  log.end = { t, online }; return log;
}
export const firstShift = (cfg, name, options = {}) => play(cfg, name, { maxDays: 2, ...options, until: 'shift' });
