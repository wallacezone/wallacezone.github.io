// Night Exchange: the single table of constants of the GDD (section 10.7). A test checks that no value of config.mjs is missing.
import { entryPrice } from './economy.mjs';
import { num, pct } from './format.mjs';

const span = (s) => (s < 60 ? `${s} s` : s < 3600 ? `${s / 60} min` : s % 3600 ? `${Math.floor(s / 3600)} h ${(s % 3600) / 60} min` : `${s / 3600} h`);
const three = (o, key, show) => ['brief', 'steady', 'long'].map((k) => show(o[k][key])).join(', ');
/** Rows: [names of the values in config.mjs, value, meaning]. A name ending in `.*` covers everything below it. */
export function constants(c) {
  const row = (...r) => r; const list = (o) => Object.entries(o).filter(([k]) => k !== 'id' && k !== 'name');
  const shown = { output: (v) => `output x${v}`, growth: (v) => `speed of Lines x${v}`, ceiling: (v) => `ceilings x${v}`, seniority: (v) => `Seniority x${v}`, names: (v) => `Names x${v}` };
  return [
    row(['tick'], `${c.tick} s`, 'Fixed step while the game is open'),
    row(['growth'], c.growth, '`r`, price growth for each unit owned'),
    row(['bulk.pieces', 'bulk.size'], `${c.bulk.pieces}, x${c.bulk.size}`, 'Equipment owned in all that unlocks x10 and Max; size of a block'),
    row(['milestones.at', 'milestones.mult'], `${c.milestones.at.join(', ')}; x${c.milestones.mult}`, 'Units of one item that multiply its output; the multiplier'),
    row(['itemUpgrades.at', 'itemUpgrades.units', 'itemUpgrades.mult'], `${c.itemUpgrades.at.join(', ')}; ${c.itemUpgrades.units}; x${c.itemUpgrades.mult}`, 'Units that open each item upgrade; its price in units of that item at that point; its effect on the item'),
    row(['hand.value'], c.hand.value, 'Calls for each connection by hand, before upgrades'),
    row(['hand.hold', 'hand.max'], `${c.hand.hold}, ${c.hand.max} per second`, 'Connections when the button is held, and at most'),
    row(['lamps.share'], c.lamps.share, '`q`, extra output when every lamp is answered'),
    row(['lamps.every'], `${c.lamps.every.join(', ')} s`, '`e`, time between lamps in acts 1, 2, 3'),
    row(['lamps.board'], c.lamps.board, 'Lamps that can wait on the board'),
    row(['waitingRatio'], c.waitingRatio, 'Calls held for each call connected'),
    row(['temper.brief.half', 'temper.steady.half', 'temper.long.half'], three(c.temper, 'half', span), '`h`, time to half of the ceiling, for Brief, Steady, Long'),
    row(['temper.brief.ready', 'temper.steady.ready', 'temper.long.ready'], three(c.temper, 'ready', span), 'Time to a ready prize'),
    row(['temper.brief.names', 'temper.steady.names', 'temper.long.names'], three(c.temper, 'names', String), 'Names paid by the prize'),
    row(['familyCap.nights', 'familyCap.hands'], `+${pct(c.familyCap.nights)}, +${pct(c.familyCap.hands)}`, 'Most that all open Lines of Nights and of Hands can add'),
    row(['book.perEntry'], `+${pct(c.book.perEntry)}`, 'All output, for each Address Book entry'),
    row(['book.price', 'book.growth'], `${c.book.price}, ${c.book.growth}`, `Names for an entry, rounded up: ${Array.from({ length: 10 }, (_, k) => entryPrice(c, { entries: k })).join(', ')}...`),
    row(['pairPrize'], `x${c.pairPrize}`, 'Names of a pair closed together, rounded up'),
    row(['instalments'], c.instalments.map(span).join(', '), 'Open time before each instalment, from when the previous one was heard'),
    row(['text.onArrival', 'text.spacing', 'text.drip'], `${c.text.onArrival}; ${span(c.text.spacing)}; ${span(c.text.drip)}`, 'Texts on arrival; online time between later texts; online time without a text that brings a Register note'),
    row(['text.scripted'], span(c.text.scripted), 'Online time at the start in which texts ignore the spacing'),
    row(['text.notes'], c.text.notes.join(', '), 'Register notes for act 2 and act 3'),
    row(['offline.efficiency'], c.offline.efficiency, 'Output while away / unattended output'),
    row(['offline.capSeconds'], span(c.offline.capSeconds), 'Longest absence that connects calls'),
    row(['offline.panel'], span(c.offline.panel), 'Width of each panel of the integral'),
    row(['unlocks.question', 'unlocks.report', 'unlocks.lamps'], ['question', 'report', 'lamps'].map((k) => num(c.unlocks[k])).join('; '), 'Lifetime calls that show each one'),
    row(['unlocks.cord1', 'unlocks.cord2', 'unlocks.quotaBar'], ['cord1', 'cord2', 'quotaBar'].map((k) => num(c.unlocks[k])).join('; '), 'Lifetime calls that show each one'),
    row(['unlocks.caller3', 'unlocks.caller4'], ['caller3', 'caller4'].map((k) => num(c.unlocks[k])).join('; '), 'Lifetime calls at which Bruna and Ivo ring'),
    row(['quota'], c.quota.map(num).join('; '), 'Calls connected in a shift before the Register can be signed, by post'),
    row(['minShift', 'laterShift'], `${span(c.minShift)}, ${span(c.laterShift)}`, 'Shortest first shift, counted from the second cord; shortest later shift. Both also run while the game is closed'),
    row(['seniority.scale', 'seniority.power'], `${c.seniority.scale}, ${c.seniority.power}`, 'Total Seniority of a post = scale * (calls in the post / quota)^power'),
    row(['seniority.perPoint'], `+${pct(c.seniority.perPoint)}`, 'All output, for each point of Seniority'),
    row(['required'], c.required.map((x) => x.toLocaleString('en-US')).join('; '), 'Seniority that opens Transfers 1, 2, 3 and the Release'),
    row(['pace'], c.pace, 'Story position inside a post = (Seniority / required)^pace'),
    row(['clearance.scale', 'clearance.unit', 'clearance.power'], `${c.clearance.scale}, ${num(c.clearance.unit)}, ${c.clearance.power}`, 'Total Clearance = scale * (lifetime calls / unit)^power'),
    row(['clearance.perPoint'], `+${pct(c.clearance.perPoint)}`, 'All output, for each point of Clearance'),
    row(['cords.shift', 'cords.transfers'], `${c.cords.transfers.join(', ')}`, 'Cords from the first Shift Change, then after Transfers 1, 2, 3'),
    row(['automatic.items'], c.automatic.items.join(', '), 'Cheapest items that buy themselves: act 1, act 2, then after Transfers 1, 2, 3'),
    row(['automatic.budget', 'automatic.standing'], `${pct(c.automatic.budget)}, ${pct(c.automatic.standing)}`, 'Most that one automatic purchase can cost, as a share of the calls: cheapest items; standing order'),
    row(['automatic.handover', 'automatic.handoverTransfer'], `${pct(c.automatic.handover)}, ${pct(c.automatic.handoverTransfer)}`, 'Units of the automatic items found after a Shift Change and after a Transfer, rounded down'),
    row(['release.seconds', 'release.power'], `${c.release.seconds} s, ${c.release.power}`, 'Calls released after t seconds = Waiting * (t / seconds)^power'),
    ...c.equipment.map((e) => row([`equipment.${e.id}.*`, `opens.${e.id}`], `${num(e.price)}; ${num(e.output)}; ${e.needs}`, `${e.name}: price of the first; calls/s each; units of the item before that put it on sale${c.opens[e.id] ? `. Also needs ${c.opens[e.id][0] ? `${c.opens[e.id][0]} Shift Change${c.opens[e.id][0] > 1 ? 's' : ''}` : `${c.opens[e.id][1]} Transfer${c.opens[e.id][1] > 1 ? 's' : ''}`}` : ''}`)),
    ...c.handUpgrades.map((u) => row([`handUpgrades.${u.id}.*`], `${num(u.price)}; x${u.mult}`, `${u.name}: price; effect on connecting by hand. Appears with ${u.needs[1]} of ${c.equipment.find((e) => e.id === u.needs[0]).name}`)),
    ...c.wiring.map((u) => row([`wiring.${u.id}.*`], `${num(u.price)}; +${pct(u.perPiece)}`, `${u.name}: price; all output for each piece of equipment. Appears with ${u.pieces} pieces in all`)),
    ...c.callers.map((p) => row([`callers.${p.id}.*`], `+${pct(p.ceiling)}; ${p.ring < 0 ? 'first shift' : p.ring}; ${p.late.join(', ')}`, `${p.name}: ceiling; story position at which they ring; positions that open instalments 4 and 5`)),
    ...c.plans.map((p) => row([`plans.${p.id}.*`], list(p).map(([k, v]) => shown[k](v)).join('; '), `Plan ${p.name}`)),
    ...c.posts.map((p) => row([`posts.${p.id}.*`], list(p).map(([k, v]) => shown[k](v)).join('; '), `Post ${p.name}`)),
  ];
}
/** The row for the GDD: names in code, without the marks used by the test. */
export const shownRow = ([names, value, meaning], cfg) => [names.filter((n) => !n.startsWith('opens.') || cfg.opens[n.slice(6)]).map((n) => `\`${n.replace('.*', '')}\``).join(', '), value, meaning];
