// Night Exchange economy: pure functions. No clock, no random numbers, no files, no page access.
// Times are in seconds. A state is a plain object that can be saved as JSON.

export const newGame = (cfg) => ({
  calls: 0, run: 0, life: 0, released: 0, toRelease: 0, releaseClock: 0, ended: false,
  shifts: 0, transfers: 0, postShifts: 0, seniority: 0, clearance: 0, held: 0, plan: null, post: null,
  owned: cfg.equipment.map(() => 0), order: cfg.equipment.map(() => 0), upgrades: {}, orderUpgrades: {}, names: 0, entries: 0,
  cords: 0, known: 0, lines: [], // {id, age, open}: age drives the bonus, open is real time on the cord
  lamps: 0, lampClock: 0, shiftClock: 0, seen: {},
});

// Prices -------------------------------------------------------------------------------------------
/** Price of `k` more units of item `i`: geometric sum in closed form. */
export function price(cfg, s, i, k = 1) {
  const r = cfg.growth;
  return cfg.equipment[i].price * r ** s.owned[i] * (r ** k - 1) / (r - 1);
}
/** Most units of item `i` that `calls` can buy. */
export function affordable(cfg, s, i, calls = s.calls) {
  const r = cfg.growth; const first = cfg.equipment[i].price * r ** s.owned[i];
  let k = Math.max(0, Math.floor(Math.log(calls * (r - 1) / first + 1) / Math.log(r)));
  while (k > 0 && price(cfg, s, i, k) > calls) k -= 1; // rounding
  while (price(cfg, s, i, k + 1) <= calls) k += 1;
  return k;
}
export const pieces = (s) => s.owned.reduce((a, b) => a + b, 0);
/** Calls to connect in a shift before the Register can be signed. It depends on the post. */
export const quota = (cfg, s) => cfg.quota[s.transfers];
export const act = (s) => (s.transfers ? 3 : s.shifts ? 2 : 1);
export function onSale(cfg, s, i) {
  if (i === 0 || s.owned[i] > 0) return true;
  const o = cfg.opens[cfg.equipment[i].id]; // later items also need shifts and transfers, or the Release
  if (o && !s.toRelease && (s.shifts < o[0] || s.transfers < o[1])) return false;
  return s.owned[i - 1] >= cfg.equipment[i].needs;
}
export const bulkOpen = (cfg, s) => !!s.seen.bulk;

export function allUpgrades(cfg) {
  const { at, units, mult } = cfg.itemUpgrades; const list = [];
  cfg.equipment.forEach((e, i) => at.forEach((n, k) => list.push({
    id: `${e.id}${k + 1}`, kind: 'item', i, mult, price: units * e.price * cfg.growth ** n, open: (s) => s.owned[i] >= n })));
  for (const u of cfg.handUpgrades) {
    const i = cfg.equipment.findIndex((e) => e.id === u.needs[0]);
    list.push({ ...u, kind: 'hand', open: (s) => s.owned[i] >= u.needs[1] });
  }
  for (const u of cfg.wiring) list.push({ ...u, kind: 'wiring', open: (s) => pieces(s) >= u.pieces });
  return list;
}
const ids = new WeakMap();
function upgradeIds(cfg) {
  if (!ids.has(cfg)) ids.set(cfg, cfg.equipment.map((e) => cfg.itemUpgrades.at.map((_, k) => `${e.id}${k + 1}`)));
  return ids.get(cfg);
}
const cache = new WeakMap();
export const upgrades = (cfg) => { if (!cache.has(cfg)) cache.set(cfg, allUpgrades(cfg)); return cache.get(cfg); };
export const openUpgrades = (cfg, s) => upgrades(cfg).filter((u) => !s.upgrades[u.id] && u.open(s));

export const entryPrice = (cfg, s) => Math.ceil(cfg.book.price * cfg.book.growth ** s.entries);

