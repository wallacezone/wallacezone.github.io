// Plays the first shift and the whole game with the three bots, writes CSV files and reports in out/, and fills the
// generated tables of docs/gdd/night-exchange.md. Command: node sim/night-exchange/run.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstShift, play } from './bots.mjs';
import { back, check, checkGame, difference } from './thresholds.mjs';

const out = new URL('./out/', import.meta.url); const gdd = new URL('../../docs/gdd/night-exchange.md', import.meta.url);
mkdirSync(out, { recursive: true });
const num = (x) => (x >= 1e6 ? x.toExponential(2).replace('e+', 'e') : x >= 1000 ? Math.round(x).toLocaleString('en-US') : String(+x.toPrecision(3)));
const pct = (x) => `${+(100 * x).toFixed(1)}%`;
const time = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')} min` : `${(s / 60).toFixed(1)} min`);
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');
const csv = (file, head, rows) => writeFileSync(new URL(file, out), `${[head, ...rows].map((r) => r.join(',')).join('\n')}\n`);
const span = (s) => (s < 3600 ? `${s / 60} min` : `${s / 3600} h`);

const logs = ['active', 'optimizer', 'idle'].map((n) => firstShift(cfg, n, { series: n === 'idle' ? 10 : 30 }));
const [active, optimizer] = logs;
for (const l of logs) {
  csv(`first-shift-${l.name}-events.csv`, ['event', 'elapsed_s', 'online_s'], [...l.events.map((e) => [e.id, e.t.toFixed(1), e.online.toFixed(1)]), ...l.texts.map((x) => [`text:${x.id}`, x.t.toFixed(1), x.online.toFixed(1)])].sort((a, b) => a[1] - b[1]));
  let last = 0; let ses = 0;
  csv(`first-shift-${l.name}-purchases.csv`, ['elapsed_s', 'online_s', 'wait_s', 'item', 'units'], l.purchases.map((p) => { if (p.session !== ses) { ses = p.session; last = l.sessions[ses].online0; } const w = p.online - last; last = p.online; return [p.t.toFixed(1), p.online.toFixed(1), w.toFixed(1), p.what, p.k]; }));
  csv(`first-shift-${l.name}-series.csv`, ['elapsed_s', 'online_s', 'calls', 'lifetime_calls', 'waiting', 'log10_waiting', 'unattended_output', 'traffic', 'nights', 'hands', 'trust', ...cfg.equipment.map((e) => e.id)],
    l.series.map((p) => [p.t.toFixed(1), p.online.toFixed(1), ...[p.calls, p.life, p.waiting].map((x) => x.toPrecision(6)), Math.log10(p.waiting).toFixed(3), p.output.toPrecision(6), ...['traffic', 'nights', 'hands', 'trust'].map((k) => p.bonus[k].toFixed(4)), ...p.owned]));
}

const rows = logs.flatMap((l) => check(cfg, l)); const diff = difference(active, optimizer);
rows.push({ id: 'B1', profile: 'active / optimizer', what: `different purchases in the first ${diff.size}`, value: diff.share, lo: 0.2, hi: 1, pass: diff.share >= 0.2, near: false, unit: 'share' });
const limits = (r) => (Number.isFinite(r.hi) ? `${+r.lo.toPrecision(3)} to ${+r.hi.toFixed(2)}` : `at least ${r.lo}`);
const verdict = (r) => (r.id === 'target' ? (r.near ? 'off target' : 'on target') : r.pass ? (r.near ? 'pass, near limit' : 'pass') : '**FAIL**');

// The whole game
const DAY = 86400; const games = logs.map((l) => play(cfg, l.name)); const gameRows = games.flatMap((l) => checkGame(cfg, l)); const day = (t) => (t / DAY).toFixed(1);
const [ga, go] = games.map((l) => l.end.t); gameRows.push({ id: 'T2', profile: 'optimizer', what: 'days sooner than Active', value: 1 - go / ga, lo: 0.1, hi: Infinity, pass: go <= 0.9 * ga, near: go > 0.88 * ga, unit: 'share' });
const find = (l, id) => l.events.find((e) => e.id === id); const when = (l, id) => (find(l, id) ? day(find(l, id).t) : 'Never');
const posts = (l) => { const n = [0, 0, 0, 0]; let k = 0; for (const r of l.resets) if (r.kind === 'transfer') k += 1; else n[k] += 1; return n; };
const perMinute = (l) => { const from = l.shift.online; const reset = l.resets.map((r) => r.on0); const early = (o) => reset.some((x) => o >= x && o < x + 600); let busy = 0; let time = 0; for (let o = from; o < l.end.online; o += 10) if (early(o)) time += 10;
  for (const p of l.purchases) if (p.online > from && early(p.online)) busy += 1; const all = l.purchases.filter((p) => p.online > from).length; return [busy / (time / 60), (all - busy) / ((l.end.online - from - time) / 60)]; };
