// Part 1 of run.mjs: the first shift and the whole game of the three bots, with their time series, charts, tables and checks.
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstShift, play } from './bots.mjs';
import { back, check, checkGame, difference } from './thresholds.mjs';
import { logChart } from './chart.mjs';
import { constants, shownRow } from './constants.mjs';
import { checks, csv, fill, num, pct, table, title, write } from './format.mjs';

const time = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')} min` : `${(s / 60).toFixed(1)} min`);

const logs = ['active', 'optimizer', 'idle'].map((n) => firstShift(cfg, n, { series: n === 'idle' ? 10 : 30 }));
const [active, optimizer] = logs;
for (const l of logs) {
  csv(`first-shift-${l.name}-events.csv`, ['event', 'elapsed_s', 'online_s'], [...l.events.map((e) => [e.id, e.t.toFixed(1), e.online.toFixed(1)]), ...l.texts.map((x) => [`text:${x.id}`, x.t.toFixed(1), x.online.toFixed(1)])].sort((a, b) => a[1] - b[1]));
  let last = 0; let ses = 0;
  csv(`first-shift-${l.name}-purchases.csv`, ['elapsed_s', 'online_s', 'wait_s', 'item', 'units'], l.purchases.map((p) => { if (p.session !== ses) { ses = p.session; last = l.sessions[ses].online0; } const w = p.online - last; last = p.online; return [p.t.toFixed(1), p.online.toFixed(1), w.toFixed(1), p.what, p.k]; }));
  csv(`first-shift-${l.name}-series.csv`, ['elapsed_s', 'online_s', 'calls', 'lifetime_calls', 'waiting', 'log10_waiting', 'unattended_output', 'traffic', 'nights', 'hands', 'trust', ...cfg.equipment.map((e) => e.id)],
    l.series.map((p) => [p.t.toFixed(1), p.online.toFixed(1), ...[p.calls, p.life, p.waiting].map((x) => x.toPrecision(6)), Math.log10(p.waiting).toFixed(3), p.output.toPrecision(6), ...['traffic', 'nights', 'hands', 'trust'].map((k) => p.bonus[k].toFixed(4)), ...p.owned]));
}

const rows = logs.flatMap((l) => check(cfg, l));

// The whole game
const DAY = 86400; const games = logs.map((l) => play(cfg, l.name, { series: 300 })); const gameRows = games.flatMap((l) => checkGame(cfg, l)); const day = (t) => (t / DAY).toFixed(1);
const [ga, go] = games.map((l) => l.end.t); gameRows.push({ id: 'T2', profile: 'optimizer', what: 'days sooner than Active', value: 1 - go / ga, lo: 0.1, hi: Infinity, pass: go <= 0.9 * ga, near: go > 0.88 * ga, unit: 'share' });
const diff = difference(games[0], games[1]); gameRows.push({ id: 'B1', profile: 'active / optimizer', what: `different purchases in the first ${diff.size}`, value: diff.share, lo: 0.2, hi: 1, pass: diff.share >= 0.2, near: false, unit: 'share' });
const find = (l, id) => l.events.find((e) => e.id === id); const when = (l, id) => (find(l, id) ? day(find(l, id).t) : 'Never');
const posts = (l) => { const n = [0, 0, 0, 0]; let k = 0; for (const r of l.resets) if (r.kind === 'transfer') k += 1; else n[k] += 1; return n; };
const perMinute = (l) => { const from = l.shift.online; const reset = l.resets.map((r) => r.on0); const early = (o) => reset.some((x) => o >= x && o < x + 600); let busy = 0; let time = 0; for (let o = from; o < l.end.online; o += 10) if (early(o)) time += 10;
  for (const p of l.purchases) if (p.online > from && early(p.online)) busy += 1; const all = l.purchases.filter((p) => p.online > from).length; return [busy / (time / 60), (all - busy) / ((l.end.online - from - time) / 60)]; };
for (const l of games) csv(`game-${l.name}-resets.csv`, ['day', 'kind', 'calls_in_shift', 'gain', 'multiplier', 'seniority_before', 'clearance_before', 'online_s_to_peak_before', 'online_s_back_to_peak', 'elapsed_s_to_peak_before', 'elapsed_s_back_to_peak', 'back_in_same_session'], l.resets.map((x) => [x.day.toFixed(3), x.kind, x.calls.toPrecision(5), x.gain, x.g.toFixed(3), x.seniority, x.clearance, x.was.on.toFixed(0), x.done ? x.on.toFixed(0) : '', x.was.t.toFixed(0), x.done ? x.t.toFixed(0) : '', x.done && x.session ? 1 : 0]));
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
  constants: table(['In `config.mjs`', 'Value', 'Meaning'], constants(cfg).map((x) => shownRow(x, cfg))),
  firstShift: table(['', ...logs.map((l) => l.name[0].toUpperCase() + l.name.slice(1))], [
    ['First Shift Change, elapsed', ...logs.map((l) => time(l.end.t))], ['Time online until then', ...logs.map((l) => time(l.end.online))],
    ['Purchases', ...logs.map((l) => l.purchases.length)], ['Calls connected', ...logs.map((l) => num(l.before.life))], ['Waiting', ...logs.map((l) => num(E.waiting(cfg, l.before)))],
    ['Unattended output at the end, calls/s', ...logs.map((l) => num(E.unattended(cfg, l.before)))],
    ['Address Book entries', ...logs.map((l) => l.before.entries)], ['Texts heard', ...logs.map((l) => l.texts.length)],
    ['Equipment owned (1 to 6)', ...logs.map((l) => l.before.owned.slice(0, 6).join(', '))]]),
  returns: table(['', ...games.map((l) => title(l.name))], [['Resets', ...games.map((l) => l.resets.length)], ['Back at the peak in the same session', ...games.map((l) => l.resets.filter((x) => x.done && x.session).length)],
    ...[['online', (x) => x.on / x.was.on], ['elapsed', (x) => x.t / x.was.t]].flatMap(([n, f]) => [['Median', (a) => a[a.length >> 1]], ['Slowest', (a) => a.at(-1)]].map(([m, g]) => [`${m} ratio, ${n} time`, ...games.map((l) => g(l.resets.map((x) => (x.done ? f(x) : Infinity)).sort((a, b) => a - b)).toFixed(2))]))]),
  gameChecks: checks(gameRows), scale: table(['Day', ...games.map((l) => title(l.name))], scale),
  thresholds: checks(rows),
};
fill(tables);
write('first-shift-report.md', `# First shift\n\n${tables.firstShift}\n\n${tables.thresholds}\n`);
write('game-report.md', `# Whole game\n\n${['game', 'timeline', 'scale', 'resets', 'returns', 'gameChecks'].map((k) => tables[k]).join('\n\n')}\n`);
export default [...rows, ...gameRows];
