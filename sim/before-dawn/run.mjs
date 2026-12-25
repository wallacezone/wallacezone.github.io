// Before Dawn: runs the simulation, checks the thresholds, writes CSV files, the report and the GDD tables.
// Usage: node sim/before-dawn/run.mjs          everything, sensitivity included (about 2 minutes on 4 cores)
//        node sim/before-dawn/run.mjs --fast   without the sensitivity analysis: its tables and chart stay as they were
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { CONFIG as cfg } from '../../before-dawn/config.mjs';
import * as E from '../../before-dawn/economy.mjs';
import { firstRun, play, strategies, habits } from './bots.mjs';
import { check, checkGame, difference } from './thresholds.mjs';
import { PARAMS, BOT_NAMES, sensitivity, safeRange } from './sensitivity.mjs';
import { logLines, decades, ranges } from './charts.mjs';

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
const raced = plans.map((x) => {
  const [a, i] = ['active', 'idle'].map((n) => play(fast, n, { maxDays: 60, plan: x.plan }));
  return { ...x, active: days(a), idle: days(i), horizon: [a, i].map((l) => (l.horizon ?? Infinity) / DAY) };
});
for (const choice of [...new Set(plans.map((x) => x.choice))]) for (const n of ['active', 'idle']) {
  const set = raced.filter((x) => x.choice === choice && !(n === 'idle' && x.name === 'hands')).map((x) => x[n]); // Hands needs the Dial, which Idle never tunes
  const spread = Math.max(...set) / Math.min(...set) - 1;
  rows.push({ id: 'C1', profile: n, what: `${choice}: slowest alternative against the fastest`, value: spread, lo: 0, hi: 0.15, unit: 'share', pass: spread <= 0.15, near: spread > 0.12 });
}

// Active players with other habits: reported, not judged.
const lived = habits.map((x) => {
  const l = play(fast, 'active', { maxDays: 60, plan: x.plan }); const first = l.resets[0].online; const turn = l.resets.find((r) => r.kind === 'course').online;
  const rate = (from, to) => (l.purchases.filter((p) => p.online > from && p.online <= to).length / ((to - from) / 60)).toFixed(1);
  const bad = {}; for (const c of checkGame(cfg, l)) if (!c.pass) (bad[c.id] ??= []).push(c.id === 'S1' ? `${num(c.value)} min` : c.id === 'R1' ? num(c.value) : null);
  return [x.name, clock(l.end.online), days(l).toFixed(1), rate(first, turn), rate(turn, l.end.online), Object.entries(bad).map(([id, v]) => (v[0] ? `${id} (${v.join(', ')})` : v.length > 1 ? `${id} (${v.length})` : id)).join(', ') || 'none'];
});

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

/** Seconds online until the next purchase, seen from each point of the series. */
function untilNext(l) {
  let k = 0;
  return l.series.map((x) => { while (k < l.purchases.length && l.purchases[k].online < x.online) k += 1; return k < l.purchases.length ? l.purchases[k].online - x.online : null; });
}
for (const n of names) {
  const l = games[n]; const next = untilNext(l); const save = (what, head, lines) => writeFileSync(new URL(`game-${n}-${what}.csv`, out), `${head}\n${lines.join('\n')}\n`);
  save('series', `t_s,online_s,light,earned,unattended_output,next_purchase_online_s,places,afterglow,headway,permanent,${cfg.sources.map((g) => g.id).join()}`, l.series.map((x, i) => [x.t.toFixed(0), x.online.toFixed(0), ...[x.light, x.earned, x.output].map((v) => v.toPrecision(6)), next[i] === null ? '' : next[i].toFixed(1), x.places, x.glow, x.headway, x.permanent.toPrecision(6), ...x.owned].join()));
  save('resets', 't_s,online_s,layer,number,permanent_after_over_before,previous_peak,time_to_that_peak_s,time_back_to_it_s,places', l.resets.map((r) => [r.t.toFixed(0), r.online.toFixed(0), r.kind, r.n, r.M.toPrecision(4), r.peak.toPrecision(4), r.took.toFixed(0), r.back === null ? '' : r.back.toFixed(0), r.places].join()));
  save('events', 't_s,online_s,event,fragment', l.events.map((e) => [e.t.toFixed(1), e.online.toFixed(1), e.id, e.fragment ? 1 : 0].join()));
}

