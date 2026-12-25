// Compares docs/gdd/palimpsest.md with the constants, the texts and the reports in out/.
// Run: node --test sim/palimpsest/gdd.test.mjs   (after run.mjs, if a constant has changed)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { C, READERS, METHODS, FAMILIES, WORDS, TWINS, VELLUM_SHOP as V, NOTES_SHOP as N, HANDS } from './data.mjs';
import { LEAVES, NOTES, LAST_SENTENCE, ENDINGS, HEADWORDS, LABELS } from './texts.mjs';
import * as E from './core.mjs';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const gdd = read('../../docs/gdd/palimpsest.md'), lines = gdd.split('\n');
const section = id => { const a = lines.findIndex(l => l.startsWith(`### ${id} `) || l.startsWith(`## ${id}. `)), d = lines[a].split(' ')[0].length;
  const b = lines.findIndex((l, i) => i > a && /^#+ /.test(l) && l.split(' ')[0].length <= d); return lines.slice(a, b < 0 ? undefined : b); };
const cells = l => l.split('|').slice(1, -1).map(x => x.trim());
const has = (id, row) => assert.ok(section(id).includes(row), `section ${id} lacks: ${row}`);
const says = (id, text) => assert.ok(section(id).join('\n').includes(text), `section ${id} lacks: ${text}`);
const num = v => (v >= 1e6 ? v.toExponential(1).replace('e+', 'e').replace('.0e', 'e') : v >= 1000 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(3)));
const two = x => x.split('|').join(' / ');
const report = f => { // out/*.md: { profile: { check: value } }
  const o = {}; let p; for (const l of read(`out/${f}`).split('\n')) { if (l.startsWith('## ')) p = o[l.slice(3)] = { text: '' }; else if (p) { p.text += l + '\n'; if (l.startsWith('| ')) { const c = cells(l); p[c[0]] = c[1]; } } }
  return o;
};
const game = report('game.md'), first = report('first-run.md'), WHO = ['active', 'optimizer', 'idle'];
const firstNumber = (s, re = /[\d:.]+/) => s.match(re)[0];
const resets = who => read(`out/game-${who}-resets.csv`).trim().split('\n').slice(1).map(l => { const [kind, n, t, , leaf, hand, M, gain, ranO, ranT, backO, backT] = l.split(','); return { kind, n, t: +t, leaf, hand, M: +M, gain: +gain, ranO: +ranO, ranT: +ranT, backO: +backO, backT: +backT }; });

test('every constant is in the table of 11.1 with its value', () => {
  const rows = section('11.1').filter(l => l.startsWith('| ')), row = k => rows.filter(l => cells(l)[0].includes(k)).join(' ');
  const forms = v => [num(v), String(v), v.toLocaleString('en-US'), v.toFixed(2), `${v * 100}%`, v.toExponential().replace('e+', 'e'), `${v / 3600} h`];
  for (const [k, v] of Object.entries(C)) {
    const text = row(`\`${k}\``); assert.ok(text, `no row for ${k}`);
    const list = k === 'WORD_STAGES' ? v.flatMap(s => [s.texts, s.a, s.b]) : [v].flat();
    if (k === 'MILESTONES') { assert.deepEqual(v, [20, 40, 80, 120, 160, 200, 250, 300, 350, 400]); continue; } // "then every 50 up to 400"
    if (k === 'BULK_AT_READER') { assert.ok(text.includes(READERS[v].en)); continue; }
    for (const x of list) assert.ok(forms(x).some(f => new RegExp(`(^|[^\\d.])${f.replace(/[.%]/g, '\\$&')}(?![\\d]|\\.\\d)`).test(text)), `${k}: ${x} not in ${text}`);
  }
  for (const [name, u] of Object.entries({ Quills: V.quills, Glosses: V.glosses, Catalogue: N.catalogue, Glossary: N.glossary })) { const t = row(name); for (const x of [`${u.cost} `, `×${u.growth} per level`, `×${u.mult}`]) assert.ok(t.includes(x), `${name}: ${x}`); }
  assert.ok(row('Quires').includes(`${V.quires.cost} Vellum, ×${V.quires.growth} per level, ${V.quires.units} units, ${V.quires.max} levels`));
  assert.ok(row('Apprentices').includes(`${N.apprentices.cost} Notes, ×${N.apprentices.growth} per level, ${N.apprentices.max} levels`));
  assert.ok(row('Hands 1 to 7').includes(`×${HANDS[1].mult}, ${HANDS[2].r}, ×${HANDS[3].mult}, ×${HANDS[4].mult}, ${HANDS[5].weight}, ×${HANDS[6].mult}, ×${HANDS[7].mult}`));
  const F = Object.values(FAMILIES); assert.ok(row('soft').includes(F.map(f => f.soft).join(', ')));
  assert.ok(row('Bonus of a word').includes(F.map(f => `×${f.mult.toFixed(2)}`)[0])); for (const f of F) assert.ok(row('Bonus of a word').includes(`×${f.mult.toFixed(2)}`));
});

test('readers, Methods, prices of upgrades and texts', () => {
  const need = r => (r.words ? `${r.words} words deciphered` : r.scrapes ? `${r.scrapes} Scrape` : r.editions ? `${r.editions} New Edition${r.editions > 1 ? 's' : ''}` : 'Start');
  READERS.forEach((r, i) => has('11.3', `| ${i + 1} | ${r.en} | ${r.it} | ${num(r.cost)} | ${num(r.out)} | ${num(Math.round(r.cost / r.out))} s | ${need(r)} |`));
  METHODS.forEach((m, i) => has('11.3', `| ${i + 1} | Leaf ${m.leaf}, top text legible | ${READERS[m.to].en}: +${m.per * 100}% for each ${READERS[m.from].en} | ${num(E.methodCost(m))} |`));
  has('11.3', `| Units owned | ${C.UPGRADE_AT.join(' | ')} |`);
  has('11.3', `| Price, as a multiple of the first unit | ${C.UPGRADE_AT.map(at => num(C.UPGRADE_COST * C.READER_R ** at)).join(' | ')} |`);
  const base = (a, b) => '| Base price | ' + Array.from({ length: b - a + 1 }, (_, i) => { const v = E.wordBase(a - 1 + i); return v < 1e6 ? Math.round(v).toLocaleString('en-US') : num(v); }).join(' | ') + ' |';
  has('11.4', base(1, 8)); has('11.4', base(9, 16));
  const at = cells(section('12.5').find(l => l.startsWith('| Text number |'))).slice(1).map(Number);
  has('12.5', `| Base price | ${at.map(k => num(E.wordBase(k - 1))).join(' | ')} |`);
  for (const [name, u] of [...Object.values(V), ...Object.values(N)].map(u => [u.en, u])) assert.ok(section(V[name.toLowerCase()] ? '12.2' : '12.3').some(l => l.startsWith(`| ${u.en} | ${u.it} | `) && l.endsWith(`| ${[0, 1, 2].map(k => u.cost * u.growth ** k).join(', ')} | ${u.max} |`)), name);
});

test('the 61 words', () => {
  const fam = Object.fromEntries(Object.keys(FAMILIES).map((k, i) => [k, LABELS.families[i][0]]));
  const on = (w, under) => E.LEAF.filter(l => l.words.includes(w) && (l.id > E.UNDER) === under).map(l => E.leafOf(l.id)).join(', ') || '–';
  for (const [w, d] of Object.entries(WORDS)) has('11.5', `| ${two(HEADWORDS[w][0])}${d.known ? ' (known)' : ''} | ${d.len} | ${w === 'forgive' ? 'None: it ends the game' : d.fam.map((f, i) => fam[f] + (f === 'people' ? ` (${READERS[d.reader[i]].en})` : '')).join(' / ')} | ${w === 'forgive' ? 'Last sentence' : on(w, false)} | ${on(w, true)} |`);
  assert.equal(Object.keys(HEADWORDS).join(), Object.keys(WORDS).join());
  for (const [w, x] of Object.entries(TWINS)) assert.ok(section('5.5').some(l => { const c = cells(l); return c[1] === two(HEADWORDS[w][0]) && c[2] === two(HEADWORDS[w][1]) && c[4] === `Leaf ${x.leaf}, under` && c[5] === HEADWORDS[w][0].split('|')[x.holds]; }), `Twin word ${w}`);
  const flat = section('13.6').filter(l => l.startsWith('| ')).flatMap(cells); for (const h of Object.values(HEADWORDS)) assert.equal(flat[flat.indexOf(two(h[0])) + 1], two(h[1]));
  for (const list of Object.values(LABELS)) says('13.6', list.map(x => x.join(': ')).join('; '));
});

test('all the texts of the book, and the counts', () => {
  const bold = x => { if (!x.includes('|')) return x; const [a, b] = x.split('|'); return `**${a.replace(/[.,]$/, '')} / ${b}**`; };
  const text = (src, g) => src.map(l => (Array.isArray(l) ? l.map(p => p[g === 'en' ? 1 : 2]) : l[g].map(p => p[1])).map(bold).join(' '));
  for (const l of LEAVES) for (const [id, side, k] of [['13.1', 'top', 0], ['13.2', 'under', E.UNDER]]) has(id, `| ${l.id} | ${text(l[side], 'en').join('<br>')} | ${text(l[side], 'it').join('<br>')} | ${E.signsOf(l.id + k)} |`);
  for (const n of NOTES) has('13.3', `| ${n.leaf} | ${n.hand} | ${n.signs} | ${n.en} | ${n.it} |`);
  for (const [k, e] of Object.entries(ENDINGS)) has('13.4', `| ${k.startsWith('write') ? 'Write it down' : 'Erase it'} | ${k.endsWith('0') ? 'forgive' : 'forget'} | ${e.en} | ${e.it} |`);
  for (const g of ['en', 'it']) for (const id of ['1.2', '12.7']) has(id, '> ' + text(LAST_SENTENCE, g).join(' '));
  has('13.5', `| **Counted by the pen** | ${LEAVES.map(l => E.leafCount(l.id)).join(' | ')} |`);
  has('13.5', `| Margin notes | ${LEAVES.map(l => NOTES.filter(n => n.leaf === l.id).reduce((a, n) => a + n.signs, 0)).join(' | ')} |`);
  assert.ok(E.LEAF.every(l => l.lines.length <= 4 && l.pieces.length <= 11));
});

test('results of the first run', () => {
  const v = WHO.map(w => first[w]), row = (label, f) => { const l = section('11.9').find(x => x.startsWith(`| ${label}`)); assert.ok(l, label); return cells(l).slice(2).map(x => x.replaceAll('*', '')).map((x, i) => f && f(x, v[i], WHO[i])); };
  const same = (label, key, unit = '') => row(label, (x, r) => { if (x !== '–') assert.equal(x, firstNumber(r[key]) + unit, label); });
  same('Leaf 1 fully legible', 'T4 leaf 1 legible'); same('Purchases per minute', 'P3 purchases per minute, min 0-10'); same('Longest gap, minutes 0–10', 'P1 longest gap, min 0-10', ' s');
  same('Longest gap after that', 'P2 longest gap after min 10'); same('Longest time without a new text', 'S1 longest time without new text');
  [['Buy ×10', 'T4 buy x10'], ['Leaf 3 fully legible', 'T4 leaf 3 legible'], ['**First Scrape, online', 'T4 scrape available']].forEach(([l, k]) => row(l, (x, r, w) => { if (w !== 'idle') assert.equal(x, firstNumber(r[k])); }));
  row('Attended / unattended', (x, r, w) => { if (w === 'active') assert.equal(x, firstNumber(r['A1 average'])); });
  row('Readers at the first Scrape', (x, r) => assert.equal(+x, r.text.match(/first Scrape: ([\d ]+)\./)[1].split(' ').reduce((a, b) => a + +b, 0)));
  row('Signs earned', (x, r) => assert.equal(num(+x), num(+r.text.match(/Signs earned: ([\de.+]+)\. /)[1])));
  const med = i => (x, r) => { if (x !== '–') assert.equal(x, r.text.match(/45\+: (.+?)\. P/)[1].split(', ')[i].split('/')[0] + ' s'); };
  row('Median time to next purchase, 0–10', med(0)); row('Median time to next purchase, 45', (x, r, w) => w !== 'idle' && med(2)(x, r));
  says('11.9', `${first.Common.text.match(/([\d:]+) with every second/)[1]} instead of ${first.Common.text.match(/([\d:]+) online with every first/)[1]}`);
});

test('results of the whole game', () => {
  const end = w => game[w].text.match(/Completed: ([\d.]+) days, ([\d.]+) h/), day = t => (t / 86400).toFixed(1);
  const events = [['First Scrape', r => r.kind === 'scrape'], ['First New Edition', r => r.kind === 'edition' && r.n === '1'], ['Second New Edition', r => r.kind === 'edition' && r.n === '2'], ['Third New Edition', r => r.kind === 'edition' && r.n === '3']];
  for (const [label, f] of events) has('12.1', `| ${label} | ${WHO.map(w => `day ${day(resets(w).find(f).t)}`).join(' | ')} |`);
  has('12.1', `| **Last sentence** | ${WHO.map(w => `day ${(+end(w)[1]).toFixed(1)}`).join(' | ')} |`);
  const row = label => { const l = section('12.8').find(x => x.startsWith(`| ${label}`)); assert.ok(l, label); return cells(l).slice(1); };
  row('Completion').forEach((x, i) => assert.ok(x.startsWith(`${(+end(WHO[i])[1]).toFixed(1)} days`)));
  row('New Editions').forEach((x, i) => assert.equal(x, resets(WHO[i]).filter(r => r.kind === 'edition').map(r => day(r.t)).join(', ')));
  row('Scrapes in all').forEach((x, i) => assert.equal(+x, resets(WHO[i]).filter(r => r.kind === 'scrape').length));
  row('Longest share of a run').forEach((x, i) => assert.ok(x.startsWith(firstNumber(game[WHO[i]]['R1 return to peak']))));
  row('Time online').forEach((x, i) => assert.equal(x, `${end(WHO[i])[2]} h`));
  WHO.slice(0, 2).forEach((w, i) => {
    assert.equal(row('Longest wait for a purchase')[i], firstNumber(game[w]['P2 longest gap'])); assert.equal(row('Longest time online without')[i], firstNumber(game[w]['S1 longest time without a new text']));
    assert.ok(row('Attended')[i].startsWith(game[w]['A1 per session'].split(' ')[0].replace('-', '–')));
    const m = game[w].text.match(/median (\d+) s, mean (\d+) s/); assert.equal(row('Median and mean')[i], `${m[1]} s, ${m[2]} s`);
  });
  assert.equal(row('Checks with a meaningful')[2], game.idle['P4 checks with a meaningful decision'].replace('/', ' of ')); assert.ok(game.idle['S2 checks with a new text'].startsWith(row('Checks with a new text')[2].replace(' of ', '/').replace(', ', ' = ')));
  const mm = x => `${Math.floor(Math.round(x) / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
  for (const r of resets('active')) { // the rows of the table of resets
    const l = section('12.8').find(x => x.startsWith(`| ${r.kind === 'edition' ? `**New Edition ${r.n}**` : `Scrape ${r.n}`} |`)); assert.ok(l, `${r.kind} ${r.n}`); const c = cells(l), same = !c[6].includes('elapsed');
    assert.deepEqual(c.slice(1, 6), [(r.t / 86400).toFixed(2), r.kind === 'edition' ? `Hand ${r.hand}` : r.leaf ? `Leaf ${r.leaf}` : 'None', num(r.M), `${r.gain.toLocaleString('en-US')} ${r.kind === 'edition' ? 'Notes' : 'Vellum'}`, mm(r.ranO)]);
    assert.ok(c[6].startsWith(mm(r.backO))); assert.equal(c[7], (same ? r.backO / r.ranO : r.backT / r.ranT).toFixed(2));
  }
  has('12.11', `| Signs earned in the whole game | ${WHO.map(w => (+game[w].text.match(/Signs earned: ([\de.+]+)\. /)[1]).toExponential(1).replace('e+', 'e')).join(' | ')} |`);
  has('12.11', `| Highest output per second | ${WHO.map(w => (+game[w].text.match(/Highest output: ([\de.+]+)\/s/)[1]).toExponential(1).replace('e+', 'e')).join(' | ')} |`);
});

test('choices, habits, other hours', () => {
  const rows = read('out/game.md').split('\n').filter(l => l.startsWith('| active |') || l.startsWith('| idle |')).map(cells);
  const NAME = { Hands: 'Hand', 'Vellum and Notes': 'Vellum and Notes', 'Leaf to scrape': 'Leaf to scrape', 'When to scrape': 'When to scrape', 'Text to read first': 'Text to read first', 'Twin words': 'Twin words', Desk: 'Desk' };
  for (const [who, title, alt, spread] of rows.filter(r => r[1] in NAME && r.length === 4)) {
    const l = section('12.9').find(x => x.startsWith(`| ${NAME[title]}, ${who === 'idle' ? 'Idle' : 'Active'}`)); assert.ok(l, `${who} ${title}`);
    const c = cells(l), got = [...c[1].matchAll(/\d+\.\d/g)].map(x => x[0]).sort(), all = [...alt.matchAll(/([\d.]+) \(([\d.]+)\)/g)].map(x => (who === 'idle' ? (+x[1]).toFixed(1) : x[2]));
    assert.equal(c[2], spread); assert.deepEqual([...new Set(got.filter(x => x !== '2.5'))], [...new Set(all)].sort(), `${who} ${title}`);
  }
  const other = read('out/game.md').split('### Active with other hours')[1].split('\n').filter(l => /^\| .*\(/.test(l) && !l.startsWith('| Hours')).map(cells);
  assert.equal(other.length, 6);
  for (const [name, days, ...rest] of other) has('12.13', `| ${name[0].toUpperCase()}${name.slice(1)} | ${days.replace(/^[\d.]+/, x => (+x).toFixed(1))} | ${rest.join(' | ')} |`);
});

test('sensitivity', () => {
  const s = read('out/sensitivity.md'), n = k => s.match(new RegExp(`^\\| ${k} \\| (\\d+) \\|`, 'm'))?.[1] ?? '0', t = section('12.12').join('\n');
  const [, clean, all] = s.match(/passes in (\d+) variants out of (\d+)/); assert.ok(t.includes(`In ${clean} variants out of ${all} every check passes.`));
  for (const [label, k] of [['S1, longest silence', 'S1'], ['A1, reading aloud', 'A1'], ['Days to the end', 'T, days to the end'], ['First New Edition', 'T4, first New Edition'], ['W2, Twin words', 'W2'], ['Scrapes on day 1', 'T4, Scrapes on day 1'], ['R1, return to the peak', 'R1']]) assert.ok(t.includes(`| ${label} | ${n(k)} |`), `${label}: ${n(k)}`);
  assert.ok(t.includes(`| Third and second New Edition | ${n('T4, third New Edition')}, ${n('T4, second New Edition')} |`));
  for (const k of ['P2', 'P4', 'P5', 'S2', 'T2 gap']) assert.equal(n(k), '0');
});

test('no placeholder left, every reference leads to a section, every table is regular', () => {
  assert.doesNotMatch(gdd, /\bTBD\b|\bTODO\b|to be (balanced|defined|decided|tuned)|phase [2-6] (will|must|has to)|awaiting numbers|next phase/i);
  const ids = new Set(lines.filter(l => /^#{2,3} \d/.test(l)).map(l => l.split(' ')[1].replace(/\.$/, '')));
  for (const [, id] of gdd.matchAll(/(?:\((?:see )?|\bin |[Ss]ections? |described in )(\d{1,2}\.\d{1,2})(?=[),.:;]|\s(?!h\b|days|d\b|s\b|of\b|×))/g)) if (+id.split('.')[0] >= 4 && +id.split('.')[0] <= 17) assert.ok(ids.has(id), `section ${id}`);
  let width = 0; for (const l of lines) { if (!l.startsWith('|')) { width = 0; continue; } const n = l.split('|').length; assert.ok(!width || n === width, l); width = n; }
  assert.ok(lines.filter(l => l.startsWith('## ')).at(-1).includes('Limits and playtest hypotheses'));
});
