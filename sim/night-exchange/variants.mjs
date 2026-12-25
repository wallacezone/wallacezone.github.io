// Night Exchange: parameters moved by the sensitivity test, and one whole game reduced to what the report needs.
import { firstShift, play } from './bots.mjs';
import { check, checkGame } from './thresholds.mjs';

const items = (key) => (c, f) => c.equipment.forEach((e) => { e[key] *= f; });
const times = (key) => (c, f) => Object.values(c.temper).forEach((t) => { t[key] *= f; });
/** Name, and how a factor changes a copy of the configuration. */
export const PARAMETERS = {
  price: ['Prices of all equipment', items('price')],
  output: ['Output of all equipment', items('output')],
  growth: ['Price growth above 1 (r - 1)', (c, f) => { c.growth = 1 + (c.growth - 1) * f; }],
  hand: ['Value of a call by hand', (c, f) => { c.hand.value *= f; }],
  lamps: ['Value of lamps', (c, f) => { c.lamps.share *= f; }],
  ceiling: ['Ceilings of all callers', (c, f) => c.callers.forEach((x) => { x.ceiling *= f; })],
  half: ['Time to half of the ceiling', times('half')],
  ready: ['Time to a ready prize', times('ready')],
  entry: ['Effect of an Address Book entry', (c, f) => { c.book.perEntry *= f; }],
  book: ['Price growth of entries above 1', (c, f) => { c.book.growth = 1 + (c.book.growth - 1) * f; }],
  quota: ['Quota of the first post', (c, f) => { c.quota[0] *= f; }],
  quotas: ['Quotas of the later posts', (c, f) => { c.quota = c.quota.map((q, k) => (k ? q * f : q)); }],
  required: ['Seniority that opens each step', (c, f) => { c.required = c.required.map((x) => x * f); }],
  seniority: ['Output for a point of Seniority', (c, f) => { c.seniority.perPoint *= f; }],
  clearance: ['Output for a point of Clearance', (c, f) => { c.clearance.perPoint *= f; }],
  minimum: ['Minimum time of shifts', (c, f) => { c.minShift *= f; c.laterShift *= f; }],
  handover: ['Equipment handed over', (c, f) => { c.automatic.handover = Math.min(1, c.automatic.handover * f); c.automatic.handoverTransfer *= f; }],
  offline: ['Output while away', (c, f) => { c.offline.efficiency *= f; }],
  seniorityPower: ['Power of the Seniority formula', (c, f) => { c.seniority.power *= f; }],
  clearancePower: ['Power of the Clearance formula', (c, f) => { c.clearance.power *= f; }],
  automatic: ['Share spent by automatic purchases', (c, f) => { c.automatic.budget *= f; c.automatic.standing *= f; }],
};
export function vary(cfg, param, factor = 1) { const c = structuredClone(cfg); if (param) PARAMETERS[param][1](c, factor); return c; }

/** Plays one game. `job`: {bot, param, factor, change}. */
export function game(cfg, job) {
  const c = vary(cfg, job.param, job.factor); const l = play(c, job.bot, { change: job.change, maxDays: 40 });
  const at = (id) => (l.events.find((e) => e.id === id)?.t ?? Infinity) / 86400;
  const rows = [...(job.param ? check(c, firstShift(c, job.bot)).map((r) => ({ ...r, stage: 'first' })) : []), ...checkGame(c, l)];
  return { ...job, days: at('end'), transfers: [1, 2, 3].map((k) => at(`transfer${k}`)), online: l.end.online / 3600, texts: l.texts.length, shifts: l.resets.filter((r) => r.kind === 'shift').length,
    failed: rows.filter((r) => !r.pass).map(({ id, what, value, lo, hi, stage }) => ({ id, what, value, lo, hi, stage })) };
}