for (const l of games) csv(`game-${l.name}-resets.csv`, ['day', 'kind', 'calls_in_shift', 'gain', 'multiplier', 'seniority_before', 'clearance_before', 'online_s_to_peak_before', 'online_s_back_to_peak'], l.resets.map((x) => [x.day.toFixed(3), x.kind, x.calls.toPrecision(5), x.gain, x.g.toFixed(3), x.seniority, x.clearance, x.was.on.toFixed(0), x.done ? x.on.toFixed(0) : '']));
for (const l of games) csv(`game-${l.name}-events.csv`, ['event', 'day', 'online_s'], [...l.events.map((e) => [e.id, (e.t / DAY).toFixed(3), e.online.toFixed(0)]), ...l.texts.map((x) => [`text:${x.id}`, (x.t / DAY).toFixed(3), x.online.toFixed(0)])].sort((a, b) => a[2] - b[2] || a[1] - b[1]));

// Alternatives for each main choice. One thing changes at a time.
const change = (v) => `${v > 0.005 ? '+' : ''}${Math.round(100 * v) || 0}%`; const same = (x) => ({ posts: [x, x, x] }); const plan = (x) => ({ plan: () => x });
const alternatives = [['Optimizer\'s Line rule', { lines: 'mixed' }], ['Always hold', { lines: 'hold' }], ['Always close', { lines: 'close' }], ...cfg.plans.map((p) => [`Always ${p.name}`, plan(p.id)]), ...cfg.posts.map((p) => [`Always ${p.name}`, same(p.id)]),
  ['Listening Room, always hold', { ...same('listening'), lines: 'hold' }], ['Directory, always close', { ...same('directory'), lines: 'close' }]];
const choice = alternatives.map(([name, change]) => [name, ...games.map((g) => { const l = play(cfg, g.name, { change }); return l.state.ended ? l.end.t / DAY : Infinity; })]);
csv('game-strategies.csv', ['strategy', ...games.map((l) => `${l.name}_days`)], [['Own rules', ...games.map((l) => l.end.t / DAY)], ...choice].map(([n, ...d]) => [`"${n}"`, ...d.map((x) => x.toFixed(2))]));
const hold = choice[1][2] / (go / DAY) - 1; const shut = choice[2][2] / (go / DAY) - 1;
for (const [what, v] of [['always holding', hold], ['always closing', shut]]) gameRows.push({ id: 'L1', profile: 'optimizer', what: `${what}, slower than mixed play by`, value: v, lo: 0.03, hi: 0.15, pass: v >= 0.03 && v <= 0.15, near: v < 0.054 || v > 0.126, unit: 'share' });
for (const g of games) { const k = games.indexOf(g) + 1; const d = choice.slice(3, 9).map((c) => c[k]); for (const [what, x] of [['shift plans', d.slice(0, 3)], ['posts', d.slice(3)]]) { const v = Math.max(...x) / Math.min(...x) - 1; gameRows.push({ id: 'C1', profile: g.name, what: `${what}, slowest / fastest - 1`, value: v, lo: 0, hi: 0.15, pass: v <= 0.15, near: v > 0.12, unit: 'share' }); } }

