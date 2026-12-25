// Before Dawn: pure economy module. No I/O, no clock, no randomness, no DOM.
// The game and the simulation in sim/before-dawn import this file and config.mjs.
// State is a plain object that can be saved as JSON. Functions that change it say so in their name.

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
const NEVER = 1e12; // "long ago", in seconds; a finite number survives JSON
export const newGame = (cfg) => ({
  // lost in every Blackout
  light: 0, earned: 0, credit: 0, owned: cfg.sources.map(() => 0), upgrades: {}, needle: NEVER, runTime: 0,
  // lost in every Change of Course
  glow: 0, promises: {}, vows: 0, fed: 0, // vows: promises the player can still make
  // never lost
  act: 1, blackouts: 0, courses: 0, headway: 0, heading: null, share: cfg.meterShare,
  sourcesOpen: cfg.sourcesOpen, // how many sources the story has unlocked
  revealed: [], exposure: {}, target: null, queue: null, reserve: 0,
  kept: null, // Kept Lights; null before the first Blackout, when every revealed place is active
  dialOn: false, beamOn: false, meterSeen: false, bulkOn: false, dawn: null,
  told: [], letters: [], quiet: 0, // story already read, story waiting, time online since the last fragment
});

// ---------- rules of places and headings ----------
const RULES = ['output', 'cost', 'tuneCost', 'beam', 'awayGlow'];
const placeById = (cfg, id) => cfg.places.find((p) => p.id === id);
const active = (cfg, s) => [
  ...(s.kept ?? s.revealed).map((id) => placeById(cfg, id).rule),
  ...(s.heading ? [cfg.course.headings.find((h) => h.id === s.heading).rule] : []),
];

const cache = new WeakMap(); // derived from the state, rebuilt when the active places change
/** Product of every active rule; `dial` and `away` are sums. */
export function mods(cfg, s) {
  const on = s.kept ?? s.revealed; const hit = cache.get(on);
  if (hit && hit.size === on.length && hit.heading === s.heading && hit.cfg === cfg) return hit.value;
  const value = { dial: 0, away: 0 }; for (const k of RULES) value[k] = 1;
  for (const r of active(cfg, s)) {
    for (const k of RULES) if (r[k]) value[k] *= r[k];
    value.dial += r.dial ?? 0; value.away += r.away ?? 0;
  }
  value.dial = Math.min(value.dial, cfg.dial.cap); value.away = Math.min(value.away, cfg.offline.awayCap);
  cache.set(on, { size: on.length, heading: s.heading, cfg, value });
  return value;
}

/** Each place revealed after act 1 raises output for good, kept lit or not. */
export const returned = (cfg, s) => cfg.placeBonus ** Math.max(0, s.revealed.length - cfg.placeBonusAfter);

/** Permanent multiplier from places, Afterglow and Headway. */
export const permanent = (cfg, s, glow = s.glow, headway = s.headway) => returned(cfg, s) * (1 + cfg.blackout.perGlow * glow) * (1 + cfg.course.perHeadway * headway);

// ---------- upgrades ----------
/** Price growth of one source. */
export const growth = (cfg, i) => cfg.sources[i].growth ?? cfg.growth;