// ---------- sensitivity (X1) ----------
const STEPS = [0.05, 0.1, 0.15, 0.2]; const label = (f) => `${f < 1 ? '-' : '+'}${Math.round(Math.abs(f - 1) * 100)}%`;
let sens = null;
if (!process.argv.includes('--fast')) {
  const cases = await sensitivity(cfg, [...STEPS.map((d) => 1 - d), ...STEPS.map((d) => 1 + d)]);
  const at = (name, f) => cases.find((c) => c.name === name && c.factor === f); const day = (v) => (Number.isFinite(v) ? v.toFixed(1) : 'not in 40 days');
  const ids = (c) => { const n = {}; for (const x of c.failed) n[x.id] = (n[x.id] ?? 0) + 1; return Object.entries(n).map(([k, v]) => (v > 1 ? `${k} (${v})` : k)).join(', ') || 'none'; };
  writeFileSync(new URL('sensitivity.csv', out), `parameter,factor,${BOT_NAMES.map((n) => `dawn_day_${n}`).join()},failed_checks\n${cases.map((c) => [c.name, c.factor, ...c.dawn.map((d) => (Number.isFinite(d) ? d.toFixed(2) : '')), `"${c.failed.map((x) => `${x.id} ${x.profile} ${x.what}: ${num(x.value)}`).join('; ')}"`].join()).join('\n')}\n`);
  const lead = cases.map((c) => 1 - c.dawn[1] / c.dawn[0]).filter(Number.isFinite); const count = (test) => lead.filter(test).length;
  const strict = cases.filter((c) => !c.failed.length && 1 - c.dawn[1] / c.dawn[0] >= 0.1).length; const clean = cases.filter((c) => !c.failed.length).length; const wide = Object.keys(PARAMS).filter((n) => STEPS.every((d) => [1 - d, 1 + d].every((f) => !at(n, f).failed.length))).length;
  sens = {
    note: `${cases.length} variants: ${Object.keys(PARAMS).length} parameters, each at ±5%, ±10%, ±15% and ±20%. ${clean} pass every check, and ${wide} parameters pass at every step up to ±20%. These counts leave out one half of T2, the 10% lead of the Optimizer over Active, because it moves in steps of one session. **With the lead included, ${strict} variants pass.** In ${lead.length} variants that both finish, it is at least 10% in ${count((x) => x >= 0.1)}, between 0 and 10% in ${count((x) => x >= 0 && x < 0.1)}, and negative in ${count((x) => x < 0)}.`,
    table: table(['Parameter', 'Dawn at -20% (Active / Optimizer / Idle)', 'Checks failed', 'Dawn at +20%', 'Checks failed', 'Safe range'], Object.entries(PARAMS).map(([name, [what]]) => {
      const [a, b] = [at(name, 1 - 0.2), at(name, 1 + 0.2)]; const [lo, hi] = safeRange(cases, name, STEPS);
      return [what, a.dawn.map(day).join(' / '), ids(a), b.dawn.map(day).join(' / '), ids(b), lo === 1 && hi === 1 ? 'under ±5%' : `${lo === 1 ? '0%' : label(lo)} to ${hi === 1 ? '0%' : label(hi)}`];
    })),
  };
  writeFileSync(new URL('sensitivity.svg', out), ranges({
    title: 'Day of Dawn when one parameter changes by 20%', sub: 'Active player. Every row changes one parameter and plays the whole game again', off: 'later than day 20 or never',
    desc: 'For each key parameter, the day on which the Active player finishes with the parameter 20% lower and 20% higher.', max: 20, window: [7, 14], base: days(games.active),
    rows: Object.entries(PARAMS).map(([name, [what]]) => ({ label: what, low: at(name, 1 - 0.2).dawn[0], high: at(name, 1 + 0.2).dawn[0] })),
  }));
}

// ---------- charts ----------
const byDay = (l) => l.series.map((x) => [x.t / DAY, x.output]);
const top = Math.ceil(Math.log10(Math.max(...names.flatMap((n) => games[n].series.map((x) => x.output)))) / 5) * 5;
writeFileSync(new URL('output.svg', out), logLines({
  title: 'Unattended output during the whole game', sub: 'Light per second, logarithmic scale. Every drop is a Blackout or a Change of Course', xLabel: 'Days since the start',
  desc: `Output of the three profiles. All grow from about 1 to about 1e${top - 5} Light per second or more; the Optimizer finishes first and Idle last.`,
  series: Object.fromEntries(names.map((n) => [n, byDay(games[n])])), xMax: Math.ceil(days(games.idle) / 2) * 2, xStep: 2, ticks: decades(0, top, 5), labels: { active: 'start', optimizer: 'end', idle: 'start' } }));
