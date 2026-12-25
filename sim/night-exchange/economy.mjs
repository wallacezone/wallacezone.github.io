// Night Exchange economy: pure functions. No clock, no random numbers, no files, no page access.
// Times are in seconds. A state is a plain object that can be saved as JSON.

export const newGame = (cfg) => ({
  calls: 0, run: 0, life: 0, released: 0, act: 1, permanent: 1,
  owned: cfg.equipment.map(() => 0), upgrades: {}, names: 0, entries: 0,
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
export const onSale = (cfg, s, i) => i === 0 || s.owned[i] > 0 || s.owned[i - 1] >= cfg.equipment[i].needs;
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
export const caller = (cfg, id) => { for (const c of cfg.callers) if (c.id === id) return c; return undefined; };
/** Bonus of a caller at a given age: half of the ceiling after `half`, then slower and slower. */
export const lineBonus = (cfg, id, age) => { const c = caller(cfg, id); return c.ceiling * age / (age + cfg.temper[c.temper].half); };
export const ready = (cfg, line) => line.open >= cfg.temper[caller(cfg, line.id).temper].ready;

/** Age of a line after `t` more seconds. Trust lines age in real time; they speed up all the others. */
export function ageAfter(cfg, s, line, t) {
  if (caller(cfg, line.id).family === 'trust') return line.age + t;
  let extra = 0;
  for (const o of s.lines) {
    const c = caller(cfg, o.id); if (c.family !== 'trust') continue;
    const h = cfg.temper[c.temper].half;
    extra += c.ceiling * (t - h * Math.log((o.age + t + h) / (o.age + h)));
  }
  return line.age + t + extra;
}
/** Sum of the open lines' bonuses for each family, `t` seconds from now. */
export function families(cfg, s, t = 0) {
  const f = { traffic: 0, nights: 0, hands: 0, ledger: 0, trust: 0 };
  for (const l of s.lines) f[caller(cfg, l.id).family] += lineBonus(cfg, l.id, t ? ageAfter(cfg, s, l, t) : l.age);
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
/** Output of the equipment, without the open lines. It changes only when something is bought. */
export function base(cfg, s) {
  let sum = 0; for (let i = 0; i < s.owned.length; i += 1) sum += itemOutput(cfg, s, i);
  return sum * (1 + wiringShare(cfg, s) * pieces(s)) * (1 + cfg.book.perEntry * s.entries) * s.permanent;
}
export const unattended = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => b * (1 + f.traffic);
export const away = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => cfg.offline.efficiency * b * (1 + f.traffic) * (1 + f.nights);
export function handValue(cfg, s) {
  let v = cfg.hand.value; for (const u of cfg.handUpgrades) if (s.upgrades[u.id]) v *= u.mult; return v;
}
export const lampEvery = (cfg, s) => cfg.lamps.every[s.act - 1];
export const lampValue = (cfg, s, b = base(cfg, s), f = families(cfg, s)) => cfg.lamps.share * (1 + f.hands) * lampEvery(cfg, s) * unattended(cfg, s, b, f);
/** Average output per second of a player who answers `share` of the lamps. */
export const attended = (cfg, s, share, b = base(cfg, s), f = families(cfg, s)) => unattended(cfg, s, b, f) * (s.seen.lamps ? 1 + share * cfg.lamps.share * (1 + f.hands) : 1);

// The Waiting counter is derived, so it cannot drift from the calls connected.
export const waiting = (cfg, s) => cfg.waitingRatio * s.life - s.released;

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
/** Frees the cord. Pays the fixed prize only when it is ready. */
export function closeLine(cfg, s, id) {
  const k = s.lines.findIndex((l) => l.id === id); if (k < 0) return 0;
  const paid = ready(cfg, s.lines[k]) ? cfg.temper[caller(cfg, id).temper].names : 0;
  s.lines.splice(k, 1); s.names += paid; return paid;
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
  if (!seen.quota && s.run >= cfg.quota && s.shiftClock >= cfg.minShift) seen.quota = true; // the Register can be signed
  s.cords = Math.max(s.cords, seen.cord2 ? 2 : seen.cord1 ? 1 : 0);
  s.known = Math.max(s.known, seen.caller4 ? 4 : seen.caller3 ? 3 : seen.cord2 ? 2 : seen.cord1 ? 1 : 0);
}

// Time ---------------------------------------------------------------------------------------------
function growLines(cfg, s, t) {
  if (s.seen.cord2) s.shiftClock += t; // the first shift lasts at least `minShift` from the second cord
  if (!s.lines.length) return;
  const next = s.lines.map((l) => ageAfter(cfg, s, l, t)); // all ages first: they depend on each other
  s.lines.forEach((l, k) => { l.age = next[k]; l.open += t; });
}
/** One fixed step with the game open. `hands` is the number of hand connections per second. */
export function step(cfg, s, hands = 0, b = base(cfg, s)) {
  const dt = cfg.tick; const n = Math.min(hands, cfg.hand.max) * handValue(cfg, s) * dt;
  const made = n + unattended(cfg, s, b) * dt; connect(s, made);
  growLines(cfg, s, dt);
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
