// Part 1 of run.mjs: the first shift and the whole game of the three bots, with their time series, charts, tables and checks.
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstShift, play } from './bots.mjs';
import { back, check, checkGame, difference } from './thresholds.mjs';
import { logChart } from './chart.mjs';
import { checks, csv, fill, num, pct, table, title, write } from './format.mjs';

const time = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')} min` : `${(s / 60).toFixed(1)} min`);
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

// The whole game
const DAY = 86400; const games = logs.map((l) => play(cfg, l.name, { series: 300 })); const gameRows = games.flatMap((l) => checkGame(cfg, l)); const day = (t) => (t / DAY).toFixed(1);
const [ga, go] = games.map((l) => l.end.t); gameRows.push({ id: 'T2', profile: 'optimizer', what: 'days sooner than Active', value: 1 - go / ga, lo: 0.1, hi: Infinity, pass: go <= 0.9 * ga, near: go > 0.88 * ga, unit: 'share' });
const find = (l, id) => l.events.find((e) => e.id === id); const when = (l, id) => (find(l, id) ? day(find(l, id).t) : 'Never');
const posts = (l) => { const n = [0, 0, 0, 0]; let k = 0; for (const r of l.resets) if (r.kind === 'transfer') k += 1; else n[k] += 1; return n; };
const perMinute = (l) => { const from = l.shift.online; const reset = l.resets.map((r) => r.on0); const early = (o) => reset.some((x) => o >= x && o < x + 600); let busy = 0; let time = 0; for (let o = from; o < l.end.online; o += 10) if (early(o)) time += 10;
  for (const p of l.purchases) if (p.online > from && early(p.online)) busy += 1; const all = l.purchases.filter((p) => p.online > from).length; return [busy / (time / 60), (all - busy) / ((l.end.online - from - time) / 60)]; };
for (const l of games) csv(`game-${l.name}-resets.csv`, ['day', 'kind', 'calls_in_shift', 'gain', 'multiplier', 'seniority_before', 'clearance_before', 'online_s_to_peak_before', 'online_s_back_to_peak'], l.resets.map((x) => [x.day.toFixed(3), x.kind, x.calls.toPrecision(5), x.gain, x.g.toFixed(3), x.seniority, x.clearance, x.was.on.toFixed(0), x.done ? x.on.toFixed(0) : '']));
for (const l of games) csv(`game-${l.name}-events.csv`, ['event', 'day', 'online_s'], [...l.events.map((e) => [e.id, (e.t / DAY).toFixed(3), e.online.toFixed(0)]), ...l.texts.map((x) => [`text:${x.id}`, (x.t / DAY).toFixed(3), x.online.toFixed(0)])].sort((a, b) => a[2] - b[2] || a[1] - b[1]));

// Time series: a sample every 5 minutes online and at both ends of each session. `events` are those since the last sample.
for (const l of games) {
  const events = [...l.events, ...l.resets.map((x) => ({ id: x.kind === 'shift' ? 'Shift Change' : 'Transfer', online: x.on0 })), ...l.texts.map((x) => ({ id: `text:${x.id}`, online: x.online }))].sort((a, b) => a.online - b.online);
  let e = 0; let p = 0; const log10 = (x) => (x > 0 ? Math.log10(x).toFixed(3) : '');
  csv(`game-${l.name}-series.csv`, ['day', 'online_s', 'calls', 'lifetime_calls', 'waiting', 'unattended_output', 'log10_calls', 'log10_lifetime', 'log10_output', 'seniority', 'clearance', 'names', 'entries', 'traffic', 'nights', 'hands', 'ledger', 'trust', ...cfg.equipment.map((x) => x.id), 'online_s_to_next_purchase', 'events'], l.series.map((x) => {
    while (p < l.purchases.length && l.purchases[p].online < x.online) p += 1; const news = []; while (e < events.length && events[e].online <= x.online) { news.push(events[e].id); e += 1; }
    return [(x.t / DAY).toFixed(4), x.online.toFixed(0), ...[x.calls, x.life, x.waiting, x.output].map((v) => v.toPrecision(6)), log10(x.calls), log10(x.life), log10(x.output), x.seniority, x.clearance, x.names, x.entries, ...['traffic', 'nights', 'hands', 'ledger', 'trust'].map((k) => x.bonus[k].toFixed(4)), ...x.owned, p < l.purchases.length ? (l.purchases[p].online - x.online).toFixed(0) : '', news.join(';')];
  }));
  csv(`game-${l.name}-purchases.csv`, ['day', 'online_s', 'item', 'units'], l.purchases.map((x) => [(x.t / DAY).toFixed(4), x.online.toFixed(1), x.what, x.k]));
}
const chart = (file, heading, key) => write(file, logChart({ title: heading, note: 'Logarithmic scale. A dot is a Transfer', lines: games.map((l) => ({ name: title(l.name), points: l.series.map((x) => [x.t / DAY, x[key]]), marks: l.resets.filter((x) => x.kind === 'transfer').map((x) => x.day) })) }));
chart('chart-output.svg', 'Unattended output, calls per second', 'output'); chart('chart-lifetime.svg', 'Calls connected since the start', 'life');
const near = (l, d) => l.series.findLast((x) => x.t <= d * DAY); const ten = (v) => (v > 0 ? Math.log10(v).toFixed(1) : '0'); const scale = [];
for (let d = 1; d <= Math.ceil(Math.max(...games.map((l) => l.end.t)) / DAY); d += 1) scale.push([d, ...games.map((l) => { const x = near(l, d); const done = l.end.t <= d * DAY; return done && l.end.t <= (d - 1) * DAY ? '' : `${ten(x.life)} / ${ten(x.output)}`; })]);