// Open Lines ---------------------------------------------------------------------------------------
const people = new WeakMap(); // callers by id, with their `half`: read thousands of times for each game hour
function person(cfg, id) {
  let m = people.get(cfg.callers);
  if (!m || m.temper !== cfg.temper) { m = { temper: cfg.temper, by: new Map(cfg.callers.map((c) => [c.id, { c, half: cfg.temper[c.temper].half, trust: c.family === 'trust' }])) }; people.set(cfg.callers, m); }
  return m.by.get(id);
}
export const caller = (cfg, id) => person(cfg, id)?.c;
/** Rule of the current plan and post: 1 when neither changes `key`. */
export function rule(cfg, s, key) {
  let v = 1;
  for (const p of cfg.plans) if (p.id === s.plan && p[key]) v *= p[key];
  for (const p of cfg.posts) if (p.id === s.post && p[key]) v *= p[key];
  return v;
}
/** Bonus of a caller at a given age: half of the ceiling after `half`, then slower and slower. */
export const lineBonus = (cfg, id, age, ceiling = 1) => { const p = person(cfg, id); return ceiling * p.c.ceiling * age / (age + p.half); };
export const readyTime = (cfg, id) => cfg.temper[caller(cfg, id).temper].ready;
export const ready = (cfg, s, line) => line.open >= readyTime(cfg, line.id);

/** Age of a line after `t` more seconds. Trust lines age at the plan's speed; they speed up all the others. */
export function ageAfter(cfg, s, line, t, g = rule(cfg, s, 'growth'), top = rule(cfg, s, 'ceiling')) {
  if (person(cfg, line.id).trust) return line.age + g * t;
  let extra = 0;
  for (const o of s.lines) {
    const p = person(cfg, o.id); if (!p.trust) continue; const h = p.half;
    extra += top * p.c.ceiling * (t - (h / g) * Math.log((o.age + g * t + h) / (o.age + h)));
  }
  return line.age + g * (t + extra);
}
/** Sum of the open lines' bonuses for each family, `t` seconds from now. */
export function families(cfg, s, t = 0) {
  const f = { traffic: 0, nights: 0, hands: 0, ledger: 0, trust: 0 }; const top = rule(cfg, s, 'ceiling'); const g = t ? rule(cfg, s, 'growth') : 1;
  for (const l of s.lines) { const p = person(cfg, l.id); const age = t ? ageAfter(cfg, s, l, t, g, top) : l.age; f[p.c.family] += top * p.c.ceiling * age / (age + p.half); }
  f.nights = Math.min(f.nights, cfg.familyCap.nights); f.hands = Math.min(f.hands, cfg.familyCap.hands);
  return f;
}

// Output -------------------------------------------------------------------------------------------
export function itemOutput(cfg, s, i) {
  const n = s.owned[i]; if (!n) return 0;
  const { at, mult } = cfg.milestones; let m = 1;
  for (const a of at) if (n >= a) m *= mult;
  for (const id of upgradeIds(cfg)[i]) if (s.upgrades[id]) m *= cfg.itemUpgrades.mult;
  return n * cfg.equipment[i].output * m;
}
export const wiringShare = (cfg, s) => cfg.wiring.reduce((a, u) => a + (s.upgrades[u.id] ? u.perPiece : 0), 0);
/** Multiplier left by the two layers of prestige. */
export const permanent = (cfg, s) => (1 + cfg.seniority.perPoint * s.seniority) * (1 + cfg.clearance.perPoint * s.clearance);
/** Output of the equipment, without the open lines. It changes only when something is bought. */
export function base(cfg, s) {
  let sum = 0; for (let i = 0; i < s.owned.length; i += 1) sum += itemOutput(cfg, s, i);
  return sum * (1 + wiringShare(cfg, s) * pieces(s)) * (1 + cfg.book.perEntry * s.entries) * permanent(cfg, s) * rule(cfg, s, 'output');
}
export const unattended = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => b * (1 + f.traffic);
export const away = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => cfg.offline.efficiency * b * (1 + f.traffic) * (1 + f.nights);
export function handValue(cfg, s) {
  let v = cfg.hand.value * permanent(cfg, s); for (const u of cfg.handUpgrades) if (s.upgrades[u.id]) v *= u.mult; return v;
}
export const lampEvery = (cfg, s) => cfg.lamps.every[act(s) - 1];
export const lampValue = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => cfg.lamps.share * (1 + f.hands) * lampEvery(cfg, s) * unattended(cfg, s, b, f);
/** Average output per second of a player who answers `share` of the lamps. */
export const attended = (cfg, s, share, b = base(cfg, s), f = families(cfg, s)) => unattended(cfg, s, b, f) * (s.seen.lamps ? 1 + share * cfg.lamps.share * (1 + f.hands) : 1);