const lists = new WeakMap();
/** Every upgrade bought with Light, as {id, name, kind, cost, ...}. */
export function upgradeList(cfg) {
  if (lists.has(cfg)) return lists.get(cfg);
  const out = [];
  cfg.sources.forEach((g, i) => cfg.sourceUpgrades.needs.forEach((need, tier) => out.push({
    id: `${g.id}${tier + 1}`, name: `${g.name} upgrade ${tier + 1}`, kind: 'source', source: i, need,
    cost: cfg.sourceUpgrades.priceUnits * g.baseCost * growth(cfg, i) ** need, mult: cfg.sourceUpgrades.mult,
  })));
  const { gap, priceUnits, residentAt } = cfg.favour;
  for (let i = gap; i < cfg.sources.length; i += 1) out.push({
    id: `favour${i + 1}`, name: `Favour: ${cfg.sources[i - gap].name} to ${cfg.sources[i].name}`,
    kind: 'favour', source: i, from: i - gap, cost: priceUnits * cfg.sources[i].baseCost * growth(cfg, i) ** residentAt,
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

const bySource = new WeakMap();
const sourceUpgrades = (cfg, i) => {
  if (!bySource.has(cfg)) bySource.set(cfg, cfg.sources.map((g, j) => upgradeList(cfg).filter((u) => u.source === j)));
  return bySource.get(cfg)[i];
};

// ---------- output ----------
export function sourceMult(cfg, s, i) {
  let m = cfg.milestones.mult ** milestoneCount(cfg, s.owned[i]);
  for (const u of sourceUpgrades(cfg, i)) {
    if (!s.upgrades[u.id]) continue;
    if (u.kind === 'source') m *= u.mult;
    else m *= 1 + cfg.favour.perUnit * s.owned[u.from];
  }
  return m;
}

/** Light per second of one source, before permanent and place multipliers. */
export const sourceOutput = (cfg, s, i) => (s.owned[i] ? s.owned[i] * cfg.sources[i].output * sourceMult(cfg, s, i) : 0);
/** What every source is multiplied by. */
export const globalMult = (cfg, s) => (1 - s.share) * permanent(cfg, s) * mods(cfg, s).output;

/** Light per second from the sources, out of tune, after the Meter. This is "unattended output". */
export function output(cfg, s) {
  let total = 0;
  for (let i = 0; i < cfg.sources.length; i += 1) total += sourceOutput(cfg, s, i);
  return total * globalMult(cfg, s);
}

export const dialMult = (cfg, s) => 1 + cfg.dial.bonus + mods(cfg, s).dial;
export const inTune = (cfg, s) => s.dialOn && s.needle < cfg.dial.hold[s.act - 1];

/** Light per crank turn, after the Meter. */
export const crankValue = (cfg, s) => (1 - s.share) * permanent(cfg, s) * cfg.crank.perTurn
  * cfg.crank.upgrades.reduce((m, u) => (s.upgrades[u.id] ? m * u.mult : m), 1);

// ---------- purchases ----------
export const priceMult = (cfg, s) => mods(cfg, s).cost * (inTune(cfg, s) ? mods(cfg, s).tuneCost : 1);
export const sourceCost = (cfg, s, i, k = 1) => bulkCost(cfg.sources[i].baseCost * priceMult(cfg, s), growth(cfg, i), s.owned[i], k);
export const affordable = (cfg, s, i) => maxAffordable(cfg.sources[i].baseCost * priceMult(cfg, s), growth(cfg, i), s.owned[i], s.light);
export const bulkOpen = (cfg, s) => s.bulkOn;

/** A source goes on sale once the Light earned in this run reaches openAt times its base price. */
export const onSale = (cfg, s, i) => i < s.sourcesOpen && (s.owned[i] > 0 || i === 0 || (s.owned[i - 1] > 0 && s.earned >= cfg.openAt * cfg.sources[i].baseCost));

export function buySource(cfg, s, i, k = 1) {
  const cost = sourceCost(cfg, s, i, k);
  if (k < 1 || !onSale(cfg, s, i) || cost > s.light) return false;
  s.light -= cost; s.owned[i] += k;
  if (!s.bulkOn && sum(s.owned) >= cfg.bulk.totalSources) s.bulkOn = true;
  return true;
}

/** Place discounts apply to upgrades as well as sources. */
export const upgradeCost = (cfg, s, u) => u.cost * priceMult(cfg, s);

export function buyUpgrade(cfg, s, id) {
  const u = upgradeList(cfg).find((x) => x.id === id);
  if (!u || !upgradeOpen(cfg, s, u) || upgradeCost(cfg, s, u) > s.light) return false;
  s.light -= upgradeCost(cfg, s, u); s.upgrades[id] = true;
  return true;
}

// ---------- residents (automatic purchases) ----------
export function autoCount(cfg, s) {
  if (s.act === 3) return s.sourcesOpen - cfg.auto.exceptLast;
  return Math.max(0, ...cfg.blackout.promises.filter((p) => s.promises[p.id]).map((p) => p.autoSources ?? 0));
}

/** The next automatic purchase: the cheapest source residents may buy, and the Light that triggers it. */
export function nextAuto(cfg, s) {
  let best = null; const n = autoCount(cfg, s);
  for (let i = 0; i < n; i += 1) {
    if (!onSale(cfg, s, i)) continue;
    const cost = sourceCost(cfg, s, i);
    if (!best || cost < best.cost) best = { i, cost, at: cost * cfg.auto.factor };
  }
  return best;
}

function runAuto(cfg, s) {
  let bought = 0;
  for (let a = nextAuto(cfg, s); a && s.light >= a.at; a = nextAuto(cfg, s)) { s.light -= a.cost; s.owned[a.i] += 1; bought += 1; }
  return bought;
}

// ---------- the Beam ----------
/** Exposure per second for a given output: scale * output^exponent * lens * places. */
export const beamRate = (cfg, s, out) => cfg.beam.scale * out ** cfg.beam.exponent
  * mods(cfg, s).beam
  * cfg.beam.lensUpgrades.reduce((m, u) => (s.upgrades[u.id] ? m * u.mult : m), 1);

/** Places the player can aim at now: the key place first, then the cheapest, up to `choices`. */
export const targets = (cfg, s) => (!s.beamOn ? [] : cfg.places
  .filter((p) => p.act <= s.act && !s.revealed.includes(p.id) && s.revealed.length >= p.needsPlaces && s.courses >= (p.needsCourses ?? 0))
  .sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || a.exposure - b.exposure)
  .slice(0, cfg.beam.choices));

export const exposureLeft = (cfg, s, id) => placeById(cfg, id).exposure - (s.exposure[id] ?? 0);

/** The reserve holds at most the price of the dearest ordinary place open now (key places do not count). */
export const reserveCap = (cfg, s) => Math.max(0, ...targets(cfg, s).filter((p) => !p.key).map((p) => p.exposure));

function reveal(cfg, s, id) {
  delete s.exposure[id]; s.revealed.push(id); s.target = null;
  const p = placeById(cfg, id); if (p.opensSource) s.sourcesOpen = Math.max(s.sourcesOpen, p.opensSource);
  const next = s.queue; s.queue = null;
  if (next) aim(cfg, s, next);
}

export function aim(cfg, s, id) {
  if (!targets(cfg, s).some((p) => p.id === id)) return false;
  s.target = id;
  const used = Math.min(s.reserve, exposureLeft(cfg, s, id));
  s.reserve -= used;
  addExposure(cfg, s, used);
  return true;
}

/** After the first Blackout the player can also choose the target that follows. */
export function setQueue(cfg, s, id) {
  if (!s.blackouts || id === s.target || !targets(cfg, s).some((p) => p.id === id)) return false;
  s.queue = id;
  return true;
}

export function addExposure(cfg, s, amount) {
  if (!s.beamOn) return;
  while (s.target) {
    const { target } = s; const left = exposureLeft(cfg, s, target);
    if (amount < left * (1 - 1e-12)) { s.exposure[target] = (s.exposure[target] ?? 0) + amount; return; }
    amount = Math.max(0, amount - left);
    reveal(cfg, s, target);
  }
  s.reserve = Math.min(Math.max(s.reserve, reserveCap(cfg, s)), s.reserve + amount);
}

// ---------- time ----------
export function checkUnlocks(cfg, s) {
  if (!s.meterSeen && s.earned >= cfg.unlocks.meter) s.meterSeen = true;
  if (!s.dialOn && s.earned >= cfg.unlocks.dial) s.dialOn = true;
  if (!s.beamOn && s.earned >= cfg.unlocks.beam) s.beamOn = true;
}

export const tapDial = (s) => { s.needle = 0; };

/** `credit` is the Light that counts for Afterglow: Light earned while away can count more than once. */
function earn(s, gain, counts = 1) { s.light += gain; s.earned += gain; s.credit += gain * counts; s.fed += (gain * s.share) / (1 - s.share); }

/** One fixed step while the game is open. `turns` is the crank speed in turns per second. */
export function step(cfg, s, turns = 0, base = output(cfg, s)) {
  const dt = cfg.tick;
  const out = base * (inTune(cfg, s) ? dialMult(cfg, s) : 1);
  const gain = (out + (turns ? Math.min(turns, cfg.crank.maxRate) * crankValue(cfg, s) : 0)) * dt;
  earn(s, gain); s.needle += dt; s.runTime += dt; s.quiet += dt;
  addExposure(cfg, s, beamRate(cfg, s, out) * dt);
  if (!s.beamOn) checkUnlocks(cfg, s);
  if (s.act > 1) runAuto(cfg, s);
  return gain;
}

/** Night Shift bonus on output while away, capped so that attended play keeps its edge. */
export const awayBonus = (cfg, s) => mods(cfg, s).away;

/**
 * Time away. Output is constant between events, so each stretch is one multiplication, with no loop over ticks.
 * Events: a place is revealed, or residents buy a source.
 */
export function offline(cfg, s, seconds) {
  let left = Math.min(Math.max(0, seconds), cfg.offline.capSeconds); const start = s.earned;
  s.needle = NEVER;
  while (left > 1e-9) {
    runAuto(cfg, s);
    const base = output(cfg, s); const rate = beamRate(cfg, s, base);
    const income = base * (1 + awayBonus(cfg, s)) * cfg.offline.efficiency;
    const { target } = s; const auto = nextAuto(cfg, s);
    const done = target && rate > 0 ? exposureLeft(cfg, s, target) / rate : Infinity;
    const buys = auto && income > 0 ? Math.max(0, (auto.at - s.light) / income) * (1 + 1e-12) + 1e-9 : Infinity;
    const t = Math.min(left, done, buys);
    earn(s, income * t, mods(cfg, s).awayGlow); s.runTime += t;
    if (done <= t) reveal(cfg, s, target); else addExposure(cfg, s, rate * t);
    left -= t;
  }
  checkUnlocks(cfg, s);
  if (seconds >= cfg.letters.away) s.quiet = NEVER;
  return s.earned - start;
}

// ---------- layer 1: Blackout ----------
/** Afterglow this course would hold after a Blackout now. It never goes down. */
export const glowAfter = (cfg, s) => Math.max(s.glow, Math.floor(cfg.blackout.glow.base
  * (s.credit / cfg.blackout.glow.reference[s.courses]) ** cfg.blackout.glow.exponent));
/** Needs the Logbook. After the first one, it also needs a run as long as the interval written in it. */
export const mayBlackout = (cfg, s) => s.revealed.includes('logbook')
  && (!s.blackouts || (s.runTime >= cfg.blackout.interval && blackoutValue(cfg, s) >= cfg.blackout.minGain));
/** Permanent multiplier after / before. */
export const blackoutValue = (cfg, s) => permanent(cfg, s, glowAfter(cfg, s)) / permanent(cfg, s);

/** Seconds until a Blackout is possible if output stays at `out`. 0 when it is possible now, Infinity before the Logbook. */
export function blackoutWait(cfg, s, out) {
  if (mayBlackout(cfg, s)) return 0;
  if (!s.revealed.includes('logbook')) return Infinity;
  const { glow, perGlow, minGain, interval } = cfg.blackout;
  const need = Math.ceil((minGain * (1 + perGlow * s.glow) - 1) / perGlow - 1e-9);
  const credit = glow.reference[s.courses] * (need / glow.base) ** (1 / glow.exponent) * (1 + 1e-9);
  return Math.max(interval - s.runTime, credit > s.credit ? (credit - s.credit) / out : 0);
}

export const slots = (cfg, s) => cfg.blackout.keptLights + sum(cfg.course.slots.slice(0, s.courses))
  + sum(cfg.blackout.promises.filter((p) => s.promises[p.id]).map((p) => p.slots ?? 0));

/** Clears the run and gives the units promised by residents. */
function startRun(cfg, s) {
  s.light = 0; s.earned = 0; s.credit = 0; s.upgrades = {}; s.needle = 0; s.runTime = 0;
  const start = cfg.blackout.promises.filter((p) => s.promises[p.id] && p.start).at(-1)?.start ?? [];
  s.owned = cfg.sources.map((g, i) => start[i] ?? 0);
}

/** Chooses the Kept Lights. Free when a run begins; later only empty slots can be filled. */
export function keep(cfg, s, ids) {
  if (s.runTime > 0) ids = [...s.kept, ...ids];
  const ok = ids.filter((id, i) => s.revealed.includes(id) && !placeById(cfg, id).key && ids.indexOf(id) === i);
  s.kept = ok.slice(0, slots(cfg, s));
}

export function blackout(cfg, s) {
  if (!mayBlackout(cfg, s)) return false;
  s.glow = glowAfter(cfg, s); s.blackouts += 1; s.vows += 1;
  if (s.act === 1) { s.act = 2; s.sourcesOpen = Math.max(s.sourcesOpen, 7); }
  startRun(cfg, s);
  return true;
}

/** Each Blackout allows one promise. It can wait. Units promised arrive with the next run, or now if the run has just begun. */
export function makePromise(cfg, s, id) {
  const p = cfg.blackout.promises.find((x) => x.id === id);
  if (!p || s.promises[id] || s.act > (p.untilAct ?? 3) || !s.vows) return false;
  s.vows -= 1; s.promises[id] = true;
  if (s.earned === 0) startRun(cfg, s);
  return true;
}

// ---------- layer 2: Change of Course ----------
export const headwayGain = (cfg, s) => Math.floor(cfg.course.headway.base * cfg.course.headway.each[s.courses] * (s.fed / cfg.course.headway.reference) ** cfg.course.headway.exponent);
export const mayChangeCourse = (cfg, s) => s.courses < cfg.course.opens.length && s.revealed.includes(cfg.course.needsPlace)
  && s.revealed.length >= cfg.course.needsPlaces[s.courses];

export function changeCourse(cfg, s, heading) {
  if (!mayChangeCourse(cfg, s)) return false;
  s.headway += headwayGain(cfg, s); s.fed = 0; s.glow = 0; s.promises = {}; s.vows = 0;
  s.heading = heading; s.act = 3; s.sourcesOpen = Math.max(s.sourcesOpen, cfg.course.opens[s.courses]); s.courses += 1;
  startRun(cfg, s);
  return true;
}

export function setLever(cfg, s, share) {
  if (!s.courses || !cfg.course.lever.includes(share)) return false;
  s.share = share;
  return true;
}

// ---------- the story ----------
/** Fragments that reach the player now, in order. Call it after any change and at least every few seconds. */
export function tell(cfg, s) {
  const now = [];
  const say = (id) => { if (!s.told.includes(id)) { s.told.push(id); now.push(id); } };
  say('opening');
  if (s.meterSeen) say('meter');
  if (s.dialOn) say('dial');
  if (s.beamOn) say('beam');
  if (s.blackouts) say('blackout');
  for (let i = 2; i <= Math.min(s.blackouts, cfg.logLines + 1); i += 1) say(`log:${i - 1}`);
  for (let i = 1; i <= s.courses; i += 1) say(`course${i}`);
  for (const id of s.revealed) say(placeById(cfg, id).ending ? id : `place:${id}`);
  if (mayDawn(cfg, s)) say('choice');
  s.owned.forEach((n, i) => cfg.resident.at.forEach((need, part) => {
    const id = `resident:${cfg.sources[i].id}:${part + 1}`;
    if (n < need || s.told.includes(id) || s.letters.includes(id)) return;
    if (s.act === 1 || part === 0) say(id); else s.letters.push(id);
  }));
  if (s.dawn) say(`ending:${s.dawn}`);
  if (!now.length && s.letters.length && s.quiet >= cfg.letters.quiet) say(s.letters.shift());
  if (now.length) s.quiet = 0;
  return now;
}

// ---------- the ending ----------
export const mayDawn = (cfg, s) => s.revealed.includes('horizon');
/** 'stop' cuts the engines and brings dawn; 'run' keeps the city in the night. Both complete the game. */
export function endGame(cfg, s, choice) {
  if (!mayDawn(cfg, s) || !['stop', 'run'].includes(choice)) return false;
  s.dawn = choice;
  return true;
}
