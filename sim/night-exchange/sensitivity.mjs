// Part 3 of run.mjs: every key parameter moved by 5, 10 and 20% up and down, one at a time (threshold X1). Three numbers give the
// curve its shape, the price growth and the two powers: they are also moved in steps of 1%.
import { BOT_NAMES } from './alternatives.mjs';
import { CONFIG as cfg } from './config.mjs';
import { csv, fill, table, write } from './format.mjs';
import { playAll } from './pool.mjs';
import { PARAMETERS } from './variants.mjs';

const FACTORS = [0.8, 0.9, 0.95, 1.05, 1.1, 1.2]; const names = Object.keys(PARAMETERS);
const SHAPE = ['growth', 'seniorityPower', 'clearancePower']; const FINE = [0.96, 0.97, 0.98, 0.99, 1.01, 1.02, 1.03, 1.04];
const all = await playAll(cfg, names.flatMap((param) => [...FACTORS, ...(SHAPE.includes(param) ? FINE : [])].flatMap((factor) => BOT_NAMES.map((bot) => ({ bot, param, factor })))));
const cell = (param, factor) => all.filter((r) => r.param === param && r.factor === factor); const sign = (f) => `${f > 1 ? '+' : '-'}${Math.round(Math.abs(f - 1) * 100)}%`;
const early = (f) => f.stage === 'first'; const date = (f) => ['T1', 'T2', 'T3'].includes(f.id) || /^Transfer/.test(f.what);
/** The widest range around 1 in which `good` holds at every tested step. */
const range = (param, good, down = [0.95, 0.9, 0.8], up = [1.05, 1.1, 1.2]) => { let lo = '0'; let hi = '0'; for (const f of down) { if (!good(cell(param, f))) break; lo = sign(f); } for (const f of up) { if (!good(cell(param, f))) break; hi = sign(f); } return lo === '0' && hi === '0' ? 'none' : `${lo} to ${hi}`; };
const none = (test) => (rs) => rs.every((r) => !r.failed.some(test)); const days = (rs) => rs.map((r) => (Number.isFinite(r.days) ? r.days.toFixed(1) : 'never')).join(' / ');
const missed = (rs) => { const ids = {}; for (const r of rs) for (const f of r.failed) if (!early(f)) (ids[`${f.id} ${r.bot[0].toUpperCase()}`] ??= []).push(+f.value.toPrecision(2)); return Object.entries(ids).map(([k, v]) => `${k} ${v.map((x) => (Number.isFinite(x) ? x : 'never')).join(', ')}`).join('; ') || '-'; };
const knobs = names.filter((p) => !SHAPE.includes(p)); const total = knobs.length * FACTORS.length;
const at = (steps, test) => knobs.reduce((n, p) => n + steps.filter((f) => none(test)(cell(p, f))).length, 0);
const steps = [[0.95, 1.05], [0.9, 1.1], [0.8, 1.2]];
const tables = {
  sensitivity: table(['Parameter', 'Days at -20%', 'Days at +20%', 'Dates in their windows', 'First shift passes', 'Rest of the game passes'], knobs.map((p) => [PARAMETERS[p][0], days(cell(p, 0.8)), days(cell(p, 1.2)), range(p, none(date)), range(p, none(early)), range(p, none((f) => !early(f)))])),
  sensitivitySize: table(['Runs that pass, of ' + knobs.length * 2 + ' for each size', ...steps.map((s) => `±${Math.round((s[1] - 1) * 100)}%`)], [['Dates of the three profiles', date], ['All checks of the first shift', early], ['All other checks', (f) => !early(f)], ['Everything', () => true]].map(([n, t]) => [n, ...steps.map((s) => at(s, t))])),
  sensitivityShape: table(['Parameter', 'Value', ...[0.9, 0.96, 0.98, 1.02, 1.04, 1.1].map((f) => `Days at ${sign(f)}`), 'Dates in their windows'], SHAPE.map((p) => [PARAMETERS[p][0], { growth: +(cfg.growth - 1).toFixed(3), seniorityPower: cfg.seniority.power, clearancePower: cfg.clearance.power }[p], ...[0.9, 0.96, 0.98, 1.02, 1.04, 1.1].map((f) => days(cell(p, f))), range(p, none(date), [0.99, 0.98, 0.97, 0.96, 0.95, 0.9, 0.8], [1.01, 1.02, 1.03, 1.04, 1.05, 1.1, 1.2])])),
  sensitivityMissed: table(['Parameter', ...[0.8, 0.9, 1.1, 1.2].map(sign)], knobs.map((p) => [PARAMETERS[p][0], ...[0.8, 0.9, 1.1, 1.2].map((f) => missed(cell(p, f)))])),
};
fill(tables);
csv('sensitivity.csv', ['parameter', 'factor', 'bot', 'days', 'transfer1', 'transfer2', 'transfer3', 'online_h', 'texts', 'missed_checks'], all.map((r) => [r.param, r.factor, r.bot, ...[r.days, ...r.transfers, r.online].map((x) => x.toFixed(3)), r.texts, `"${r.failed.map((f) => `${early(f) ? 'first shift ' : ''}${f.id} ${f.what} = ${+f.value.toPrecision(3)}`).join('; ')}"`]));
write('sensitivity-report.md', `# Sensitivity\n\n${Object.values(tables).join('\n\n')}\n`);
// X1 allows a documented safe range. What must hold is that no tuning parameter moves a finishing date or a Transfer out of its window.
const out = knobs.flatMap((p) => FACTORS.map((f) => cell(p, f))).filter((rs) => !none(date)(rs)).length;
export default [{ id: 'X1', profile: 'all', what: `variations up to 20% that move a date out of its window, of ${total}`, value: out, lo: 0, hi: 0, unit: '', pass: !out, near: false }];
