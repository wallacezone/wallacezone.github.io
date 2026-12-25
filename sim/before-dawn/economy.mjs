// Before Dawn: pure economy module. No I/O, no clock, no randomness, no DOM.
// The game can import this file and config.mjs unchanged.

// ---------- closed forms ----------
export const sum = (a) => a.reduce((x, y) => x + y, 0);

/** Price of k units when n are owned: b * r^n * (r^k - 1) / (r - 1). */
export const bulkCost = (b, r, n, k) => (b * r ** n * (r ** k - 1)) / (r - 1);

/** Most units affordable with `money`: floor(log_r(money (r-1) / (b r^n) + 1)). */
export function maxAffordable(b, r, n, money) {
  let k = Math.max(0, Math.floor(Math.log((money * (r - 1)) / (b * r ** n) + 1) / Math.log(r)));
  while (k > 0 && bulkCost(b, r, n, k) > money) k -= 1; // rounding guard
  while (bulkCost(b, r, n, k + 1) <= money) k += 1;
  return k;
}

export function milestoneCount(cfg, n) {
  let c = 0;
  for (const m of cfg.milestones.at) { if (m > n) break; c += 1; }
  return c;
}

// ---------- state ----------
export const newGame = (cfg) => ({
  light: 0, earned: 0, act: 1,
  owned: cfg.sources.map(() => 0),
  sourcesOpen: cfg.sourcesOpen, // how many sources the story has unlocked
  upgrades: {}, // id -> true
  revealed: [], // place ids, never lost
  exposure: {}, // place id -> exposure received, never lost
  target: null, reserve: 0,
  needle: Infinity, // seconds since the last tap
  dialOn: false, beamOn: false, meterSeen: false,
});

// ---------- upgrades ----------
const lists = new WeakMap();
/** Every upgrade bought with Light, as {id, name, kind, cost, ...}. */
export function upgradeList(cfg) {
  if (lists.has(cfg)) return lists.get(cfg);
  const r = cfg.growth; const out = [];
  cfg.sources.forEach((s, i) => cfg.sourceUpgrades.needs.forEach((need, tier) => out.push({
    id: `${s.id}${tier + 1}`, name: `${s.name} ${'I'.repeat(tier + 1)}`, kind: 'source', source: i, need,
    cost: cfg.sourceUpgrades.priceUnits * s.baseCost * r ** need, mult: cfg.sourceUpgrades.mult,
  })));
  const { gap, priceUnits, residentAt } = cfg.favour;
  for (let i = gap; i < cfg.sources.length; i += 1) out.push({
    id: `favour${i + 1}`, name: `Favour: ${cfg.sources[i - gap].name} to ${cfg.sources[i].name}`,
    kind: 'favour', source: i, from: i - gap, cost: priceUnits * cfg.sources[i].baseCost * r ** residentAt,
  });
  cfg.crank.upgrades.forEach((u) => out.push({ ...u, kind: 'crank' }));
  cfg.beam.lensUpgrades.forEach((u) => out.push({ ...u, kind: 'lens' }));
  lists.set(cfg, out);
  return out;
}

export function upgradeOpen(cfg, s, u) {
  if (s.upgrades[u.id]) return false;
  if (u.kind === 'source') return s.owned[u.source] >= u.need;
  if (u.kind === 'favour') return s.owned[u.source] >= cfg.favour.residentAt && s.owned[u.from] >= cfg.favour.residentAt;
  if (u.kind === 'crank') return s.owned[u.needs.source] >= u.needs.owned;
  return s.beamOn && s.revealed.length >= u.needsPlaces;
}

export const openUpgrades = (cfg, s) => upgradeList(cfg).filter((u) => upgradeOpen(cfg, s, u));

// ---------- output ----------
/** Sum of one rule over the active places (in act 1 every revealed place is active). */
export function rule(cfg, s, key) {
  let total = 0;
  for (const p of cfg.places) if (p.rule[key] && s.revealed.includes(p.id)) total += p.rule[key];
  return total;
}

const bySource = new WeakMap();
const sourceUpgrades = (cfg, i) => {
  if (!bySource.has(cfg)) bySource.set(cfg, cfg.sources.map((g, j) => upgradeList(cfg).filter((u) => u.source === j)));
  return bySource.get(cfg)[i];
};

export function sourceMult(cfg, s, i) {
  let m = cfg.milestones.mult ** milestoneCount(cfg, s.owned[i]);
  for (const u of sourceUpgrades(cfg, i)) {
    if (!s.upgrades[u.id]) continue;
    if (u.kind === 'source') m *= u.mult;
    if (u.kind === 'favour') m *= 1 + cfg.favour.perUnit * s.owned[u.from];
  }
  return m;
}

/** Light per second from the sources, out of tune, after the Meter. This is "unattended output". */
export const output = (cfg, s) => (1 - cfg.meterShare) * (1 + rule(cfg, s, 'output'))
  * sum(cfg.sources.map((g, i) => (s.owned[i] ? s.owned[i] * g.output * sourceMult(cfg, s, i) : 0)));

export const dialMult = (cfg, s) => 1 + cfg.dial.bonus + rule(cfg, s, 'dial');
export const inTune = (cfg, s) => s.dialOn && s.needle < cfg.dial.hold[s.act - 1];

/** Light per crank turn, after the Meter. */
export const crankValue = (cfg, s) => (1 - cfg.meterShare) * cfg.crank.perTurn
  * cfg.crank.upgrades.reduce((m, u) => (s.upgrades[u.id] ? m * u.mult : m), 1);