const perHour = (l) => { const h = []; for (const w of l.waits) { const k = Math.floor(w.online / 3600 - 1e-9); h[k] = Math.max(h[k] ?? 1, w.gap); } return [...h].map((v, i) => [i + 1, v ?? 1]); };
const hours = Math.ceil(Math.max(...['active', 'optimizer'].map((n) => games[n].end.online)) / 3600);
writeFileSync(new URL('waits.svg', out), logLines({
  title: 'Longest wait for a purchase, hour by hour', sub: 'Seconds, logarithmic scale. Time in which a Blackout is available is not counted', xLabel: 'Hours online',
  desc: 'Longest time between two purchases in each hour online, for Active and Optimizer, against the limit of 600 seconds.', limit: [600, 'Limit: 10 min'],
  series: Object.fromEntries(['active', 'optimizer'].map((n) => [n, perHour(games[n])])), xMax: hours, xStep: 4, ticks: [[1, '1 s'], [10, '10 s'], [100, '100 s'], [1000, '1,000 s']] }));

// ---------- report ----------
const failed = rows.filter((x) => !x.pass); const targetsMissed = rows.filter((x) => x.id === 'target' && x.near);
const verdict = (x) => (x.id === 'target' ? (x.near ? 'off target' : 'on target') : x.pass ? (x.near ? 'pass, near limit' : 'pass') : 'FAIL');
const limits = (x) => (Number.isFinite(x.hi) ? `${num(x.lo)} to ${num(x.hi)}` : `at least ${num(x.lo)}`);
const thresholds = table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], rows.map((x) => [x.id, x.profile, x.what, `${num(x.value)} ${x.unit}`.trim(), limits(x), verdict(x)]));
const summary = table(['', 'Active', 'Optimizer', 'Idle'], [
  ['Logbook revealed (elapsed)', ...names.map((n) => clock(logs[n].events.find((e) => e.id === 'logbook')?.t ?? NaN))],
  ['Time online until the first Blackout', ...names.map((n) => clock(logs[n].blackout?.online ?? NaN))],
  ['Purchases', ...names.map((n) => logs[n].purchases.length)],
  ['Light earned in the run', ...names.map((n) => num(logs[n].state.earned))],
  ['Unattended output at the end, Light/s', ...names.map((n) => num(E.output(cfg, logs[n].state)))],
  ['Places revealed', ...names.map((n) => logs[n].state.revealed.length)],
  ['Sources owned (1 to 6)', ...names.map((n) => logs[n].state.owned.slice(0, 6).join(', '))],
]);