const place = (p) => { const k = Math.floor(p); return `Post ${k + 1}, ${Math.ceil(cfg.required[k] * (p - k) ** (1 / cfg.pace)).toLocaleString('en-US')}`; };
const rung = (c) => (c.ring >= 0 ? place(c.ring) : `First shift, ${num({ ada: cfg.unlocks.cord1, teo: cfg.unlocks.cord2, bruna: cfg.unlocks.caller3, ivo: cfg.unlocks.caller4 }[c.id])} calls`);
const effect = (p) => [p.output && `All output x${p.output}`, p.growth && `Lines age x${p.growth} as fast`, p.ceiling && `Line ceilings x${p.ceiling}`, p.names && `Prizes pay x${p.names} Names`, p.seniority && `Seniority from this shift x${p.seniority}`].filter(Boolean).join('. ');
const title = (l) => l.name[0].toUpperCase() + l.name.slice(1);
const tables = {
  arrivals: table(['Caller', 'Rings at', 'Instalment 4 from', 'Instalment 5 from'], cfg.callers.map((c) => [c.name, rung(c), ...c.late.map(place)])),
  plans: table(['Plan', 'Effect'], cfg.plans.map((p) => [p.name, effect(p)])), posts: table(['Post', 'Effect'], [['Night Desk (the first post)', 'None'], ...cfg.posts.map((p) => [p.name, effect(p)])]),
  ladder: table(['Post', 'Quota of a shift', 'Seniority that opens the next step', 'Next step', 'Cords', 'Items bought automatically'], cfg.quota.map((x, k) => [k + 1, num(x), cfg.required[k].toLocaleString('en-US'), k < 3 ? `Transfer ${k + 1}` : 'Release', cfg.cords.transfers[k], `The cheapest ${cfg.automatic.items[k + 1]}`])),
  prestige: table(['Constant', 'Value', 'Meaning'], [
    ['`laterShift`', time(cfg.laterShift), 'Shortest shift after the first, open or closed'],
    ['`seniority.scale`, `power`', `${cfg.seniority.scale}, ${cfg.seniority.power}`, 'Total Seniority of a post = scale * (calls in the post / quota)^power'], ['`seniority.perPoint`', `+${pct(cfg.seniority.perPoint)}`, 'All output, for each point'],
    ['`clearance.scale`, `unit`, `power`', `${cfg.clearance.scale}, ${num(cfg.clearance.unit)}, ${cfg.clearance.power}`, 'Total Clearance = scale * (lifetime calls / unit)^power'], ['`clearance.perPoint`', `+${pct(cfg.clearance.perPoint)}`, 'All output, for each point'],
    ['`pace`', cfg.pace, 'Story position inside a post = (Seniority / required)^pace'], ['`pairPrize`', `x${cfg.pairPrize}`, 'Names of a pair closed together, rounded up'],
    ['`opens`', 'Trunk Route: 1 shift; Switch Hall: 2 shifts; Radio Link: Transfer 1; Automatic Exchange: Transfer 2', 'When the later items can go on sale, with their `needs`'],
    ['`automatic.budget`', pct(cfg.automatic.budget), 'Most that one automatic purchase can cost, as a share of the calls'], ['`automatic.handover`, `handoverTransfer`', `${pct(cfg.automatic.handover)}, ${pct(cfg.automatic.handoverTransfer)}`, 'Units of the automatic items found after a Shift Change and after a Transfer'],
    ['`release.seconds`, `power`', `${cfg.release.seconds} s, ${cfg.release.power}`, 'Calls released after t seconds = Waiting * (t / seconds)^power'], ['`text.notes`', cfg.text.notes.join(', '), 'Register notes for act 2 and act 3']]),
  timeline: table(['New thing, day', ...games.map(title)], [['First Shift Change', 'shiftChange'], ['Trunk Route', 'trunk'], ['Switch Hall', 'hall'], ['Marta', 'marta'], ['Nino', 'nino'], ['Oto', 'oto'], ['Irma', 'irma'], ['**Transfer 1**: a post, 4 cords, Ten seconds', 'transfer1'], ['Radio Link', 'radio'], ['Lea', 'lea'], ['Vera', 'vera'], ['**Transfer 2**: 5 cords', 'transfer2'], ['Automatic Exchange', 'automatic'], ['Elsa', 'elsa'], ['The Office', 'office'], ['**Transfer 3**', 'transfer3'], ['**Release complete**', 'end']].map(([n, id]) => [n, ...games.map((l) => when(l, id))])),
  game: table(['', ...games.map(title)], [['Game complete, days', ...games.map((l) => day(l.end.t))], ['Hours online', ...games.map((l) => (l.end.online / 3600).toFixed(1))], ['Shift Changes in posts 1, 2, 3, 4', ...games.map((l) => posts(l).join(', '))],
    ['Clearance at the end', ...games.map((l) => l.state.clearance.toLocaleString('en-US'))], ['Address Book entries at each Transfer', ...games.map((l) => l.resets.filter((x) => x.entries !== undefined).map((x) => x.entries).join(', '))],
    ['Texts heard before the Release', ...games.map((l) => l.texts.length)], ['Purchases per minute, first 10 min after a reset', ...games.map((l) => perMinute(l)[0].toFixed(1))], ['Purchases per minute, rest of acts 2 and 3', ...games.map((l) => (l.name === 'idle' ? '' : perMinute(l)[1].toFixed(1)))],
    ['Lifetime calls before the Release', ...games.map((l) => num(l.release.before))], ['Lifetime calls at the end', ...games.map((l) => num(l.state.life))], ['Peak output in the Release / before', ...games.map((l) => `x${num(l.release.peak / l.release.output)}`)]]),
  resets: table(['Day', 'Reset', 'Gain', 'Multiplier', 'Online time to the old peak', 'Online time to return', 'Ratio'], games[0].resets.map((x) => [x.day.toFixed(1), x.kind === 'shift' ? 'Shift Change' : '**Transfer**', `${x.gain.toLocaleString('en-US')} ${x.kind === 'shift' ? 'Seniority' : 'Clearance'}`, `x${x.g.toFixed(1)}`, time(x.was.on), x.done ? time(x.on) : 'Never', back(x).toFixed(2)])),
  strategies: table(['Strategy, days to finish', ...games.map(title)], [['Own rules', ...games.map((l) => (l.end.t / DAY).toFixed(2))], ...choice.map(([n, ...d]) => [n, ...d.map((x, k) => `${x.toFixed(2)} (${change(x * DAY / games[k].end.t - 1)})`)])]),
  equipment: table(['#', 'Item', 'Price of the first', 'Output each, calls/s', 'On sale with'], cfg.equipment.map((e, i) => [i + 1, e.name, num(e.price), num(e.output), i ? `${e.needs} of ${cfg.equipment[i - 1].name}` : 'Start'])),
  itemUpgrades: table(['Item', ...cfg.itemUpgrades.at.map((n) => `At ${n}`)], cfg.equipment.map((e, i) => [e.name, ...E.upgrades(cfg).filter((u) => u.kind === 'item' && u.i === i).map((u) => num(u.price))])),
  otherUpgrades: table(['Upgrade', 'Price', 'Effect', 'Appears when'], [
    ...cfg.handUpgrades.map((u) => [u.name, num(u.price), `Connecting by hand x${u.mult}`, `${u.needs[1]} of ${cfg.equipment.find((e) => e.id === u.needs[0]).name}`]),
    ...cfg.wiring.map((u) => [u.name, num(u.price), `All output +${pct(u.perPiece)} for each piece of equipment`, `${u.pieces} pieces in all`])]),
  callers: table(['Caller', 'Family', 'Temperament', 'Ceiling', 'After 1 h', 'After 8 h', 'After 24 h', 'Names'], cfg.callers.map((c) => [c.name, c.family[0].toUpperCase() + c.family.slice(1), c.temper[0].toUpperCase() + c.temper.slice(1), `+${pct(c.ceiling)}`, ...[1, 8, 24].map((h) => `+${pct(E.lineBonus(cfg, c.id, h * 3600))}`), cfg.temper[c.temper].names])),
  constants: table(['Constant', 'Value', 'Meaning'], [
    ['`tick`', `${cfg.tick} s`, 'Fixed step while the game is open'],
    ['`growth` (r)', cfg.growth, 'Price growth for each unit owned'],
    ['`bulk`', `${cfg.bulk.pieces} pieces, x${cfg.bulk.size}`, 'Equipment owned in all that unlocks x10 and Max'],
    ['`milestones`', `x${cfg.milestones.mult} at ${cfg.milestones.at.join(', ')}`, 'Automatic multiplier of one item'],
    ['`itemUpgrades`', `x${cfg.itemUpgrades.mult}, ${cfg.itemUpgrades.units} units`, 'Effect of an item upgrade, and its price in units of that item at that point'],
    ['`hand.value`', cfg.hand.value, 'Calls for each connection by hand, before upgrades'],
    ['`hand.hold`, `hand.max`', `${cfg.hand.hold}, ${cfg.hand.max} per second`, 'Connections when the button is held, and at most'],
    ['`lamps.share` (q)', cfg.lamps.share, 'Extra output when every lamp is answered'],
    ['`lamps.every` (e)', `${cfg.lamps.every.join(', ')} s`, 'Time between lamps in acts 1, 2, 3'],
    ['`lamps.board`', cfg.lamps.board, 'Lamps that can wait on the board'],
    ['`waitingRatio`', cfg.waitingRatio, 'Calls held for each call connected'],
    ['`temper.half` (h)', ['brief', 'steady', 'long'].map((k) => span(cfg.temper[k].half)).join(', '), 'Half of the ceiling, for Brief, Steady, Long'],
    ['`temper.ready`', ['brief', 'steady', 'long'].map((k) => span(cfg.temper[k].ready)).join(', '), 'Prize ready, for Brief, Steady, Long'],
    ['`temper.names`', ['brief', 'steady', 'long'].map((k) => cfg.temper[k].names).join(', '), 'Names paid, for Brief, Steady, Long'],
    ['`familyCap`', `Nights ${pct(cfg.familyCap.nights)}, Hands ${pct(cfg.familyCap.hands)}`, 'Most that all open Lines of a family can add'],
    ['`book.perEntry`', `+${pct(cfg.book.perEntry)}`, 'All output, for each Address Book entry'],
    ['`book.price`, `book.growth`', `${cfg.book.price}, ${cfg.book.growth}`, `Names for an entry, rounded up: ${Array.from({ length: 10 }, (_, k) => E.entryPrice(cfg, { entries: k })).join(', ')}...`],
    ['`instalments`', cfg.instalments.map(span).join(', '), 'Open time before each instalment, from when the previous one was heard'],
    ['`text`', `${cfg.text.onArrival}; ${span(cfg.text.spacing)}; ${span(cfg.text.drip)}`, 'Texts on arrival; spacing after that; wait before a Register note'],
    ['`offline.efficiency`', cfg.offline.efficiency, 'Output while away / unattended output'],
    ['`offline.capSeconds`', span(cfg.offline.capSeconds), 'Longest absence that connects calls'],
    ['`offline.panel`', span(cfg.offline.panel), 'Width of each panel of the integral'],
    ['`unlocks.question`, `report`, `lamps`', ['question', 'report', 'lamps'].map((k) => num(cfg.unlocks[k])).join('; '), 'Lifetime calls that show each one, first shift only'],
    ['`unlocks.cord1`, `cord2`, `quotaBar`', ['cord1', 'cord2', 'quotaBar'].map((k) => num(cfg.unlocks[k])).join('; '), 'As above'],
    ['`unlocks.caller3`, `caller4`', ['caller3', 'caller4'].map((k) => num(cfg.unlocks[k])).join('; '), 'As above'],
    ['`quota`', num(cfg.quota[0]), 'Calls connected in the first shift before the Register can be signed'],
    ['`minShift`', time(cfg.minShift), 'Shortest first shift, counted from the second cord'],
  ]),
  firstShift: table(['', ...logs.map((l) => l.name[0].toUpperCase() + l.name.slice(1))], [
    ['First Shift Change, elapsed', ...logs.map((l) => time(l.end.t))], ['Time online until then', ...logs.map((l) => time(l.end.online))],
    ['Purchases', ...logs.map((l) => l.purchases.length)], ['Calls connected', ...logs.map((l) => num(l.state.life))], ['Waiting', ...logs.map((l) => num(E.waiting(cfg, l.state)))],
    ['Unattended output at the end, calls/s', ...logs.map((l) => num(E.unattended(cfg, l.state)))],
    ['Address Book entries', ...logs.map((l) => l.state.entries)], ['Texts heard', ...logs.map((l) => l.texts.length)],
    ['Equipment owned (1 to 6)', ...logs.map((l) => l.state.owned.slice(0, 6).join(', '))]]),
  gameChecks: '',
  thresholds: table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], rows.map((r) => [r.id, r.profile, r.what, `${Number.isFinite(r.value) ? +r.value.toPrecision(3) : 'never'}${r.unit ? ` ${r.unit}` : ''}`, limits(r), verdict(r)])),
};
tables.gameChecks = table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], gameRows.map((x) => [x.id, x.profile, x.what, `${Number.isFinite(x.value) ? +x.value.toPrecision(3) : 'never'}${x.unit ? ` ${x.unit}` : ''}`, limits(x), verdict(x)]));
let doc = readFileSync(gdd, 'utf8');
for (const [k, v] of Object.entries(tables)) {
  const re = new RegExp(`(<!-- BEGIN ${k} -->\\n)[\\s\\S]*?(<!-- END ${k} -->)`);
  if (!re.test(doc)) throw new Error(`No place for the table "${k}" in the GDD`);
  doc = doc.replace(re, (_, a, b) => `${a}${v}\n${b}`);
}
writeFileSync(gdd, doc);
writeFileSync(new URL('first-shift-report.md', out), `# First shift\n\n${tables.firstShift}\n\n${tables.thresholds}\n`);
writeFileSync(new URL('game-report.md', out), `# Whole game\n\n${['game', 'timeline', 'resets', 'strategies', 'gameChecks'].map((k) => tables[k]).join('\n\n')}\n`);
rows.push(...gameRows);
const failed = rows.filter((r) => !r.pass);
console.log(`${rows.length - failed.length} of ${rows.length} checks pass, ${rows.filter((r) => r.pass && r.near).length} near a limit or off target.`);
for (const r of failed) console.log(`FAIL ${r.id} ${r.profile}: ${r.what} = ${r.value} (${limits(r)})`);
if (failed.length) process.exitCode = 1;
