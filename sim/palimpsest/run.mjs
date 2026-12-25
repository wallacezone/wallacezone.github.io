// Simulates the first run and the whole game, checks every threshold and writes sim/palimpsest/out/.
// Usage: node sim/palimpsest/run.mjs (add --dry to print the first-run report without writing files)
import { mkdirSync, writeFileSync } from 'node:fs';
import { C, READERS, METHODS, FAMILIES } from './data.mjs';
import { LEAVES } from './texts.mjs';
import * as E from './core.mjs';
import { simulate } from './simulate.mjs';
import { gameReport } from './game.mjs';

export { simulate };

const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : NaN; };
const mm = y => { const x = Math.round(y); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
// [event, low, high, target] in minutes online
const OPENING = [['reader Notebook', 0, .5, .33], ['word 1', .67, 1.5, 1], ['reader Lens', 1.17, 2.33, 1.67], ['word 2', 1.75, 3, 2.25],
  ['word 3', 3, 5, 4], ['leaf 2 appears', 3.75, 5.75, 4.75], ['reader Copyist', 4.5, 6.75, 5.5], ['twin keep', 5.25, 7.5, 6.25], ['leaf 1 legible', 7, 9.5, 8.25]];
const HOUR = { active: [['buy x10', 10, 20, 15], ['leaf 2 legible', 15, 30, 20], ['desk', 18, 40, 25], ['leaf 3 legible', 24, 45, 33], ['scrape available', 50, 130, 65]],
  optimizer: [['buy x10', 10, 20, 15], ['leaf 2 legible', 12, 30, 20], ['desk', 15, 40, 22], ['leaf 3 legible', 20, 45, 30], ['scrape available', 45, 130, 60]] };
const IDLE = [['buy x10', 8], ['leaf 2 legible', 8], ['desk', 8], ['leaf 3 legible', 16], ['scrape available', 24]];

export function judge(r) {
  const out = [], add = (id, value, pass, near = false) => out.push({ id, value, pass, near });
  const win = (rows) => rows.forEach(([k, lo, hi, tg]) => {
    const v = Math.round(r.ev[k]?.online) / 60, ok = v >= lo && v <= hi, w = hi - lo;
    add(`T4 ${k}`, `${r.ev[k] ? mm(v * 60) : 'never'} (${mm(lo * 60)}-${mm(hi * 60)}, target ${mm(tg * 60)})`, ok, ok && (hi - v < .2 * w || (lo && v - lo < .2 * w)));
  });
  win(OPENING);
  if (r.name === 'idle') IDLE.forEach(([k, h]) => { const v = r.ev[k]?.t / 3600; add(`T4 ${k}`, `${v?.toFixed(1)} h (by ${h} h check)`, v <= h + .04); });
  else win(HOUR[r.name]);
  const gaps = (lo, hi) => { const g = r.log.filter(x => x.online >= lo * 60 && x.online < hi * 60).map(x => x.gap); return g; };
  const first = r.log.filter(x => x.online < 600), g1 = gaps(0, 10), tail = 600 - (first.at(-1)?.online ?? 0);
  const m1 = Math.max(...g1, tail);
  add('P1 longest gap, min 0-10', `${m1.toFixed(0)} s (max 30)`, m1 <= 30, m1 > 24);
  add('P3 purchases per minute, min 0-10', (first.length / 10).toFixed(1) + ' (max 10)', first.length <= 100, first.length > 80);
  if (r.name !== 'idle') {
    const g2 = Math.max(...gaps(10, 999));
    add('P2 longest gap after min 10', `${mm(g2)} (max 10:00)`, g2 <= 600, g2 > 480);
    add('A1 attended/unattended per session', r.ratio.map(x => x.toFixed(2)).join(' ') + ' (1.5-3)', r.ratio.every(x => x >= 1.5 && x <= 3));
    if (r.name === 'active') { const a = r.ratio.reduce((x, y) => x + y, 0) / r.ratio.length; add('A1 average', `${a.toFixed(2)} (2.0-2.4)`, a >= 2 && a <= 2.4); }
    const sh = r.share; add('4.2 hand tracing after min 20', `${(sh * 100).toFixed(1)}% (max 10%)`, sh <= .1);
    let prev = 0, s1 = 0; for (const x of r.log.filter(x => x.kind === 'word')) { s1 = Math.max(s1, x.online - prev); prev = x.online; }
    add('S1 longest time without new text', `${mm(s1)} (max 45:00)`, s1 <= 2700, s1 > 2160);
  } else {
    const c = r.checks.slice(1);
    add('P4 checks with a meaningful decision', `${c.filter(x => x.choices || x.after >= 1.1 * x.before).length}/${c.length}`, c.every(x => x.choices || x.after >= 1.1 * x.before));
    add('P5 first purchase in a check', `${Math.max(...c.map(x => x.first ?? 999))} s (max 10)`, c.every(x => x.first !== null && x.first <= 10));
    add('S2 checks with a new word', `${c.filter(x => x.words).length}/${c.length}`, c.filter(x => x.words).length >= .65 * c.length);
  }
  const texts = first.filter(x => x.kind === 'word').length + 2 + (r.ev['leaf 1 legible']?.online < 600 ? 1 : 0); // words + 2 beats + leaf 1
  add('S3 new texts, min 0-10', `${texts} (min 8)`, texts >= 8);
  const s4 = r.ev['word 2']?.online; add('S4 first question open', `${mm(s4)} (max 3:00)`, s4 <= 180);
  r.gaps = [[0, 10], [10, 45], [45, 999]].map(([a, b]) => { const g = gaps(a, b); return g.length ? `${med(g).toFixed(0)}/${(g.reduce((x, y) => x + y, 0) / g.length).toFixed(0)} s` : 'none'; });
  return out;
}
export function judgeTexts() {
  const bad = [], sort = a => a.map(p => p[0]).sort().join();
  LEAVES.forEach(l => ['top', 'under'].forEach((side, u) => { const id = l.id + u * E.UNDER, n = E.LEAF[id - 1];
    if (n.lines.length > 6 || n.pieces.length > 16) bad.push(`leaf ${l.id} ${side} too long`);
    l[side].forEach((x, i) => { if (!Array.isArray(x) && sort(x.en) !== sort(x.it)) bad.push(`leaf ${l.id} ${side} line ${i + 1} words differ`);
      for (const g of ['en', 'it']) for (const r of [0, 1]) { const t = E.renderLine(id, i, g, new Map(n.words.map(w => [w, r])));
        if (t.length > 40) bad.push(`leaf ${l.id} ${side} line ${i + 1} ${g}: ${t.length}`); } }); }));
  return bad;
}

// Every parameter alone, at -20%, -10%, -5%, +5%, +10%, +20%. Growth rates vary in the part above 1.
export function sensitivity() {
  const P = [...['WORD_BASE', 'WORD_CTX', 'UPGRADE_COST', 'READ_MULT', 'READ_CAP', 'LEGIBLE_EXP', 'TRACE_VALUE'].map(k => [k, () => C[k], v => { C[k] = v; }]),
    ...['READER_R', 'WORD_A', 'WORD_B'].map(k => [`${k} - 1`, () => C[k] - 1, v => { C[k] = 1 + v; }]),
    ...READERS.slice(0, 6).flatMap(r => [[`${r.id} price`, () => r.cost, v => { r.cost = v; }], [`${r.id} output`, () => r.out, v => { r.out = v; }]]),
    ['method strength', () => METHODS[0].per, v => METHODS.forEach(m => { m.per = v; })],
    ['water bonus - 1', () => FAMILIES.water.mult - 1, v => { FAMILIES.water.mult = 1 + v; }]];
  const F = [.8, .9, .95, 1.05, 1.1, 1.2];
  const count = () => { const bad = ['active', 'optimizer', 'idle'].flatMap(n => judge(simulate(n)).filter(x => !x.pass).map(x => x.id)); return [bad.length, bad.filter(x => !x.startsWith('T4')).length]; };
  let t = `\n## Sensitivity\n\nFailed checks out of ${['active', 'optimizer', 'idle'].reduce((a, n) => a + judge(simulate(n)).length, 0)}, all three profiles together. In brackets, the ones that are not time windows (T4).\n\n| Parameter | ${F.map(f => `${f > 1 ? '+' : '-'}${Math.round(Math.abs(f - 1) * 100)}%`).join(' | ')} |\n|---|${F.map(() => '---').join('|')}|\n`;
  for (const [k, get, set] of P) { const v = get(); t += `| ${k} | ${F.map(f => { set(v * f); const [a, b] = count(); return a ? `${a} (${b})` : '0'; }).join(' | ')} |\n`; set(v); }
  return t;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runs = ['active', 'optimizer', 'idle'].map(n => simulate(n));
  let fail = 0, text = '';
  for (const r of runs) {
    const j = judge(r); fail += j.filter(x => !x.pass).length;
    text += `\n## ${r.name}\n\nTime to next purchase, median/mean, min 0-10, 10-45, 45+: ${r.gaps.join(', ')}. Purchases: ${r.log.length}. Readers at the first Scrape: ${r.s.readers.join(' ')}. Signs earned: ${r.s.earned.toExponential(2)}. Output: ${E.unattended(r.s).toExponential(2)}/s. Elapsed: ${(r.s.t / 3600).toFixed(2)} h.\n\n| Check | Value | Result |\n|---|---|---|\n`;
    for (const x of j) text += `| ${x.id} | ${x.value} | ${x.pass ? (x.near ? 'pass, near limit' : 'pass') : '**FAIL**'} |\n`;
  }
  const [a, o] = runs.map(r => r.log.slice(0, 200)), n = Math.min(a.length, o.length);
  const diff = Array.from({ length: n }, (_, i) => a[i].id !== o[i].id).filter(Boolean).length / n;
  const bad = judgeTexts(); fail += bad.length + (diff < .2);
  text += `\n## Common\n\n- B1: ${(diff * 100).toFixed(0)}% of the first ${n} purchases differ between Active and Optimizer (min 20%): ${diff >= .2 ? 'pass' : '**FAIL**'}\n- L1, all 24 texts: ${bad.length ? '**FAIL** ' + bad.join('; ') : 'pass'}. Signs per top text: ${E.LEAF.slice(0, 12).map(l => E.signsOf(l.id)).join(', ')}\n`;
  const twin = [0, 1].map(k => simulate('active', { reading: k }).ev['scrape available'].online), d = Math.abs(twin[0] / twin[1] - 1);
  text += `- W2, first run only: Active reaches the first Scrape in ${mm(twin[0])} online with every first reading, ${mm(twin[1])} with every second reading (${(d * 100).toFixed(1)}% apart; the 5% limit applies to the whole game, see game.md)\n`;
  text += sensitivity();
  text = `# First run report\n\nGenerated by \`node sim/palimpsest/run.mjs\`. Failed checks: ${fail}.\n` + text;
  console.log(text);
  if (process.argv[2] !== '--dry') {
    const dir = new URL('./out/', import.meta.url); mkdirSync(dir, { recursive: true });
    writeFileSync(new URL('first-run.md', dir), text);
    const game = gameReport();
    writeFileSync(new URL('game.md', dir), game.text);
    for (const [file, rows] of Object.entries(game.csv)) writeFileSync(new URL(file, dir), rows.join('\n') + '\n');
    console.log(game.text);
    for (const r of runs) {
      writeFileSync(new URL(`first-run-${r.name}-series.csv`, dir), ['t,online,signs,output,words,' + READERS.map(x => x.id).join(','), ...r.series.map(x => x.map(v => +v.toPrecision(6)).join(','))].join('\n') + '\n');
      writeFileSync(new URL(`first-run-${r.name}-purchases.csv`, dir), ['t,online,kind,id,n,cost,gap', ...r.log.map(x => [x.t, x.online, x.kind, x.id, x.n, x.cost, x.gap].map(v => typeof v === 'number' ? +v.toPrecision(6) : v).join(','))].join('\n') + '\n');
    }
  }
}
