// Thresholds of the GDD, section 4, on the whole game, and comparison of the main choices.
import { READERS } from './data.mjs';
import { simulate } from './simulate.mjs';
import { runAll } from './parallel.mjs';
const DAY = 86400, mm = x => `${Math.floor(Math.round(x) / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
export const END = { active: [7, 14], optimizer: [6, 12], idle: [14, 28] };
export const EDITIONS = { active: [[2.5, 5], [4.5, 8], [6, 11]], optimizer: [[2, 4.5], [3.5, 7], [4.5, 9.5]], idle: [[5, 11], [9, 18], [12, 23]] };
const MEDIAN = [[30, 120], [45, 180]]; // targets of 3.1 for acts 2 and 3: missing one is a warning
const DAY1 = { active: [2, 3], optimizer: [2, 4], idle: [0, 1] };

export function judgeGame(r) {
  const out = [], idle = r.name === 'idle', add = (id, value, pass, near = false) => out.push({ id, value, pass, near: pass && near });
  const win = (id, v, [lo, hi]) => add(id, `${v?.toFixed(2) ?? 'never'} d (${lo}-${hi})`, v >= lo && v <= hi, v - lo < .2 * (hi - lo) || hi - v < .2 * (hi - lo));
  win('T completion', r.ev.end && r.ev.end.t / DAY, END[r.name]);
  EDITIONS[r.name].forEach((w, k) => win(`T4 New Edition ${k + 1}`, r.ev[`edition ${k + 1}`] && r.ev[`edition ${k + 1}`].t / DAY, w));
  const d1 = r.resets.filter(x => x.kind === 'scrape' && x.t < DAY).length, w1 = DAY1[r.name];
  add('T4 Scrapes by the end of day 1', `${d1} (${w1.join('-')})`, d1 >= w1[0] && d1 <= w1[1]);
  const back = r.resets.filter(x => x.back).map(x => ({ id: x.kind[0] + x.n, v: x.back.same ? x.back.online / x.ran.online : x.back.t / x.ran.t }));
  const bad = back.filter(x => x.v > 1 / 3);
  add('R1 return to peak', `max ${Math.max(...back.map(x => x.v)).toFixed(2)}, over 1/3: ${bad.map(x => `${x.id} ${x.v.toFixed(2)}`).join(', ') || 'none'} of ${back.length}`, idle || !bad.length, back.some(x => x.v > .267));
  let prev = 0, s1 = [0, 0]; for (const x of [...r.reads, r.ev.end ?? r]) { if (x.online - prev > s1[0]) s1 = [x.online - prev, prev]; prev = x.online; }
  if (!idle) {
    const g = r.log.filter(x => x.online > 600 && !x.prestige).reduce((a, x) => (x.gap > a[0] ? [x.gap, x.t] : a), [0, 0]);
    add('P2 longest gap', `${mm(g[0])} at day ${(g[1] / DAY).toFixed(2)} (max 10:00)`, g[0] <= 600, g[0] > 480);
    const g2 = r.log.filter(x => x.online > 600).reduce((a, x) => { a.cur = x.t - x.gap === a.t || a.t === undefined ? a.cur + x.gap : x.gap; a.t = x.t; if (x.big) { if (!x.prestige && a.cur > a.max[0]) a.max = [a.cur, x.t]; a.cur = 0; } return a; }, { cur: 0, max: [0, 0] });
    add('P2b longest gap between purchases worth 1% or more', `${mm(g2.max[0])} at day ${(g2.max[1] / DAY).toFixed(2)} (reported)`, true);
    const a = r.ratio.reduce((x, y) => x + y, 0) / r.ratio.length, lo = Math.min(...r.ratio), hi = Math.max(...r.ratio);
    add('A1 per session', `${lo.toFixed(2)}-${hi.toFixed(2)} (1.5-3)`, lo >= 1.5 && hi <= 3);
    if (r.name === 'active') add('A1 average', `${a.toFixed(2)} (2.0-2.4)`, a >= 2 && a <= 2.4);
    add('S1 longest time without a new text', `${mm(s1[0])} from ${mm(s1[1])} (max 45:00)`, s1[0] <= 2700, s1[0] > 2160);
  } else {
    const c = r.checks.slice(1, -1), p4 = c.filter(x => x.choices || x.after >= 1.1 * x.before).length, t = c.map(x => x.words + x.reset > 0);
    let row = 0, worst = 0; t.forEach(x => { row = x ? 0 : row + 1; worst = Math.max(worst, row); });
    add('P4 checks with a meaningful decision', `${p4}/${c.length}`, p4 === c.length);
    const p5 = Math.max(...c.map(x => x.first ?? 999)); add('P5 first purchase in a check', `${p5} s (max 10)`, p5 <= 10);
    const n = c.filter(x => x.words).length, w = c.map(x => x.words > 0); row = worst = 0; w.forEach(x => { row = x ? 0 : row + 1; worst = Math.max(worst, row); });
    add('S2 checks with a new text', `${n}/${c.length} = ${(100 * n / c.length).toFixed(0)}%, longest run without: ${worst} (min 65%, max 2)`, n >= .65 * c.length && worst < 3);
  }
  return out;
}
export const play = (name, opt = {}) => simulate(name, { stop: 'end', ...opt });

// Every main choice, one change at a time against the profile's own rule. A desk is the name of a profile (see tasks.mjs).
const HAND_ORDERS = [0, 1, 2].flatMap(a => [0, 1, 2].flatMap(b => [0, 1, 2].map(c => [`${a + 1}${b + 1}${c + 1}`, { hands: [a, b, c] }])));
const SPEND = [['cheapest first', { spend: 'cheap' }], ['output first', { spend: 'quills' }], ['cheaper texts first', { spend: 'glosses' }], ['faster starts first', { spend: 'quires' }]];
const TWINS = [['always first', { reading: 0 }], ['always second', { reading: 1 }]];
export const CHOICES = [
  ['active', 'Hands', HAND_ORDERS],
  ['active', 'Vellum and Notes', SPEND],
  ['active', 'Leaf to scrape', [['lowest', { leaf: 'low' }], ['highest', { leaf: 'high' }], ['most known words', { leaf: 'best' }]]],
  ['active', 'When to scrape', [['as soon as allowed', {}], ['wait for M 2.5', { minM: 2.5 }], ['wait for M 3', { minM: 3 }]]],
  ['active', 'Text to read first', [['cheapest', {}], ['dearest affordable', { word: 'dearest' }], ['most output', { word: 'output' }]]],
  ['active', 'Twin words', TWINS],
  ['active', 'Desk', [['newest texts', {}], ['highest output', { desk: 'optimizer' }], ['most known words, moved only after a Scrape', { desk: 'idle' }]]],
  ['idle', 'Hands', HAND_ORDERS],
  ['idle', 'Vellum and Notes', SPEND],
  ['idle', 'Leaf to scrape', [['lowest', { leaf: 'low' }], ['highest', { leaf: 'high' }]]],
  ['idle', 'Twin words', TWINS],
];
// Not alternatives of equal value: they show how much each habit is worth. Not judged.
export const HABITS = [
  ['active', 'as in 2.1', {}], ['active', 'never reads aloud after act 1', { mute: true }], ['active', 'leaves the Desk as it is while it is full', { still: true }], ['active', 'keeps the oldest texts on the Desk', { oldest: true }],
  ['active', 'refuses every Scrape below M 4', { minM: 4, bareM: 4 }],
  ['idle', 'as in 2.1', {}], ['idle', 'never reads aloud after act 1', { mute: true }],
];
// The same Active player with other hours. Not judged: the thresholds are written for the hours of section 2.
const hours = list => Array.from({ length: 30 }, (_, d) => list(d).map(([a, b]) => [d * DAY + a * 60, d * DAY + b * 60])).flat();
export const HOURS = [
  ['as in section 2, 3 h a day', {}],
  ['one session of 3 h', { sessions: hours(() => [[0, 180]]) }],
  ['two sessions of 90 min', { sessions: hours(() => [[0, 90], [750, 840]]) }],
  ['six sessions of 30 min', { sessions: hours(() => [[0, 30], [150, 180], [300, 330], [480, 510], [660, 690], [810, 840]]) }],
  ['45 min a day, two sessions of 3 h on two days out of seven', { sessions: hours(d => (d % 7 > 4 ? [[0, 180], [360, 540]] : [[720, 765]])) }],
  ['one session of 1 h', { sessions: hours(() => [[0, 60]]) }],
];
const spreadOf = v => Math.max(...v) / Math.min(...v) - 1;
const exp = x => x.toExponential(2);
const row = x => x.map(v => (typeof v === 'number' ? +v.toPrecision(6) : v)).join(',');
export const seriesCsv = r => ['t,online,signs,output,words,' + READERS.map(x => x.id).join(',') + ',vellum,notes,margin_notes,since_purchase,events', ...r.series.map(row)];
export const purchasesCsv = r => ['t,online,kind,id,n,cost,gap', ...r.log.map(x => row([x.t, x.online, x.kind, x.id, x.n, x.cost, x.gap]))];
export async function gameReport() {
  const runs = ['active', 'optimizer', 'idle'].map(n => play(n));
  let fail = 0, t = '';
  for (const r of runs) {
    const j = judgeGame(r); fail += j.filter(x => !x.pass).length;
    const total = r.ev.end;
    t += `\n## ${r.name}\n\nCompleted: ${total ? `${(total.t / DAY).toFixed(2)} days, ${(total.online / 3600).toFixed(1)} h online` : 'never'}. Purchases: ${r.log.length}. Signs earned: ${exp(r.s.total)}. Highest output: ${exp(Math.max(...r.series.map(x => x[3])))}/s. Hands: ${r.s.hands.join(', ')}.\n\n`;
    if (r.name !== 'idle') {
      const g = r.log.filter(x => x.online > r.ev['scrape 1'].online).map(x => x.gap).sort((x, y) => x - y);
      t += `Purchases after the first Scrape: ${g.length}. Time to the next one: median ${g[g.length >> 1]} s, mean ${(g.reduce((x, y) => x + y, 0) / g.length).toFixed(0)} s.\n\n`;
      const from = [r.ev['scrape 1'].online, r.ev['edition 1'].online, r.ev.end.online];
      t += '| Act | Median, target of 3.1 | Mean | Purchases per minute |\n|---|---|---|---|\n';
      for (const k of [0, 1]) {
        const v = r.log.filter(x => x.online > from[k] && x.online <= from[k + 1]).map(x => x.gap).sort((x, y) => x - y), md = v[v.length >> 1], [lo, hi] = MEDIAN[k];
        t += `| ${k + 2} | ${md} s (${lo}-${hi} s)${md < lo || md > hi ? ', warning' : ''} | ${(v.reduce((x, y) => x + y, 0) / v.length).toFixed(0)} s | ${(v.length / (from[k + 1] - from[k]) * 60).toFixed(1)} |\n`;
      }
      t += '\n';
    }
    t += '| Check | Value | Result |\n|---|---|---|\n';
    for (const x of j) t += `| ${x.id} | ${x.value} | ${x.pass ? (x.near ? 'pass, near limit' : 'pass') : '**FAIL**'} |\n`;
    t += '\n| Reset | Day | Leaf or Hand | M | Gain | Run before, online / elapsed | Return to peak, online / elapsed | Judged share | Words known |\n|---|---|---|---|---|---|---|---|---|\n';
    for (const x of r.resets) t += `| ${x.kind === 'edition' ? 'New Edition' : 'Scrape'} ${x.n} | ${(x.t / DAY).toFixed(2)} | ${x.kind === 'edition' ? `Hand ${x.hand}` : x.leaf ?? '–'} | ${x.M.toPrecision(3)} | ${x.gain} | ${mm(x.ran.online)} / ${(x.ran.t / 3600).toFixed(1)} h | ${x.back ? `${mm(x.back.online)} / ${(x.back.t / 3600).toFixed(1)} h` : 'not reached'} | ${x.back ? (x.back.same ? x.back.online / x.ran.online : x.back.t / x.ran.t).toFixed(2) : '–'} | ${x.words} |\n`;
  }
  const [a, o] = runs.map(r => r.ev.end?.t), t2 = o <= .9 * a; fail += !t2;
  t += `\n## Common\n\n- T2: Optimizer finishes in ${(100 * o / a).toFixed(0)}% of the time of Active (max 90%): ${t2 ? 'pass' : '**FAIL**'}\n`;

  const rows = [...CHOICES.flatMap(([name, title, r]) => r.map(([label, opt]) => ({ name, title, label, opt }))), ...HABITS.map(([name, label, opt]) => ({ name, title: 'habit', label, opt }))];
  const res = await runAll(rows.map(x => ({ fn: 'alternative', args: [x.name, x.opt] })));
  rows.forEach((x, i) => Object.assign(x, res[i]));
  const show = x => (x.days ? `${x.days.toFixed(2)} (${x.online.toFixed(1)})` : `not finished after ${x.last} days, ${x.texts} texts read out of 81`);
  const signs = g => { const v = g.map(x => x.signs); return `, Signs earned ${exp(Math.min(...v))} to ${exp(Math.max(...v))}`; };
  t += '\n## Choices\n\nOne rule changed at a time. The spread compares hours online for Active and days for Idle.\n\n| Profile | Choice | Alternatives: days (hours online) | Spread |\n|---|---|---|---|\n';
  for (const [name, title] of CHOICES) {
    const g = rows.filter(x => x.name === name && x.title === title), v = g.map(x => (name === 'idle' ? x.days : x.online) ?? Infinity);
    const s = spreadOf(v), max = title === 'Twin words' ? .05 : .15, ok = s <= max; fail += !ok;
    const best = g[v.indexOf(Math.min(...v))], worst = g[v.indexOf(Math.max(...v))];
    t += `| ${name} | ${title} | ${title === 'Hands' ? `all 27 orders, best ${best.label}: ${show(best)}, worst ${worst.label}: ${show(worst)}${signs(g)}` : g.map(x => `${x.label}: ${show(x)}`).join('<br>')} | ${(100 * s).toFixed(0)}% ${ok ? '' : `**over ${100 * max}%**`} |\n`;
  }
  // Which Hand helps: mean over the 9 orders that take the first, second or third Hand offered at each New Edition.
  t += '\n### Hands, mean of the 9 orders with each pick\n\n| Profile | New Edition | First offered | Second | Third |\n|---|---|---|---|---|\n';
  for (const name of ['active', 'idle']) for (const k of [0, 1, 2]) {
    const g = rows.filter(x => x.name === name && x.title === 'Hands');
    t += `| ${name} | ${k + 1} | ${[0, 1, 2].map(p => { const v = g.filter(x => x.opt.hands[k] === p).map(x => (name === 'idle' ? x.days : x.online)); return (v.reduce((x, y) => x + y, 0) / v.length).toFixed(2); }).join(' | ')} |\n`;
  }
  t += '\n### Habits, not judged\n\n| Profile | Habit | Days (hours online) |\n|---|---|---|\n' + rows.filter(x => x.title === 'habit').map(x => `| ${x.name} | ${x.label} | ${show(x)} |\n`).join('');
  const h = await runAll(HOURS.map(([, opt]) => ({ fn: 'otherHours', args: ['active', opt] })));
  t += '\n### Active with other hours, not judged\n\n| Hours | Days (hours online) | First Scrape, online | S1 | P2 | R1 |\n|---|---|---|---|---|---|\n' + HOURS.map(([label], i) => `| ${label} | ${show(h[i])} | ${mm(h[i].first)} | ${h[i].S1} | ${h[i].P2} | ${h[i].R1} |\n`).join('');
  const csv = Object.fromEntries(runs.flatMap(r => [
    [`game-${r.name}-series.csv`, seriesCsv(r)],
    [`game-${r.name}-purchases.csv`, purchasesCsv(r)],
    [`game-${r.name}-resets.csv`, ['kind,n,t,online,leaf,hand,M,gain,ran_online,ran_elapsed,back_online,back_elapsed', ...r.resets.map(x => [x.kind, x.n, x.t, x.online, x.leaf ?? '', x.hand, x.M, x.gain, x.ran.online, x.ran.t, x.back?.online ?? '', x.back?.t ?? ''].join(','))]],
  ]));
  return { fail, text: `# Whole game report\n\nGenerated by \`node sim/palimpsest/run.mjs\`. Failed checks: ${fail}.\n` + t, csv, runs };
}
