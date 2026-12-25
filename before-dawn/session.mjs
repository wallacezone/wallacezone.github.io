// Before Dawn: time, crank and saving. Pure functions: the page passes in the clock and the storage.
import * as E from './economy.mjs';

export const VERSION = 1;
export const AWAY = 60; // seconds: a longer gap is an absence
export const SAVE_EVERY = 30; // seconds

// ---------- crank ----------
export const newCrank = () => ({ held: false, pending: 0 });
/** One press is one turn. Presses faster than the crank can turn are lost. */
export const press = (crank) => { crank.pending = Math.min(2, crank.pending + 1); };
/** Turns per second for the next step: 4 while held, plus the turns still owed, never above the maximum. */
export function turning(cfg, crank) {
  const held = crank.held ? cfg.crank.holdRate : 0;
  const extra = Math.min(cfg.crank.maxRate - held, crank.pending / cfg.tick);
  crank.pending = Math.max(0, crank.pending - extra * cfg.tick);
  if (crank.pending < 1e-9) crank.pending = 0;
  return held + extra;
}

/** Turns per second right now: the full rate while held, otherwise the turns made in the last second. */
export function speedometer(cfg) {
  let made = []; let was = false;
  return (now, turns, held) => {
    if (was && !held) made = []; was = held;
    if (turns && !held) made.push({ now, turns });
    made = made.filter((m) => now - m.now < 1000 && m.now <= now);
    return Math.min(cfg.crank.maxRate, Math.max(held ? cfg.crank.holdRate : 0, made.reduce((a, m) => a + m.turns, 0)));
  };
}

// ---------- time ----------
/** Whole steps that fit in `ms`. Returns the turns made and the milliseconds left for next time. */
export function advance(cfg, s, ms, crank = newCrank()) {
  const size = cfg.tick * 1000; const steps = Math.floor(ms / size + 1e-6); let turns = 0;
  for (let i = 0; i < steps; i += 1) { const rate = turning(cfg, crank); turns += rate * cfg.tick; E.step(cfg, s, rate); }
  return { turns, left: Math.max(0, ms - steps * size) };
}

/** Time without the player. Returns what happened, or null if the gap is too short to be an absence. */
export function away(cfg, s, seconds) {
  const gap = Math.max(0, seconds);
  if (gap < AWAY) { advance(cfg, s, gap * 1000); return null; }
  const before = { places: s.revealed.length, units: E.sum(s.owned) };
  const light = E.offline(cfg, s, gap);
  return { seconds: gap, counted: Math.min(gap, cfg.offline.capSeconds), light, places: s.revealed.slice(before.places), units: E.sum(s.owned) - before.units };
}

// ---------- saving ----------
export const encode = (s, now) => JSON.stringify({ game: 'before-dawn', version: VERSION, at: now, state: s });

const like = (a, b) => (a === null || b === null ? true : Array.isArray(a) === Array.isArray(b) && typeof a === typeof b);
/** Reads a save. Returns {state, at}, or null if the text is not a save this version can read. */
export function decode(cfg, text) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (!d || d.game !== 'before-dawn' || d.version !== VERSION || !Number.isFinite(d.at) || !d.state || typeof d.state !== 'object') return null;
  const fresh = E.newGame(cfg); const state = { ...fresh };
  for (const k of Object.keys(fresh)) if (k in d.state) { if (!like(fresh[k], d.state[k])) return null; state[k] = d.state[k]; }
  const whole = (n) => Number.isInteger(n) && n >= 0;
  if (state.owned.length !== cfg.sources.length || !state.owned.every(whole)) return null;
  if (!['light', 'earned', 'credit', 'fed', 'glow', 'headway', 'reserve', 'runTime'].every((k) => Number.isFinite(state[k]) && state[k] >= 0)) return null;
  if (![1, 2, 3].includes(state.act) || !state.revealed.every((id) => cfg.places.some((p) => p.id === id))) return null;
  return { state, at: d.at };
}
