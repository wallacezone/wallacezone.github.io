// Part 2 of run.mjs: alternative strategies for every main choice, and the search for dominant ones.
import { CONFIG as cfg } from './config.mjs';
import { BOT_NAMES, gridJobs, LINES, orderJobs, singleJobs, wins } from './alternatives.mjs';
import { change, checks, csv, fill, table, title, write } from './format.mjs';
import { playAll } from './pool.mjs';

const single = singleJobs(cfg); const grid = gridJobs(cfg); const orders = orderJobs(cfg);
const all = await playAll(cfg, [...BOT_NAMES.map((bot) => ({ bot })), ...single, ...grid, ...orders]);
const own = all.slice(0, 3); const one = all.slice(3, 3 + single.length); const crossed = all.slice(3 + single.length, 3 + single.length + grid.length); const sequences = all.slice(-orders.length);
const base = Object.fromEntries(own.map((r) => [r.bot, r])); const rows = [];
const add = (id, profile, what, value, lo, hi) => rows.push({ id, profile, what, value, lo, hi, unit: 'share', pass: value >= lo && value <= hi, near: value > hi - 0.2 * (hi - lo) || (lo > 0 && value < lo + 0.2 * (hi - lo)) });
const lost = (r) => r.days / base[r.bot].days - 1; const find = (bot, strategy) => one.find((r) => r.bot === bot && r.strategy === strategy);

add('L1', 'optimizer', 'always holding, slower than mixed play by', lost(find('optimizer', LINES.hold)), 0.03, 0.15);
add('L1', 'optimizer', 'always closing, slower than mixed play by', lost(find('optimizer', LINES.close)), 0.03, 0.15);
const spread = (list) => { const d = list.map((r) => r.days); return Math.max(...d) / Math.min(...d) - 1; };
for (const bot of BOT_NAMES) {
  const mine = one.filter((r) => r.bot === bot);
  for (const [choice, what] of [['Plan', 'shift plans, six ways to use them'], ['Post', 'posts, the same one three times']]) add('C1', bot, `${what}, slowest / fastest - 1`, spread(mine.filter((r) => r.choice === choice)), 0, 0.15);
  add('C1', bot, 'posts, all 27 orders, slowest / fastest - 1', spread(sequences.filter((r) => r.bot === bot)), 0, 0.15);
}
// No option may be best everywhere, and each must be the only best one somewhere.
const names = { ...Object.fromEntries([...cfg.plans, ...cfg.posts].map((x) => [x.id, x.name])), ...LINES }; const won = {}; const winners = [];
for (const [key, label] of [['plan', 'Plan'], ['post', 'Post'], ['line', 'Lines']]) for (const [id, o] of Object.entries(wins(crossed, key))) {
  won[id] = o; const by = BOT_NAMES.map((b) => o.where.filter((r) => r.bot === b).length);
  winners.push([label, names[id], `${o.first} of ${o.of}`, o.alone, by.join(', '), change(o.worst)]);
  if (key !== 'line') { const v = o.alone; rows.push({ id: 'C1', profile: 'all', what: `${names[id]}: contexts where it is the only best choice`, value: v, lo: 1, hi: o.of * 0.75, pass: v >= 1 && v <= o.of * 0.75, near: v < 2, unit: '' }); }
}
const best = BOT_NAMES.map((bot) => { const g = crossed.filter((r) => r.bot === bot).sort((a, b) => a.days - b.days); const s = sequences.filter((r) => r.bot === bot).sort((a, b) => a.days - b.days);
  const show = (r) => `${names[r.plan]}, ${names[r.post]}, ${names[r.line].toLowerCase()}: ${r.days.toFixed(2)}`; const seq = (r) => `${r.change.posts.map((x) => names[x]).join(', ')}: ${r.days.toFixed(2)}`;
  return [title(bot), base[bot].days.toFixed(2), show(g[0]), show(g.at(-1)), seq(s[0]), seq(s.at(-1))]; });
const singles = []; for (let k = 0; k < one.length; k += 3) singles.push([one[k].choice, one[k].strategy, ...one.slice(k, k + 3).map((r) => (Number.isFinite(r.days) ? `${r.days.toFixed(2)} (${change(lost(r))})` : 'never')), one.slice(k, k + 3).map((r) => r.texts).join(', ')]);
const tables = {
  strategies: table(['Choice', 'Strategy', ...BOT_NAMES.map((b) => `${title(b)}, days`), 'Texts heard'], [['', 'Own rules', ...own.map((r) => r.days.toFixed(2)), own.map((r) => r.texts).join(', ')], ...singles]),
  winners: table(['Choice', 'Option', 'First, also tied', 'Only best', 'of which Active, Optimizer, Idle', 'Worst delay'], winners),
  combinations: table(['Profile', 'Own rules', 'Best of 36 combinations', 'Worst', 'Best order of posts', 'Worst order'], best),
  strategyChecks: checks(rows),
};
fill(tables);
const list = (kind) => (r) => [kind, r.bot, `"${r.strategy ?? ''}"`, r.plan ?? '', r.post ?? r.change?.posts?.join('>') ?? '', r.line ?? '', r.days.toFixed(3), r.online.toFixed(2), r.shifts, r.texts, `"${r.failed.map((f) => f.id).join(' ')}"`];
csv('strategies.csv', ['set', 'bot', 'strategy', 'plan', 'posts', 'lines', 'days', 'online_h', 'shift_changes', 'texts', 'missed_checks'], [...own.map(list('own')), ...one.map(list('single')), ...crossed.map(list('grid')), ...sequences.map((r) => list('order')(r))]);
write('strategies-report.md', `# Strategies\n\n${Object.values(tables).join('\n\n')}\n`);
export default rows;
