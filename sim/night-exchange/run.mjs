// Plays the first shift with the three bots, writes CSV files and a report in out/, and fills the
// generated tables of docs/gdd/night-exchange.md. Command: node sim/night-exchange/run.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstShift } from './bots.mjs';
import { check, difference } from './thresholds.mjs';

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

const tables = {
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
    ['`book.perEntry` (g)', `+${pct(cfg.book.perEntry)}`, 'All output, for each Address Book entry'],
    ['`book.price`, `book.growth`', `${cfg.book.price}, ${cfg.book.growth}`, `Names for an entry, rounded up: ${Array.from({ length: 10 }, (_, k) => E.entryPrice(cfg, { entries: k })).join(', ')}...`],
    ['`instalments`', cfg.instalments.map(span).join(', '), 'Open time before each instalment, from when the previous one was heard'],
    ['`text`', `${cfg.text.onArrival}; ${span(cfg.text.spacing)}; ${span(cfg.text.drip)}`, 'Texts on arrival; spacing after that; wait before a Register note'],
    ['`offline.efficiency`', cfg.offline.efficiency, 'Output while away / unattended output'],
    ['`offline.capSeconds`', span(cfg.offline.capSeconds), 'Longest absence that connects calls'],
    ['`offline.panel`', span(cfg.offline.panel), 'Width of each panel of the integral'],
    ['`unlocks.question`, `report`, `lamps`', ['question', 'report', 'lamps'].map((k) => num(cfg.unlocks[k])).join('; '), 'Lifetime calls that show each one, first shift only'],
    ['`unlocks.cord1`, `cord2`, `quotaBar`', ['cord1', 'cord2', 'quotaBar'].map((k) => num(cfg.unlocks[k])).join('; '), 'As above'],
    ['`unlocks.caller3`, `caller4`', ['caller3', 'caller4'].map((k) => num(cfg.unlocks[k])).join('; '), 'As above'],
    ['`quota`', num(cfg.quota), 'Calls connected in the first shift before the Register can be signed'],
    ['`minShift`', time(cfg.minShift), 'Shortest first shift, counted from the second cord'],
  ]),
  firstShift: table(['', ...logs.map((l) => l.name[0].toUpperCase() + l.name.slice(1))], [
    ['First Shift Change, elapsed', ...logs.map((l) => time(l.end.t))], ['Time online until then', ...logs.map((l) => time(l.end.online))],
    ['Purchases', ...logs.map((l) => l.purchases.length)], ['Calls connected', ...logs.map((l) => num(l.state.life))], ['Waiting', ...logs.map((l) => num(E.waiting(cfg, l.state)))],
    ['Unattended output at the end, calls/s', ...logs.map((l) => num(E.unattended(cfg, l.state)))],
    ['Address Book entries', ...logs.map((l) => l.state.entries)], ['Texts heard', ...logs.map((l) => l.texts.length)],
    ['Equipment owned (1 to 6)', ...logs.map((l) => l.state.owned.slice(0, 6).join(', '))]]),
  thresholds: table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], rows.map((r) => [r.id, r.profile, r.what, `${Number.isFinite(r.value) ? +r.value.toPrecision(3) : 'never'}${r.unit ? ` ${r.unit}` : ''}`, limits(r), verdict(r)])),
};
let doc = readFileSync(gdd, 'utf8');
for (const [k, v] of Object.entries(tables)) {
  const re = new RegExp(`(<!-- BEGIN ${k} -->\\n)[\\s\\S]*?(<!-- END ${k} -->)`);
  if (!re.test(doc)) throw new Error(`No place for the table "${k}" in the GDD`);
  doc = doc.replace(re, (_, a, b) => `${a}${v}\n${b}`);
}
writeFileSync(gdd, doc);
writeFileSync(new URL('first-shift-report.md', out), `# First shift\n\n${tables.firstShift}\n\n${tables.thresholds}\n`);
const failed = rows.filter((r) => !r.pass);
console.log(`${rows.length - failed.length} of ${rows.length} checks pass, ${rows.filter((r) => r.pass && r.near).length} near a limit or off target.`);
for (const r of failed) console.log(`FAIL ${r.id} ${r.profile}: ${r.what} = ${r.value} (${limits(r)})`);
if (failed.length) process.exitCode = 1;