// The Waiting counter is derived, so it cannot drift from the calls connected.
export const waiting = (cfg, s) => (s.toRelease ? s.toRelease - s.released : cfg.waitingRatio * s.life);

// Actions ------------------------------------------------------------------------------------------
function connect(s, n) { s.calls += n; s.run += n; s.life += n; }
export function buy(cfg, s, i, k = 1) {
  if (k < 1 || !onSale(cfg, s, i)) return false;
  const p = price(cfg, s, i, k); if (p > s.calls) return false;
  s.calls -= p; s.owned[i] += k; return true;
}
export function buyUpgrade(cfg, s, id) {
  const u = openUpgrades(cfg, s).find((x) => x.id === id); if (!u || u.price > s.calls) return false;
  s.calls -= u.price; s.upgrades[id] = true; return true;
}
export function openLine(cfg, s, id) {
  if (s.lines.length >= s.cords || s.lines.some((l) => l.id === id) || cfg.callers.findIndex((c) => c.id === id) >= s.known) return false;
  s.lines.push({ id, age: 0, open: 0 }); return true;
}
/** Names paid by the prize of a caller, with the rule of the post. */
export const prize = (cfg, s, id) => Math.ceil(cfg.temper[caller(cfg, id).temper].names * rule(cfg, s, 'names'));
/** Frees the cord. Pays the fixed prize only when it is ready. */
export function closeLine(cfg, s, id) {
  const k = s.lines.findIndex((l) => l.id === id); if (k < 0) return 0;
  const paid = ready(cfg, s, s.lines[k]) ? prize(cfg, s, id) : 0;
  s.lines.splice(k, 1); s.names += paid; return paid;
}
/** Ten seconds: closes a ready pair together for a larger prize. */
export function closePair(cfg, s, id) {
  const { seeks } = caller(cfg, id); const pair = s.lines.filter((l) => l.id === id || l.id === seeks);
  if (!s.transfers || pair.length < 2 || !pair.every((l) => ready(cfg, s, l))) return 0;
  const paid = Math.ceil(cfg.pairPrize * pair.reduce((a, l) => a + prize(cfg, s, l.id), 0));
  s.lines = s.lines.filter((l) => !pair.includes(l)); s.names += paid; return paid;
}
export function buyEntry(cfg, s) {
  const p = entryPrice(cfg, s); if (s.names < p) return false;
  s.names -= p; s.entries += 1; return true;
}
/** Answers up to `n` lamps. `n` may be fractional so that bots can answer a share of them. */
export function answer(cfg, s, n = s.lamps, b = base(cfg, s)) {
  const k = Math.min(n, s.lamps); const v = k * lampValue(cfg, s, b); s.lamps -= k; connect(s, v); return v;
}

export function unlock(cfg, s) {
  const u = cfg.unlocks; const { seen } = s;
  for (const k in u) if (!seen[k] && s.life >= u[k]) seen[k] = true;
  if (!seen.bulk && pieces(s) >= cfg.bulk.pieces) seen.bulk = true;
  seen.quota = s.run >= quota(cfg, s) && s.shiftClock >= (s.shifts ? cfg.laterShift : cfg.minShift); // the Register can be signed
  if (s.toRelease) return;
  s.cords = s.shifts ? cfg.cords.transfers[s.transfers] : seen.cord2 ? 2 : seen.cord1 ? 1 : 0;
  s.known = Math.max(s.known, seen.caller4 ? 4 : seen.caller3 ? 3 : seen.cord2 ? 2 : seen.cord1 ? 1 : 0);
  if (s.shifts) { const p = position(cfg, s); while (s.known < cfg.callers.length && p >= cfg.callers[s.known].ring) s.known += 1; }
}

// Prestige -----------------------------------------------------------------------------------------
/** Seniority that signing now would pay. */
export function seniorityGain(cfg, s, f = families(cfg, s)) {
  const { scale, power } = cfg.seniority; const q = quota(cfg, s); if (s.run < q) return 0;
  const total = (x) => scale * (x / q) ** power; // from all the calls held in this post
  return Math.floor((total(s.held + s.run) - total(s.held)) * (1 + f.ledger) * rule(cfg, s, 'seniority'));
}
/** Story position: -1 in act 1, then transfers made + share of the Seniority that opens the next step.
 * The power spreads the story over the act, because Seniority comes mostly at its end. */