// ---------- purchases ----------
export const priceMult = (cfg, s) => 1 + rule(cfg, s, 'cost');
export const sourceCost = (cfg, s, i, k = 1) => bulkCost(cfg.sources[i].baseCost * priceMult(cfg, s), cfg.growth, s.owned[i], k);
export const affordable = (cfg, s, i) => maxAffordable(cfg.sources[i].baseCost * priceMult(cfg, s), cfg.growth, s.owned[i], s.light);
export const bulkOpen = (cfg, s) => sum(s.owned) >= cfg.bulk.totalSources;

/** A source goes on sale once the Light earned in this run reaches openAt times its base price. */
export const onSale = (cfg, s, i) => i < s.sourcesOpen && (i === 0 || (s.owned[i - 1] > 0 && s.earned >= cfg.openAt * cfg.sources[i].baseCost));

export function buySource(cfg, s, i, k = 1) {
  const cost = sourceCost(cfg, s, i, k);
  if (k < 1 || !onSale(cfg, s, i) || cost > s.light) return false;
  s.light -= cost; s.owned[i] += k;
  return true;
}

export function buyUpgrade(cfg, s, id) {
  const u = upgradeList(cfg).find((x) => x.id === id);
  if (!u || !upgradeOpen(cfg, s, u) || u.cost > s.light) return false;
  s.light -= u.cost; s.upgrades[id] = true;
  return true;
}

// ---------- the Beam ----------
/** Exposure per second for a given output: scale * output^exponent * lens. */
export const beamRate = (cfg, s, out) => cfg.beam.scale * out ** cfg.beam.exponent * (1 + rule(cfg, s, 'beam'))
  * cfg.beam.lensUpgrades.reduce((m, u) => (s.upgrades[u.id] ? m * u.mult : m), 1);

/** Places the player can aim at now: the key place first, then the cheapest, up to `choices`. */
export const targets = (cfg, s) => (!s.beamOn ? [] : cfg.places
  .filter((p) => !s.revealed.includes(p.id) && s.revealed.length >= p.needsPlaces)
  .sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || a.exposure - b.exposure)
  .slice(0, cfg.beam.choices));

const place = (cfg, id) => cfg.places.find((p) => p.id === id);
export const exposureLeft = (cfg, s, id) => place(cfg, id).exposure - (s.exposure[id] ?? 0);

/** The reserve holds at most the price of the dearest ordinary place open now (key places do not count). */
export const reserveCap = (cfg, s) => Math.max(0, ...targets(cfg, s).filter((p) => !p.key).map((p) => p.exposure));

function reveal(s, id) { s.exposure[id] = undefined; s.revealed.push(id); s.target = null; }

export function aim(cfg, s, id) {
  if (!targets(cfg, s).some((p) => p.id === id)) return false;
  s.target = id;
  const used = Math.min(s.reserve, exposureLeft(cfg, s, id));
  s.reserve -= used;
  addExposure(cfg, s, used);
  return true;
}

export function addExposure(cfg, s, amount) {
  if (!s.beamOn) return;
  if (s.target) {
    const left = exposureLeft(cfg, s, s.target);
    if (amount < left * (1 - 1e-12)) { s.exposure[s.target] = (s.exposure[s.target] ?? 0) + amount; return; }
    amount = Math.max(0, amount - left);
    reveal(s, s.target);
  }
  s.reserve = Math.min(reserveCap(cfg, s), s.reserve + amount);
}

// ---------- time ----------
export function checkUnlocks(cfg, s) {
  if (!s.meterSeen && s.earned >= cfg.unlocks.meter) s.meterSeen = true;
  if (!s.dialOn && s.earned >= cfg.unlocks.dial) s.dialOn = true;
  if (!s.beamOn && s.earned >= cfg.unlocks.beam) s.beamOn = true;
}

export const tapDial = (s) => { s.needle = 0; };

/** One fixed step while the game is open. `turns` is the crank speed in turns per second. */
export function step(cfg, s, turns = 0, base = output(cfg, s)) {
  const dt = cfg.tick;
  const out = base * (inTune(cfg, s) ? dialMult(cfg, s) : 1);
  const gain = (out + Math.min(turns, cfg.crank.maxRate) * crankValue(cfg, s)) * dt;
  s.light += gain; s.earned += gain; s.needle += dt;
  addExposure(cfg, s, beamRate(cfg, s, out) * dt);
  checkUnlocks(cfg, s);
  return gain;
}

/** Night Shift bonus on output while away, capped so that attended play keeps its edge. */
export const awayBonus = (cfg, s) => Math.min(cfg.offline.awayCap, rule(cfg, s, 'away'));

/**
 * Time away. Output is constant between events, so each stretch is one multiplication, with no loop over ticks.
 * The only event in act 1 is a place being revealed, because its rule changes the output.
 */
export function offline(cfg, s, seconds) {
  let left = Math.min(Math.max(0, seconds), cfg.offline.capSeconds); const start = s.earned;
  s.needle = Infinity;
  while (left > 0) {
    const base = output(cfg, s); const rate = beamRate(cfg, s, base);
    const done = s.target && rate > 0 ? exposureLeft(cfg, s, s.target) / rate : Infinity;
    const t = Math.min(left, done);
    const gain = base * (1 + awayBonus(cfg, s)) * cfg.offline.efficiency * t;
    s.light += gain; s.earned += gain;
    if (done <= left) reveal(s, s.target); else addExposure(cfg, s, rate * t);
    left -= t;
  }
  checkUnlocks(cfg, s);
  return s.earned - start;
}
