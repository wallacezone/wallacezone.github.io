// Compares the numbers written in the prose of the GDD with the configuration and with the files in out/. Run it after run.mjs.
// node --test sim/night-exchange/gdd.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { play } from './bots.mjs';
import { CONFIG as c } from './config.mjs';
import * as E from './economy.mjs';
import { back, checkGame } from './thresholds.mjs';

const raw = readFileSync(new URL('../../docs/gdd/night-exchange.md', import.meta.url), 'utf8');
const doc = raw.replace(/<!-- BEGIN (\w+) -->[\s\S]*?<!-- END \1 -->/g, ''); // the tables are generated: only the prose is checked
const has = (...parts) => parts.forEach((x) => assert.ok(doc.includes(x), `The GDD does not say: ${x}`));
const csv = (file) => { const [head, ...rows] = readFileSync(new URL(`./out/${file}`, import.meta.url), 'utf8').trim().split('\n').map((l) => l.match(/("[^"]*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replaceAll('"', ''))); return rows.map((r) => Object.fromEntries(head.map((h, k) => [h, r[k]]))); };
const S = csv('strategies.csv').map((r) => ({ ...r, d: +r.days })); const V = csv('sensitivity.csv').map((r) => ({ ...r, d: +r.days, f: +r.factor }));
const own = (bot) => S.find((r) => r.set === 'own' && r.bot === bot); const one = (bot, name) => S.find((r) => r.set === 'single' && r.bot === bot && r.strategy === name);
const grid = (bot, plan, post, lines) => S.find((r) => r.set === 'grid' && r.bot === bot && r.plan === plan && r.posts === post && r.lines === lines).d.toFixed(2);
const pct = (x) => `${Math.round(100 * x)}%`; const lost = (bot, name) => one(bot, name).d / own(bot).d - 1; const BOTS = ['active', 'optimizer', 'idle'];
const games = Object.fromEntries(BOTS.map((b) => [b, play(c, b)])); const checks = BOTS.flatMap((b) => checkGame(c, games[b]));
const value = (bot, what) => checks.find((r) => r.profile === bot && r.what === what).value;