export const position = (cfg, s) => (s.shifts ? s.transfers + Math.min(0.999, (s.seniority / cfg.required[s.transfers]) ** cfg.pace) : -1);
function newShift(cfg, s, plan) {
  s.order = s.owned.map((n, i) => Math.max(n, s.order[i])); Object.assign(s.orderUpgrades, s.upgrades); // best of every shift so far
  s.calls = 0; s.run = 0; s.upgrades = {}; s.lamps = 0; s.lampClock = 0; s.shiftClock = 0; s.plan = plan; s.shifts += 1;
}
/** Equipment left by the previous shift: a share of the units of every item that buys itself. */
function handover(cfg, s, before, share) {
  const n = automated(cfg, s); s.owned = before.map((k, i) => (i < n ? Math.floor(k * share) : 0));
}
/** Signs the Register. Lines, Names, entries and the story stay. */
export function shiftChange(cfg, s, plan) {
  if (!s.seen.quota || s.toRelease) return 0;
  const gain = seniorityGain(cfg, s); s.seniority += gain; s.held += s.run; const { owned } = s;
  newShift(cfg, s, plan); s.postShifts += 1; handover(cfg, s, owned, cfg.automatic.handover); unlock(cfg, s); return gain;
}
/** The next large step (a Transfer, then the Release) needs this shift's Seniority too. */
export const stepOpen = (cfg, s) => s.shifts > 0 && s.seen.quota && !s.toRelease && s.seniority + seniorityGain(cfg, s) >= cfg.required[s.transfers];
export const transferOpen = (cfg, s) => s.transfers < 3 && stepOpen(cfg, s);
export const releaseOpen = (cfg, s) => s.transfers === 3 && stepOpen(cfg, s);
/** Clearance that a Transfer now would pay: the total comes from all the calls held in the game. */
export const clearanceGain = (cfg, s) => Math.max(0, Math.floor(cfg.clearance.scale * (s.life / cfg.clearance.unit) ** cfg.clearance.power) - s.clearance);
/** Moves to another post. Closes every line; the prizes that are ready are the first Names of the new post. */
export function transfer(cfg, s, post, plan) {
  if (!transferOpen(cfg, s)) return 0;
  const gain = clearanceGain(cfg, s); const paid = s.lines.reduce((a, l) => a + (ready(cfg, s, l) ? prize(cfg, s, l.id) : 0), 0);
  const { owned } = s; newShift(cfg, s, plan); s.clearance += gain; s.transfers += 1;
  s.seniority = 0; s.held = 0; s.postShifts = 0; s.names = paid; s.entries = 0; s.lines = []; s.post = post; handover(cfg, s, owned, cfg.automatic.handoverTransfer); unlock(cfg, s); return gain;
}
/** Refuses to sign: from now on nothing is held and Waiting runs out. */
export function refuse(cfg, s) {
  if (!releaseOpen(cfg, s)) return false;
  s.toRelease = waiting(cfg, s); s.known = s.cords = cfg.callers.length; // every caller is on the line
  for (const c of cfg.callers) openLine(cfg, s, c.id);
  return true;
}
/** The last purchase: costs every call the player has, once nobody is waiting. */
export function directDialling(cfg, s) { if (!s.toRelease || s.releaseClock < cfg.release.seconds) return false; s.calls = 0; s.ended = true; return true; }