const place = (p) => { const k = Math.floor(p); return `Post ${k + 1}, ${Math.ceil(cfg.required[k] * (p - k) ** (1 / cfg.pace)).toLocaleString('en-US')}`; };
const rung = (c) => (c.ring >= 0 ? place(c.ring) : `First shift, ${num({ ada: cfg.unlocks.cord1, teo: cfg.unlocks.cord2, bruna: cfg.unlocks.caller3, ivo: cfg.unlocks.caller4 }[c.id])} calls`);
const effect = (p) => [p.output && `All output x${p.output}`, p.growth && `Lines age x${p.growth} as fast`, p.ceiling && `Line ceilings x${p.ceiling}`, p.names && `Prizes pay x${p.names} Names`, p.seniority && `Seniority from this shift x${p.seniority}`].filter(Boolean).join('. ');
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
    ['`automatic.budget`', pct(cfg.automatic.budget), 'Most that one automatic purchase of the cheapest items can cost, as a share of the calls'], ['`automatic.standing`', pct(cfg.automatic.standing), 'The same for the standing order'], ['`automatic.handover`, `handoverTransfer`', `${pct(cfg.automatic.handover)}, ${pct(cfg.automatic.handoverTransfer)}`, 'Units of the automatic items found after a Shift Change and after a Transfer'],
    ['`release.seconds`, `power`', `${cfg.release.seconds} s, ${cfg.release.power}`, 'Calls released after t seconds = Waiting * (t / seconds)^power'], ['`text.notes`', cfg.text.notes.join(', '), 'Register notes for act 2 and act 3']]),
  timeline: table(['New thing, day', ...games.map((l) => title(l.name))], [['First Shift Change', 'shiftChange'], ['Trunk Route', 'trunk'], ['Switch Hall', 'hall'], ['Marta', 'marta'], ['Nino', 'nino'], ['Oto', 'oto'], ['Irma', 'irma'], ['**Transfer 1**: a post, 4 cords, Ten seconds', 'transfer1'], ['Radio Link', 'radio'], ['Lea', 'lea'], ['Vera', 'vera'], ['**Transfer 2**: 5 cords', 'transfer2'], ['Automatic Exchange', 'automatic'], ['Elsa', 'elsa'], ['The Office', 'office'], ['**Transfer 3**', 'transfer3'], ['**Release complete**', 'end']].map(([n, id]) => [n, ...games.map((l) => when(l, id))])),
  game: table(['', ...games.map((l) => title(l.name))], [['Game complete, days', ...games.map((l) => day(l.end.t))], ['Hours online', ...games.map((l) => (l.end.online / 3600).toFixed(1))], ['Shift Changes in posts 1, 2, 3, 4', ...games.map((l) => posts(l).join(', '))],
    ['Clearance at the end', ...games.map((l) => l.state.clearance.toLocaleString('en-US'))], ['Address Book entries at each Transfer', ...games.map((l) => l.resets.filter((x) => x.entries !== undefined).map((x) => x.entries).join(', '))],
    ['Texts heard before the Release', ...games.map((l) => l.texts.length)], ['Purchases per minute, first 10 min after a reset', ...games.map((l) => perMinute(l)[0].toFixed(1))], ['Purchases per minute, rest of acts 2 and 3', ...games.map((l) => (l.name === 'idle' ? '' : perMinute(l)[1].toFixed(1)))],
    ['Lifetime calls before the Release', ...games.map((l) => num(l.release.before))], ['Lifetime calls at the end', ...games.map((l) => num(l.state.life))], ['Peak output in the Release / before', ...games.map((l) => `x${num(l.release.peak / l.release.output)}`)]]),
  resets: table(['Day', 'Reset', 'Gain', 'Multiplier', 'Online time to the old peak', 'Online time to return', 'Ratio'], games[0].resets.map((x) => [x.day.toFixed(1), x.kind === 'shift' ? 'Shift Change' : '**Transfer**', `${x.gain.toLocaleString('en-US')} ${x.kind === 'shift' ? 'Seniority' : 'Clearance'}`, `x${x.g.toFixed(1)}`, time(x.was.on), x.done ? time(x.on) : 'Never', back(x).toFixed(2)])),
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
  gameChecks: checks(gameRows), scale: table(['Day', ...games.map((l) => title(l.name))], scale),
  thresholds: checks(rows),
};
fill(tables);
write('first-shift-report.md', `# First shift\n\n${tables.firstShift}\n\n${tables.thresholds}\n`);
write('game-report.md', `# Whole game\n\n${['game', 'timeline', 'scale', 'resets', 'gameChecks'].map((k) => tables[k]).join('\n\n')}\n`);
export default [...rows, ...gameRows];
