// Before Dawn: runs the simulation, checks the thresholds, writes CSV files, the report and the GDD tables.
// Usage: node sim/before-dawn/run.mjs
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { firstRun, play, strategies } from './bots.mjs';
import { check, checkGame, difference } from './thresholds.mjs';

const here = new URL('./', import.meta.url); const out = new URL('./out/', here);
mkdirSync(out, { recursive: true });
const names = ['active', 'optimizer', 'idle'];
const num = (x) => (!Number.isFinite(x) ? 'none' : x === 0 ? '0' : Math.abs(x) >= 1e6 ? x.toExponential(2).replace('e+', 'e') : Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en-US') : String(+x.toPrecision(3)));
const clock = (t) => (t < 3600 ? `${(t / 60).toFixed(1)} min` : `${Math.floor(Math.round(t / 60) / 60)} h ${String(Math.round(t / 60) % 60).padStart(2, '0')} min`);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

const logs = Object.fromEntries(names.map((n) => [n, firstRun(cfg, n, { series: n === 'idle' ? 5 : 30 })]));
const rows = names.flatMap((n) => check(cfg, logs[n]));
const diff = difference(logs.active, logs.optimizer);
rows.push({ id: 'B1', profile: 'active / optimizer', what: `different purchases in the first ${diff.size}`, value: diff.share, lo: 0.2, hi: 1, unit: 'share', pass: diff.share >= 0.2, near: diff.share < 0.24 });

// ---------- the whole game ----------
const DAY = 86400;
const games = Object.fromEntries(names.map((n) => [n, play(cfg, n, { maxDays: 40, series: n === 'idle' ? 30 : 300 })]));
rows.push(...names.flatMap((n) => checkGame(cfg, games[n])));
const ahead = 1 - games.optimizer.dawn.t / games.active.dawn.t;
rows.push({ id: 'T2', profile: 'active / optimizer', what: 'Optimizer finishes sooner by', value: ahead, lo: 0.1, hi: 1, unit: 'share', pass: ahead >= 0.1, near: ahead < 0.12 });

// Alternatives for each main choice. A larger tick keeps this fast; it moves completion by less than one session.
const fast = { ...cfg, tick: 0.5 };
const plans = strategies(cfg); const days = (l) => (l.dawn ? l.dawn.t / DAY : Infinity);
const raced = plans.map((x) => ({ ...x, active: days(play(fast, 'active', { maxDays: 40, plan: x.plan })), idle: days(play(fast, 'idle', { maxDays: 60, plan: x.plan })) }));
for (const choice of [...new Set(plans.map((x) => x.choice))]) for (const n of ['active', 'idle']) {
  const set = raced.filter((x) => x.choice === choice && !(n === 'idle' && x.name === 'hands')).map((x) => x[n]); // Hands needs the Dial, which Idle never tunes
  const spread = Math.max(...set) / Math.min(...set) - 1;
  rows.push({ id: 'C1', profile: n, what: `${choice}: slowest alternative against the fastest`, value: spread, lo: 0, hi: 0.15, unit: 'share', pass: spread <= 0.15, near: spread > 0.12 });
}

// ---------- CSV ----------
for (const n of names) {
  const l = logs[n]; const save = (what, head, lines) => writeFileSync(new URL(`first-run-${n}-${what}.csv`, out), `${head}\n${lines.join('\n')}\n`);
  save('series', `t_s,online_s,light,earned,unattended_output,places,${cfg.sources.map((g) => g.id).join()}`, l.series.map((x) => [x.t.toFixed(0), x.online.toFixed(0), ...[x.light, x.earned, x.output].map((v) => v.toPrecision(6)), x.places, ...x.owned].join()));
  let last = null;
  save('purchases', 't_s,online_s,session,item,quantity,wait_s', l.purchases.map((p) => {
    const wait = p.online - (last && last.session === p.session ? last.online : l.sessions[p.session].online0); last = p;
    return [p.t.toFixed(1), p.online.toFixed(1), p.session, p.what, p.k, wait.toFixed(1)].join();
  }));
  save('events', 't_s,online_s,event,fragment', l.events.map((e) => [e.t.toFixed(1), e.online.toFixed(1), e.id, e.fragment ? 1 : 0].join()));
}

for (const n of names) {
  const l = games[n]; const save = (what, head, lines) => writeFileSync(new URL(`game-${n}-${what}.csv`, out), `${head}\n${lines.join('\n')}\n`);
  save('series', `t_s,online_s,light,earned,unattended_output,places,afterglow,headway,permanent,${cfg.sources.map((g) => g.id).join()}`, l.series.map((x) => [x.t.toFixed(0), x.online.toFixed(0), ...[x.light, x.earned, x.output].map((v) => v.toPrecision(6)), x.places, x.glow, x.headway, x.permanent.toPrecision(6), ...x.owned].join()));
  save('resets', 't_s,online_s,layer,number,permanent_after_over_before,previous_peak,time_to_that_peak_s,time_back_to_it_s,places', l.resets.map((r) => [r.t.toFixed(0), r.online.toFixed(0), r.kind, r.n, r.M.toPrecision(4), r.peak.toPrecision(4), r.took.toFixed(0), r.back === null ? '' : r.back.toFixed(0), r.places].join()));
  save('events', 't_s,online_s,event,fragment', l.events.map((e) => [e.t.toFixed(1), e.online.toFixed(1), e.id, e.fragment ? 1 : 0].join()));
}

// ---------- report ----------
const failed = rows.filter((x) => !x.pass); const targetsMissed = rows.filter((x) => x.id === 'target' && x.near);
const verdict = (x) => (x.id === 'target' ? (x.near ? 'off target' : 'on target') : x.pass ? (x.near ? 'pass, near limit' : 'pass') : 'FAIL');
const limits = (x) => (Number.isFinite(x.hi) ? `${num(x.lo)} to ${num(x.hi)}` : `at least ${num(x.lo)}`);
const thresholds = table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], rows.map((x) => [x.id, x.profile, x.what, `${num(x.value)} ${x.unit}`.trim(), limits(x), verdict(x)]));
const bar = (v, max) => '#'.repeat(Math.max(0, Math.round((Math.log10(v + 1) / Math.log10(max + 1)) * 40)));
const chart = (l) => {
  const pts = l.series.filter((x, i) => i % 10 === 9); const max = Math.max(...pts.map((x) => x.output));
  return pts.map((x) => `${clock(x.online).padStart(13)}  ${num(x.output).padStart(9)}  ${bar(x.output, max)}`).join('\n');
};
const summary = table(['', 'Active', 'Optimizer', 'Idle'], [
  ['Logbook revealed (elapsed)', ...names.map((n) => clock(logs[n].events.find((e) => e.id === 'logbook')?.t ?? NaN))],
  ['Time online until the first Blackout', ...names.map((n) => clock(logs[n].blackout?.online ?? NaN))],
  ['Purchases', ...names.map((n) => logs[n].purchases.length)],
  ['Light earned in the run', ...names.map((n) => num(logs[n].state.earned))],
  ['Unattended output at the end, Light/s', ...names.map((n) => num(E.output(cfg, logs[n].state)))],
  ['Places revealed', ...names.map((n) => logs[n].state.revealed.length)],
  ['Sources owned (1 to 6)', ...names.map((n) => logs[n].state.owned.slice(0, 6).join(', '))],
]);
writeFileSync(new URL('report.md', out), `# Before Dawn: simulation report\n\nGenerated by \`node sim/before-dawn/run.mjs\`. Do not edit.\n\n${rows.length} checks, ${failed.length} failed, ${targetsMissed.length} median targets missed.\n\n${summary}\n\n${thresholds}\n\n## Unattended output (Light per second, bar on a logarithmic scale)\n\n${['active', 'optimizer'].map((n) => `### ${n}\n\n\`\`\`text\n${chart(logs[n])}\n\`\`\``).join('\n\n')}\n`);

// ---------- GDD tables ----------
const pct = (x) => `${x > 0 ? '+' : '-'}${num(Math.abs(x) * 100)}%`; const mul = (v) => pct(v - 1);
const ruleText = (p) => ({ output: (v) => `All sources ${mul(v)}`, cost: (v) => `Sources cost ${mul(v)}`, beam: (v) => `Beam ${mul(v)}`, dial: (v) => `Dial bonus +${v}`, away: (v) => `Output while away ${pct(v)}` });
const upgrades = E.upgradeList(cfg);
const family = (f) => ({ works: 'Works', thrift: 'Thrift', lens: 'Lens', nightShift: 'Night Shift', hands: 'Hands', key: 'Key place' })[f] ?? f;
const over = (v) => `divided by ${num(1 / v)}`;
const ruleOf = (r) => Object.entries(r).map(([k, v]) => ({ output: `Output x${v}`, cost: `Prices ${over(v)}`, beam: `Beam x${v}`, awayGlow: `Light earned while away counts x${v} for Afterglow`, tuneCost: `Prices ${over(v)} while in tune` })[k]).join(', ');
const keyText = { engineRoom: 'Ends act 2, unlocks the Change of Course', observatory: 'Shows the horizon', horizon: 'Dawn: the last choice' };
const blocks = {
  sources: table(['#', 'Source', 'Price of the first', 'Output each, Light/s', 'On sale when the run has earned'], cfg.sources.map((g, i) => [i + 1, g.name, num(g.baseCost), num(g.output), i ? num(cfg.openAt * g.baseCost) : 'Start'])),
  sourceUpgrades: table(['Source', ...cfg.sourceUpgrades.needs.map((n) => `At ${n}`)], cfg.sources.map((g, i) => [g.name, ...upgrades.filter((u) => u.kind === 'source' && u.source === i).map((u) => num(u.cost))])),
  otherUpgrades: table(['Upgrade', 'Price', 'Effect', 'Appears when'], [
    ...upgrades.filter((u) => u.kind === 'favour').map((u) => [u.name, num(u.cost), `${cfg.sources[u.source].name} +${num(cfg.favour.perUnit * 100)}% for each ${cfg.sources[u.from].name}`, `${cfg.favour.residentAt} of both`]),
    ...upgrades.filter((u) => u.kind === 'crank').map((u) => [u.name, num(u.cost), `Crank x${u.mult}`, `${u.needs.owned} ${cfg.sources[u.needs.source].name}s`]),
    ...upgrades.filter((u) => u.kind === 'lens').map((u) => [u.name, num(u.cost), `Beam x${u.mult}`, `${u.needsPlaces} places revealed`]),
  ]),
  places: table(['Place', 'Family', 'Exposure', 'Rule', 'Can be aimed at'], cfg.places.filter((p) => p.act === 1).map((p) => [p.name, family(p.family), num(p.exposure), Object.entries(p.rule).map(([k, v]) => ruleText(p)[k](v)).join(', ') || 'Ends act 1, unlocks the Blackout', p.needsPlaces ? `After ${p.needsPlaces} place${p.needsPlaces > 1 ? 's' : ''}` : 'When the Beam turns on'])),
  constants: table(['Constant', 'Value', 'Meaning'], [
    ['`tick`', `${cfg.tick} s`, 'Fixed step while the game is open'],
    ['`meterShare` (m)', num(cfg.meterShare), 'Share of all Light taken by the Meter'],
    ['`growth` (r)', num(cfg.growth), 'Price growth for each unit owned'],
    ['`openAt`', num(cfg.openAt), 'A source goes on sale at this multiple of its price, in Light earned'],
    ['`milestones`', `x${cfg.milestones.mult} at ${cfg.milestones.at.join(', ')}`, 'Automatic multiplier of a source'],
    ['`sourceUpgrades.priceUnits`', num(cfg.sourceUpgrades.priceUnits), 'Price of an upgrade, in units of that source at that point'],
    ['`sourceUpgrades.mult`', `x${cfg.sourceUpgrades.mult}`, 'Effect of a source upgrade'],
    ['`favour.perUnit` (f)', num(cfg.favour.perUnit), 'Bonus for each unit of the linked source'],
    ['`favour.priceUnits` (favourUnits)', num(cfg.favour.priceUnits), 'Price of a favour, in units of the source it strengthens'],
    ['`favour.residentAt`', cfg.favour.residentAt, 'Units of both sources needed'],
    ['`crank.perTurn`', num(cfg.crank.perTurn), 'Light for each turn, before the Meter'],
    ['`crank.holdRate`, `maxRate`', `${cfg.crank.holdRate}, ${cfg.crank.maxRate}`, 'Turns per second when held, and at most'],
    ['`dial.bonus`', num(cfg.dial.bonus), 'Extra output in tune: x(1 + bonus)'],
    ['`dial.hold`', `${cfg.dial.hold.join(', ')} s`, 'Time in tune after a tap, in acts 1, 2, 3'],
    ['`dial.cap`', num(cfg.dial.cap), 'Most that places can add to the Dial bonus, so that A1 holds'],
    ['`bulk.totalSources`', cfg.bulk.totalSources, 'Sources owned that unlock x10 and Max'],
    ['`offline.efficiency`', num(cfg.offline.efficiency), 'Output while away / unattended output'],
    ['`offline.awayCap`', num(cfg.offline.awayCap), 'Most output that all Night Shift bonuses can add'],
    ['`offline.capSeconds`', `${cfg.offline.capSeconds / 3600} h`, 'Longest absence that counts'],
    ['`beam.exponent`', num(cfg.beam.exponent), 'Exposure per second = scale x output^exponent'],
    ['`beam.scale`', num(cfg.beam.scale), 'As above'],
    ['`beam.choices`', cfg.beam.choices, 'Most outlines shown at once'],
    ['`unlocks.meter`, `dial`, `beam`', [cfg.unlocks.meter, cfg.unlocks.dial, cfg.unlocks.beam].map(num).join('; '), 'Light earned that shows each one, first run only'],
    ['`resident.at`', cfg.resident.at.join(', '), 'Units of a source that bring the next part of its resident\'s story'],
  ]),
  firstRun: summary,
  thresholds,
  laterPlaces: table(['#', 'Place', 'Act', 'Family', 'Exposure', 'Rule while kept lit', 'Can be aimed at'], cfg.places.filter((p) => p.act > 1).map((p, i) => [p.ending ? 'End' : i + 7, p.name, p.act, family(p.family), num(p.exposure), ruleOf(p.rule) || keyText[p.id], `After ${p.needsPlaces} places${p.needsCourses ? ` and ${p.needsCourses} Changes of Course` : ''}`])),
  promises: table(['Promise', 'Price, Afterglow', 'Effect until the next Change of Course'], cfg.blackout.promises.map((p) => [p.name, p.cost, p.start ? `Each run starts with ${p.start.map((k, i) => `${k} ${cfg.sources[i].name}s`).join(', ')}` : p.slots ? `+${p.slots} Kept Light` : `Residents buy the ${p.autoSources} cheapest sources. Offered in act 2 only: in act 3 residents buy anyway`])),
  headings: table(['Heading', 'Rule for the whole course'], cfg.course.headings.map((h) => [h.name, ruleOf(h.rule)])),
  prestigeConstants: table(['Constant', 'Value', 'Meaning'], [
    ['`blackout.glow.base`', cfg.blackout.glow.base, 'Afterglow of a run that counts exactly the reference'],
    ['`blackout.glow.reference`', cfg.blackout.glow.reference.map(num).join('; '), 'Light that gives the base, before the first Change of Course and after the 1st, 2nd and 3rd'],
    ['`blackout.glow.exponent`', cfg.blackout.glow.exponent, 'Sublinear exponent of Afterglow'],
    ['`blackout.perGlow`', cfg.blackout.perGlow, 'Output bonus for each Afterglow earned in the course'],
    ['`blackout.interval`', `${cfg.blackout.interval / 3600} h`, 'Shortest run before another Blackout. The very first one does not wait'],
    ['`blackout.keptLights`', cfg.blackout.keptLights, 'Kept Lights after the first Blackout'],
    ['`course.slots`', cfg.course.slots.join(', '), 'Kept Lights added by the 1st, 2nd and 3rd Change of Course'],
    ['`course.needsPlaces`', `Engine Room; ${cfg.course.needsPlaces.slice(1).join('; ')}`, 'Place or places revealed that unlock the 1st, 2nd and 3rd Change of Course'],
    ['`course.opens`', cfg.course.opens.join(', '), 'Sources available after each one'],
    ['`course.headway.base`', num(cfg.course.headway.base), 'Headway of a course that feeds exactly the reference'],
    ['`course.headway.reference`', num(cfg.course.headway.reference), 'Light fed to the engines that gives the base'],
    ['`course.headway.exponent`', cfg.course.headway.exponent, 'Sublinear exponent of Headway'],
    ['`course.perHeadway`', cfg.course.perHeadway, 'Output bonus for each Headway'],
    ['`course.lever`', cfg.course.lever.map((x) => `${x * 100}%`).join(', '), 'Shares of Light the engines can take'],
    ['`auto.factor`', cfg.auto.factor, 'Residents buy a unit when the Light held is this many times its price'],
    ['`auto.exceptLast`', cfg.auto.exceptLast, 'Dearest sources that residents never buy in act 3'],
    ['`letters.quiet`', `${cfg.letters.quiet / 60} min`, 'Time online without a fragment before a waiting letter arrives'],
    ['`letters.away`', `${cfg.letters.away / 3600} h`, 'Absence after which a waiting letter arrives at once'],
  ]),
  resets: table(['Reset', 'Day', 'Places', 'Permanent multiplier after / before', 'Previous peak, Light/s', 'Time it took', 'Time to be back there'], games.active.resets.map((r) => [`${r.kind === 'blackout' ? 'Blackout' : '**Change of Course**'} ${r.n}`, (r.t / DAY).toFixed(2), r.places, `x${num(r.M)}`, num(r.peak), clock(r.took), r.back === null ? 'not before the next reset' : clock(r.back)])),
  journey: table(['', 'Active', 'Optimizer', 'Idle'], [
    ...[1, 2, 3].map((k) => [`Change of Course ${k}, day`, ...names.map((n) => (games[n].resets.find((r) => r.kind === 'course' && r.n === k).t / DAY).toFixed(1))]),
    ['**Dawn, day**', ...names.map((n) => `**${(games[n].dawn.t / DAY).toFixed(1)}**`)],
    ['Time online until Dawn', ...names.map((n) => clock(games[n].dawn.online))],
    ['Blackouts', ...names.map((n) => games[n].resets.filter((r) => r.kind === 'blackout').length)],
    ['Purchases', ...names.map((n) => num(games[n].purchases.length))],
    ['Fragments read by Dawn', ...names.map((n) => games[n].state.told.length)],
    ['Headway at Dawn', ...names.map((n) => num(games[n].state.headway))],
    ['Largest number reached', ...names.map((n) => num(games[n].largest))],
  ]),
  strategies: table(['Choice', 'Alternative', 'Active finishes on day', 'Idle finishes on day'], raced.map((x) => [x.choice, family(x.name), x.active.toFixed(1), x.idle.toFixed(1)])),
};
const gdd = new URL('../../docs/gdd/before-dawn.md', here);
if (existsSync(gdd)) {
  let text = readFileSync(gdd, 'utf8');
  for (const [id, body] of Object.entries(blocks)) text = text.replace(new RegExp(`<!-- BEGIN ${id} -->\\n[\\s\\S]*?<!-- END ${id} -->`), () => `<!-- BEGIN ${id} -->\n${body}\n<!-- END ${id} -->`);
  writeFileSync(gdd, text);
}

console.log(summary.replaceAll('|', ' ')); console.log();
for (const x of rows) if (!x.pass || x.near) console.log(`${verdict(x).toUpperCase().padEnd(17)} ${x.id.padEnd(7)} ${x.profile.padEnd(10)} ${x.what}: ${num(x.value)} ${x.unit} (${limits(x)})`);
console.log(`\n${rows.length} checks, ${failed.length} failed, ${targetsMissed.length} median targets missed.`);
process.exitCode = failed.length ? 1 : 0;