// Time ---------------------------------------------------------------------------------------------
function growLines(cfg, s, t) {
  if (s.seen.cord2) s.shiftClock += t; // in the first shift this clock starts at the second cord
  if (!s.lines.length) return;
  const g = rule(cfg, s, 'growth'); const top = rule(cfg, s, 'ceiling'); const next = s.lines.map((l) => ageAfter(cfg, s, l, t, g, top)); // all ages first: they depend on each other
  s.lines.forEach((l, k) => { l.age = next[k]; l.open += t; });
}
/** One fixed step with the game open. `hands` is the number of hand connections per second. */
export function step(cfg, s, hands = 0, b = base(cfg, s)) {
  const dt = cfg.tick; const n = Math.min(hands, cfg.hand.max) * handValue(cfg, s) * dt;
  const made = n + unattended(cfg, s, b) * dt; connect(s, made);
  growLines(cfg, s, dt);
  if (s.toRelease && s.releaseClock < cfg.release.seconds) { // slow at first, then faster and faster
    s.releaseClock = Math.min(cfg.release.seconds, s.releaseClock + dt);
    const out = s.toRelease * (s.releaseClock / cfg.release.seconds) ** cfg.release.power; connect(s, out - s.released); s.released = out;
  }
  if (s.seen.lamps) {
    s.lampClock += dt;
    if (s.lampClock >= lampEvery(cfg, s) - 1e-9) { s.lampClock = 0; if (s.lamps < cfg.lamps.board) s.lamps += 1; }
  }
  unlock(cfg, s); return made;
}

const NODES = [[0, 128 / 225], [0.5384693101056831, 0.47862867049936647], [-0.5384693101056831, 0.47862867049936647],
  [0.906179845938664, 0.23692688505618908], [-0.906179845938664, 0.23692688505618908]];
/** Seconds of base output that an absence of `t` seconds is worth: integral of (1 + traffic)(1 + nights). */
export function awayIntegral(cfg, s, t) {
  if (!s.lines.length) return t;
  const f = (x) => { const g = families(cfg, s, x); return (1 + g.traffic) * (1 + g.nights); };
  // Nights stops at its cap: split there, so that every panel is smooth.
  const cuts = [0, t]; const cap = cfg.familyCap.nights; const at = (x) => families(cfg, s, x).nights;
  if (at(0) < cap && at(t) >= cap) { let a = 0; let z = t; for (let k = 0; k < 60; k += 1) { const m = (a + z) / 2; if (at(m) < cap) a = m; else z = m; } cuts.splice(1, 0, z); }
  let sum = 0;
  for (let c = 1; c < cuts.length; c += 1) {
    const len = cuts[c] - cuts[c - 1]; const n = Math.max(1, Math.ceil(len / cfg.offline.panel)); const h = len / n / 2;
    for (let k = 0; k < n; k += 1) { const mid = cuts[c - 1] + (2 * k + 1) * h; for (const [x, w] of NODES) sum += w * h * f(mid + h * x); }
  }
  return sum;
}
/** Absence of `t` seconds. Calls stop at the cap; conversations do not. The board is empty on return. */
export function offline(cfg, s, t) {
  const made = cfg.offline.efficiency * base(cfg, s) * awayIntegral(cfg, s, Math.min(t, cfg.offline.capSeconds));
  connect(s, made); growLines(cfg, s, t); s.lamps = 0; s.lampClock = 0; unlock(cfg, s); return made;
}

/** How many items, from the cheapest, buy themselves: act 1, act 2, then after each Transfer. */
export const automated = (cfg, s) => cfg.automatic.items[s.shifts ? 1 + s.transfers : 0];
/** Purchases that make themselves while the game is open: the cheapest items without limit, and the standing order,
 * which is every item up to the units an earlier shift had, with its upgrades. Each has its own share of the calls. */
export function autoBuy(cfg, s) {
  const n = automated(cfg, s); const { budget, standing } = cfg.automatic; let bought = false; if (!s.shifts) return false;
  for (const u of upgrades(cfg)) {
    if (s.upgrades[u.id] || !u.open(s)) continue;
    const share = s.orderUpgrades[u.id] ? standing : u.kind === 'item' && u.i < n ? budget : 0;
    if (u.price <= s.calls * share) { s.calls -= u.price; s.upgrades[u.id] = true; bought = true; }
  }
  for (let i = s.owned.length - 1; i >= 0; i -= 1) {
    if (!onSale(cfg, s, i)) continue;
    const back = Math.min(s.order[i] - s.owned[i], affordable(cfg, s, i, s.calls * standing)); if (back > 0 && buy(cfg, s, i, back)) bought = true;
    const k = i < n ? affordable(cfg, s, i, s.calls * budget) : 0; if (k && buy(cfg, s, i, k)) bought = true;
  }
  return bought;
}