test('formulas and constants written in the prose', () => {
  has(`permanent                    (1 + ${c.seniority.perPoint} * Seniority) * (1 + ${c.clearance.perPoint.toFixed(2)} * Clearance)`,
    `total Seniority of a post    ${c.seniority.scale} * (X / quota)^${c.seniority.power}`, `floor( ${c.clearance.scale} * (lifetime calls / 1e17)^${c.clearance.power} )`,
    `${c.itemUpgrades.units} * b_i * r^at`, `ceil( ${c.book.growth}^B ) Names`, `(1 + ${c.book.perEntry.toFixed(2)} * B)`, `O * (1 + min(A, ${c.familyCap.nights.toFixed(2)}))`, `q * (1 + min(H, ${c.familyCap.hands})) * e * O`,
    `**Why r = ${c.growth}.**`, `**Cap: ${c.offline.capSeconds / 3600} hours`, `**6 lamps**`, `W * (t / ${c.release.seconds})^${c.release.power}`, `reaches **x4**`,
    `never costs more than ${pct(c.automatic.budget)} of the calls`, `no more than ${pct(c.automatic.standing)} of the calls`, `finds ${pct(c.automatic.handover)} of the units`, `and ${pct(c.automatic.handoverTransfer)} after a Transfer`,
    `${c.text.notes[0]} belong to act 2 and ${c.text.notes[1]} to act 3`, `equal to \`(Seniority / Seniority that opens the next step)^${c.pace}\``,
    `gives ceilings x${+(c.plans[1].ceiling * c.posts[0].ceiling).toFixed(2)}`, `at least ${c.laterShift / 60} minutes`, `at least ${c.minShift / 60} minutes from the second cord`);
  assert.equal(c.offline.efficiency, 1); assert.equal(c.clearance.unit, 1e17); assert.equal(c.lamps.board, 6);
  const r = c.release; assert.equal((100 / 4 ** r.power).toFixed(1), '1.6'); assert.equal(Math.round(100 * (1 - 0.75 ** r.power)), 58);
  const texts = 5 + c.callers.length * 5 + c.text.notes[0] + c.text.notes[1] + 3 + 6 + 2; has(`| **${texts}** |`, `the ${texts - 3 + 2 - 8} texts that can arrive before the Release`);
  const q = c.lamps.share; assert.equal((1 + 0.8 * q).toFixed(1), '2.1'); assert.equal((1 + 0.95 * q).toFixed(1), '2.3'); assert.equal((1 + 0.95 * q * (1 + c.familyCap.hands)).toFixed(1), '2.9');
  assert.ok(Math.max(...E.upgrades(c).map((u) => u.price)) < 1e33); assert.ok(BOTS.every((b) => games[b].state.life < 1e27));
});
test('strategies quoted in the prose', () => {
  has(`Active finishes in ${own('active').d.toFixed(2)} days, and in ${one('active', 'Compare the two values').d.toFixed(2)} with`, `would hear ${one('active', 'Compare the two values').texts} texts instead of ${own('active').texts}`,
    `with ${one('idle', 'Compare the two values').texts} texts instead of ${own('idle').texts}`, `costs the Optimizer ${pct(lost('optimizer', 'Always hold'))} and ${pct(lost('optimizer', 'Always close'))}`);
  const slower = pct(own('active').d / one('active', 'Compare the two values').d - 1); has(`makes Active ${slower} slower`, `finishes ${slower} later than comparing`);
  assert.equal(pct(-lost('active', 'Compare the two values')), '15%'); assert.equal(pct(-lost('idle', 'Compare the two values')), '10%');
  const range = (name, bots = BOTS) => { const x = bots.map((b) => Math.abs(lost(b, name))); return `${pct(Math.min(...x))} to ${pct(Math.max(...x))}`; };
  has(`Signing at x2 finishes ${range('G of at least 2')} sooner`, `needed costs ${range('1.25 times the Seniority needed')}, and at 1.5 times ${range('1.5 times the Seniority needed')}`,
    `needs ${range('Never answered', ['active', 'optimizer'])} more days`, `clearly worse, by ${range('Cheapest first')}`,
    `own rule of 1.5 it takes ${own('idle').d.toFixed(2)} days, and with 4 it would take ${one('idle', 'G of at least 4').d.toFixed(2)}`);
  has(`Idle in the Directory: ${grid('idle', 'staff', 'directory', 'mixed')}, against ${grid('idle', 'watch', 'directory', 'mixed')} with Long Watch and ${grid('idle', 'overtime', 'directory', 'mixed')} with Overtime`,
    `Optimizer in any post: ${grid('optimizer', 'watch', 'machine', 'mixed')}, against ${grid('optimizer', 'overtime', 'machine', 'mixed')} with Overtime and ${grid('optimizer', 'staff', 'machine', 'mixed')} with Full Staff`,
    `Idle in the Listening Room: ${grid('idle', 'overtime', 'listening', 'hold')}, against ${grid('idle', 'staff', 'listening', 'hold')} with either`, `Idle: ${grid('idle', 'overtime', 'listening', 'hold')}, against ${grid('idle', 'overtime', 'machine', 'hold')} in either`,
    `Optimizer: ${grid('optimizer', 'staff', 'directory', 'close')}, against ${grid('optimizer', 'staff', 'machine', 'close')} in the Machine Hall and ${grid('optimizer', 'staff', 'listening', 'close')} in the Listening Room`,
    `Active: ${grid('active', 'staff', 'machine', 'story')}, against ${grid('active', 'staff', 'directory', 'story')} in the Directory and ${grid('active', 'staff', 'listening', 'story')} in the Listening Room`);
  for (const [plan, watch] of [['directory', 0], ['listening', 0], ['machine', 0]]) assert.equal(grid('optimizer', 'watch', plan, 'mixed'), grid('optimizer', 'watch', 'machine', 'mixed'), String(watch));
  const spread = Math.max(...BOTS.map((b) => { const d = c.plans.map((p) => one(b, `Always ${p.name}`).d); return Math.max(...d) / Math.min(...d) - 1; })); assert.ok(spread < 0.09 && spread > 0.08, String(spread));
  has(`| \`strategies\` | ${S.length} games`, `| \`sensitivity\` | ${V.length} games`);
});
test('sensitivity quoted in the prose', () => {
  const day = (param, f) => V.find((r) => r.bot === 'active' && r.parameter === param && r.f === f).d; has(`at 4% less Active needs ${Math.round(day('seniorityPower', 0.96))} days, at 10% less ${Math.round(day('seniorityPower', 0.9))}`);
  has(`from ${+(1 + (c.growth - 1) * 0.95).toFixed(3)} to ${+(1 + (c.growth - 1) * 1.1).toFixed(3)}`);
  const knobs = V.filter((r) => !['growth', 'seniorityPower', 'clearancePower'].includes(r.parameter)); has(`Each of the ${new Set(knobs.map((r) => r.parameter)).size} tuning parameters`);
  const runs = new Map(); for (const r of knobs) if (r.f === 0.8 || r.f === 1.2) runs.set(r.parameter + r.f, (runs.get(r.parameter + r.f) ?? '') + r.missed_checks); has(`passes in ${[...runs.values()].filter((x) => !x).length} runs out of ${runs.size}`);
  const slow = knobs.flatMap((r) => [...r.missed_checks.matchAll(/R1 [^=]*= ([\d.]+)/g)].map((m) => +m[1])); has(`that take up to ${Math.max(...slow).toFixed(2)} of the old time`);
});
test('results quoted in the prose', () => {
  const { active, optimizer, idle } = games; const wait = (b) => `${value(b, 'median wait, act 2')} and ${value(b, 'median wait, act 3')}`;
  has(`with ${wait('active')} s for Active and ${wait('optimizer')} s for the Optimizer`, `acts 2 and 3 is ${wait('active')} s for Active`, `Active hears ${active.texts.length} of the`);
  const early = (l) => { let n = 0; let time = 0; const at = l.resets.map((r) => r.on0); const near = (o) => at.some((x) => o >= x && o < x + 600); for (let o = l.shift.online; o < l.end.online; o += 10) if (near(o)) time += 10; for (const p of l.purchases) if (p.online > l.shift.online && near(p.online)) n += 1; return (n / time * 60).toFixed(1); };
  has(`Now they ask for ${early(active)} and ${early(optimizer)}`);
  const shifts = [0, 0, 0, 0]; let k = 0; for (const r of active.resets) if (r.kind === 'transfer') k += 1; else shifts[k] += 1;
  const total = shifts.reduce((a, b) => a + b); has(`gives ${total}, that is ${shifts.slice(0, 3).join(', ')} and ${shifts[3]}`, `| Times, Active | ${total} | 3 | 1 |`);
  const shift = active.resets.filter((r) => r.kind === 'shift').map((r) => r.on / 60).sort((a, b) => a - b); assert.ok(shift.at(-1) <= 30 && shift[shift.length >> 1] < 10, shift.join(' '));
  has(`| R1, slowest return, Active | ${Math.max(...active.resets.map(back)).toFixed(2)} |`, `| L2, ready prizes left on hold | ${(100 * value('optimizer', 'ready prizes left for another hour')).toFixed(1)}% |`, `| S1, longest time online without a new text | ${Math.round(value('active', 'longest time online without a new text'))} min |`,
    `| L1, always closing | ${(100 * lost('optimizer', 'Always close')).toFixed(1)}% |`);
  const at = (l, id) => l.events.find((e) => e.id === id).online / 60; has(`| T4, second cord, Optimizer | ${at(optimizer, 'cord2').toFixed(2)} min |`, `| T4, quota bar, Optimizer | ${at(optimizer, 'quotaBar').toFixed(2)} min |`, `| T4, Jack Panel, Active and Idle | ${at(active, 'panel').toFixed(2)} min |`, `| T4, Selector, Active | ${at(active, 'selector').toFixed(1)} min |`);
  const T = [0, ...optimizer.resets.filter((r) => r.kind === 'transfer').map((r) => r.day * 86400), optimizer.release.t]; const q = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (const p of optimizer.prizes) { const n = T.findLastIndex((x) => x <= p.t); if (n > 3) continue; const x = q[Math.min(3, Math.floor(4 * (p.t - T[n]) / (T[n + 1] - T[n])))]; x[1] += 1; if (p.closed && p.held < 3600) x[0] += 1; }
  has(q.map((x) => x.join(' of ')).join(', ')); assert.ok(BOTS.every((b) => games[b].release.peak / games[b].release.output > 1000)); assert.ok(idle.end.online / 3600 < 2);
  assert.ok(checks.every((r) => r.pass));
});
test('every section named in the text exists', () => {
  const titles = new Set([...raw.matchAll(/^#+ (\d+(?:\.\d+)?)[. ]/gm)].map((m) => m[1]));
  const named = [...doc.matchAll(/\((\d{1,2}\.\d)(?:, (\d{1,2}\.\d))?\)|\b(?:in|of|see) (\d{1,2}\.\d)(?!\d| days| s\b)/g)]; assert.ok(named.length > 25);
  for (const m of named) for (const x of m.slice(1)) assert.ok(!x || titles.has(x), `No section ${x}: ${doc.slice(m.index - 40, m.index + 20)}`);
});