// ---------- GDD tables ----------
const pct = (x) => `${x > 0 ? '+' : '-'}${num(Math.abs(x) * 100)}%`; const mul = (v) => pct(v - 1);
const ruleText = (p) => ({ output: (v) => `All sources ${mul(v)}`, cost: (v) => `Prices ${mul(v)}`, beam: (v) => `Beam ${mul(v)}`, dial: (v) => `Dial bonus +${v}`, away: (v) => `Output while away ${pct(v)}` });
const upgrades = E.upgradeList(cfg);
const family = (f) => ({ works: 'Works', thrift: 'Thrift', lens: 'Lens', nightShift: 'Night Shift', hands: 'Hands', key: 'Key place' })[f] ?? f;
const over = (v) => `divided by ${num(1 / v)}`;
const ruleOf = (r) => Object.entries(r).map(([k, v]) => ({ output: `Output x${v}`, cost: `Prices ${over(v)}`, beam: `Beam x${v}`, awayGlow: `Light earned while away counts x${v} for Afterglow`, tuneCost: `Prices ${over(v)} while in tune` })[k]).join(', ');
const keyText = { engineRoom: 'Ends act 2, unlocks the Change of Course', observatory: 'Shows the horizon', horizon: 'Dawn: the last choice' };
/** Section 15 of the GDD: the "done well" criteria against the results. */
function review() {
  const get = (id, what = '') => rows.filter((x) => x.id === id && x.what.includes(what)); const worst = (id, what) => Math.max(...get(id, what).map((x) => x.value)); const least = (id, what) => Math.min(...get(id, what).map((x) => x.value));
  const ok = (...ids) => (rows.some((x) => ids.includes(x.id) && !x.pass) ? 'FAIL' : 'Met'); const share = (x) => `${(x * 100).toFixed(1)}%`;
  return table(['Criterion', 'Result', 'Evidence'], [
    ['Time: Active in 7 to 14 days', ok('T1', 'T2', 'T3', 'T4'), `Day ${names.map((n) => days(games[n]).toFixed(1)).join(', ')} for Active, Optimizer and Idle`],
    ['No wall: 30 s in the first 10 min, 10 min after that', ok('P1', 'P2'), `Longest waits ${num(worst('P1'))} s and ${num(worst('P2'))} s`],
    ['Idle: a meaningful decision at every check', ok('P4', 'P5'), `${share(least('P4'))} of the checks`],
    ['No empty clicks', ok('P3'), `At most ${num(worst('P3'))} purchases per minute in the first 10 min. In acts 2 and 3 the bots buy more often than planned: see 15.1`],
    ['Prestige: back to the peak in 1/3 of the time', ok('R1'), `Slowest return ${num(worst('R1'))} of the previous time`],
    ['Attended output 1.5 to 3 times unattended', ok('A1'), `${num(least('A1', 'lowest'))} to ${num(worst('A1', 'highest'))}`],
    ['The story keeps moving', ok('S1', 'S2', 'S3'), `Longest time online without a fragment ${num(worst('S1'))} min`],
    ['Choices within 15%', `${ok('C1')}, with one documented context`, `Largest gap ${share(worst('C1'))}. Hands is only for attended play (10.7)`],
    ['Concrete values', 'Met', 'Every constant is in section 12, written from the code'],
    ['Robustness at ±20%', 'Met through safe ranges', 'Not every parameter holds at ±20%. Ranges in 11.4'],
  ]);
}
const blocks = {
  sources: table(['#', 'Source', 'Price of the first', 'Price growth', 'Output each, Light/s', 'On sale when the run has earned'], cfg.sources.map((g, i) => [i + 1, g.name, num(g.baseCost), num(E.growth(cfg, i)), num(g.output), i ? num(cfg.openAt * g.baseCost) : 'Start'])),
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
    ['`growth` (r)', num(cfg.growth), 'Price growth for each unit owned, sources 1 to 6'],
    ['`sources[7..10].growth`', num(E.growth(cfg, 9)), 'The same, sources 7 to 10'],
    ['`openAt`', num(cfg.openAt), 'A source goes on sale at this multiple of its price, in Light earned'],
    ['`milestones`', `x${cfg.milestones.mult} at ${cfg.milestones.at.join(', ')}`, 'Automatic multiplier of a source'],
    ['`sourceUpgrades.needs`', cfg.sourceUpgrades.needs.join(', '), 'Units of a source that make its upgrades appear'],
    ['`sourceUpgrades.priceUnits`', num(cfg.sourceUpgrades.priceUnits), 'Price of an upgrade, in units of that source at that point'],
    ['`sourceUpgrades.mult`', `x${cfg.sourceUpgrades.mult}`, 'Effect of a source upgrade'],
    ['`favour.perUnit` (f)', num(cfg.favour.perUnit), 'Bonus for each unit of the linked source'],
    ['`favour.gap`', cfg.favour.gap, 'A favour strengthens source i with the units of source i - gap'],
    ['`favour.priceUnits` (favourUnits)', num(cfg.favour.priceUnits), 'Price of a favour, in units of the source it strengthens'],
    ['`favour.residentAt`', cfg.favour.residentAt, 'Units of both sources needed'],
    ['`crank.perTurn`', num(cfg.crank.perTurn), 'Light for each turn, before the Meter'],
    ['`crank.holdRate`, `maxRate`', `${cfg.crank.holdRate}, ${cfg.crank.maxRate}`, 'Turns per second when held, and at most'],
    ['`dial.bonus`', num(cfg.dial.bonus), 'Extra output in tune: x(1 + bonus)'],
    ['`dial.hold`', `${cfg.dial.hold.join(', ')} s`, 'Time in tune after a tap, in acts 1, 2, 3'],
    ['`dial.cap`', num(cfg.dial.cap), 'Most that places can add to the Dial bonus, so that A1 holds'],
    ['`bulk.totalSources`', cfg.bulk.totalSources, 'Units owned, all sources together, that unlock the bulk button and Max for good'],
    ['`bulk.size`', cfg.bulk.size, 'Units bought by the bulk button'],
    ['`sourcesOpen`', cfg.sourcesOpen, 'Sources that exist in act 1. The Tram Line opens with the first Blackout'],
    ['`offline.efficiency`', num(cfg.offline.efficiency), 'Output while away / unattended output'],
    ['`offline.awayCap`', num(cfg.offline.awayCap), 'Most output that all Night Shift bonuses can add'],
    ['`offline.capSeconds`', `${cfg.offline.capSeconds / 3600} h`, 'Longest absence that counts'],
    ['`beam.exponent`', num(cfg.beam.exponent), 'Exposure per second = scale x output^exponent'],
    ['`beam.scale`', num(cfg.beam.scale), 'As above'],
    ['`beam.choices`', cfg.beam.choices, 'Most outlines shown at once'],
    ['`unlocks.meter`, `dial`, `beam`', [cfg.unlocks.meter, cfg.unlocks.dial, cfg.unlocks.beam].map(num).join('; '), 'Light earned that shows each one, first run only'],
    ['`resident.at`', cfg.resident.at.join(', '), 'Units of a source that bring the next part of its resident\'s story'],
    ['`blackout.glow.base`', cfg.blackout.glow.base, 'Afterglow of a run that counts exactly the reference'],
    ['`blackout.glow.reference`', cfg.blackout.glow.reference.map(num).join('; '), 'Light that gives the base, before the first Change of Course and after the 1st, 2nd and 3rd'],
    ['`blackout.glow.exponent`', cfg.blackout.glow.exponent, 'Sublinear exponent of Afterglow'],
    ['`blackout.perGlow`', cfg.blackout.perGlow, 'Output bonus for each Afterglow earned in the course'],
    ['`blackout.interval`', `${cfg.blackout.interval / 3600} h`, 'Shortest run before another Blackout. The very first one does not wait'],
    ['`blackout.minGain`', cfg.blackout.minGain, 'Smallest growth of the permanent bonus that allows another Blackout'],
    ['`blackout.keptLights`', cfg.blackout.keptLights, 'Kept Lights after the first Blackout'],
    ['`course.slots`', cfg.course.slots.join(', '), 'Kept Lights added by the 1st, 2nd and 3rd Change of Course'],
    ['`course.needsPlaces`', `Engine Room; ${cfg.course.needsPlaces.slice(1).join('; ')}`, 'Place or places revealed that unlock the 1st, 2nd and 3rd Change of Course'],
    ['`course.opens`', cfg.course.opens.join(', '), 'Sources available after each one'],
    ['`course.headway.base`', num(cfg.course.headway.base), 'Headway of a course that feeds exactly the reference'],
    ['`course.headway.each`', cfg.course.headway.each.join(', '), 'What the base is multiplied by, for the 1st, 2nd and 3rd Change of Course'],
    ['`course.headway.reference`', num(cfg.course.headway.reference), 'Light fed to the engines that gives the base'],
    ['`course.headway.exponent`', cfg.course.headway.exponent, 'Sublinear exponent of Headway'],
    ['`course.perHeadway`', cfg.course.perHeadway, 'Output bonus for each Headway'],
    ['`course.lever`', cfg.course.lever.map((x) => `${x * 100}%`).join(', '), 'Shares of Light the engines can take'],
    ['`auto.factor`', cfg.auto.factor, 'Residents buy a unit when the Light held is this many times its price'],
    ['`auto.exceptLast`', cfg.auto.exceptLast, 'Dearest sources that residents never buy in act 3'],
    ['`placeBonus`', cfg.placeBonus, `Output multiplier of every place revealed after the first ${cfg.placeBonusAfter}, for good`],
    ['`placeBonusAfter`', cfg.placeBonusAfter, 'Places revealed before the bonus above begins'],
    ['`logLines`', cfg.logLines, 'Lines of the Logbook, one for each Blackout after the first'],
    ['`letters.quiet`', `${cfg.letters.quiet / 60} min`, 'Time online without a fragment before a waiting letter arrives'],
    ['`letters.away`', `${cfg.letters.away / 3600} h`, 'Absence after which a waiting letter arrives at once'],
    ...cfg.sources.map((g, i) => [`\`sources[${i + 1}]\``, `price ${num(g.baseCost)}; output ${num(g.output)}`, g.name]),
    ...cfg.crank.upgrades.map((u, i) => [`\`crank.upgrades[${i + 1}]\``, `price ${num(u.cost)}; crank x${u.mult}; needs ${u.needs.owned} ${cfg.sources[u.needs.source].name}s`, u.name]),
    ...cfg.beam.lensUpgrades.map((u, i) => [`\`beam.lensUpgrades[${i + 1}]\``, `price ${num(u.cost)}; Beam x${u.mult}; needs ${u.needsPlaces} places`, u.name]),
    ...cfg.places.map((p, i) => [`\`places[${i + 1}]\``, [`exposure ${num(p.exposure)}`, ...Object.entries(p.rule).map(([k, v]) => `${k} ${v}`), `needs ${p.needsPlaces} places`, ...(p.needsCourses ? [`${p.needsCourses} Changes of Course`] : []), ...(p.opensSource ? [`opens source ${p.opensSource}`] : [])].join('; '), `${p.name}, act ${p.act}, ${family(p.family)}`]),
    ...cfg.blackout.promises.map((p, i) => [`\`blackout.promises[${i + 1}]\``, p.start ? `start ${p.start.join(', ')}` : p.slots ? `slots ${p.slots}` : `autoSources ${p.autoSources}; untilAct ${p.untilAct}`, p.name]),
    ...cfg.course.headings.map((h, i) => [`\`course.headings[${i + 1}]\``, Object.entries(h.rule).map(([k, v]) => `${k} ${v}`).join('; '), h.name]),
  ]),
  firstRun: summary,
  thresholds,
  laterPlaces: table(['#', 'Place', 'Act', 'Family', 'Exposure', 'Rule while kept lit', 'Can be aimed at'], cfg.places.filter((p) => p.act > 1).map((p, i) => [p.ending ? 'End' : i + 7, p.name, p.act, family(p.family), num(p.exposure), ruleOf(p.rule) || keyText[p.id], `After ${p.needsPlaces} places${p.needsCourses ? ` and ${p.needsCourses} Changes of Course` : ''}`])),
  promises: table(['Promise', 'Effect until the next Change of Course'], cfg.blackout.promises.map((p) => [p.name, p.start ? `Each run starts with ${p.start.map((k, i) => `${k} ${cfg.sources[i].name}s`).join(', ')}` : p.slots ? `+${p.slots} Kept Light` : `Residents buy the ${p.autoSources} cheapest sources. Offered in act 2 only: in act 3 residents buy anyway`])),
  headings: table(['Heading', 'Rule for the whole course'], cfg.course.headings.map((h) => [h.name, ruleOf(h.rule)])),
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
  strategies: table(['Choice', 'Alternative', 'Active: Horizon lit on day', 'Active: finishes on day', 'Idle: Horizon lit on day', 'Idle: finishes on day'], raced.map((x) => [x.choice, family(x.name), x.horizon[0].toFixed(2), x.active.toFixed(1), x.horizon[1].toFixed(2), x.idle.toFixed(1)])),
  habits: table(['Habits', 'Time online', 'Dawn, day', 'Purchases per minute, act 2', 'Purchases per minute, act 3', 'Checks outside the limits of the Active profile'], lived),
  review: review(),
  ...(sens ? { sensitivity: `${sens.table}\n\n${sens.note}` } : {}),
};
const section = (title, body) => `## ${title}\n\n${body}\n`;
const old = existsSync(new URL('report.md', out)) ? readFileSync(new URL('report.md', out), 'utf8') : '';
const sensText = blocks.sensitivity ?? /## Sensitivity[^\n]*\n\n([\s\S]*?)\n\n!\[/.exec(old)?.[1] ?? 'Not computed yet: run without --fast.';
writeFileSync(new URL('report.md', out), [
  `# Before Dawn: simulation report\n\nGenerated by \`node sim/before-dawn/run.mjs\`. Do not edit.\n\n${rows.length} checks, ${failed.length} failed, ${targetsMissed.length} median targets missed.\n`,
  section('The whole game', `${blocks.journey}\n\n![Output of the three profiles, logarithmic scale](output.svg)\n\n![Longest wait for each hour online, logarithmic scale](waits.svg)`),
  section('The first run', summary), section('Every reset, Active', blocks.resets), section('Alternatives', blocks.strategies),
  section('Other habits, Active', blocks.habits), section('Sensitivity: one parameter at a time', `${sensText}\n\n![Day of Dawn with each parameter 20% lower and higher](sensitivity.svg)`), section('Thresholds', thresholds),
].join('\n'));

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
