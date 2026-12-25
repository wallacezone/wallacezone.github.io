// Night Exchange: number formats, tables and CSV files shared by the parts of run.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const out = new URL('./out/', import.meta.url); const gdd = new URL('../../docs/gdd/night-exchange.md', import.meta.url);
mkdirSync(out, { recursive: true });
export const num = (x) => (x >= 1e6 ? x.toExponential(2).replace('e+', 'e') : x >= 1000 ? Math.round(x).toLocaleString('en-US') : String(+x.toPrecision(3)));
export const pct = (x) => `${+(100 * x).toFixed(1)}%`;
export const change = (v) => `${v > 0.005 ? '+' : ''}${Math.round(100 * v) || 0}%`;
export const title = (s) => s[0].toUpperCase() + s.slice(1);
export const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');
export const write = (file, text) => writeFileSync(new URL(file, out), text);
export const csv = (file, head, rows) => write(file, `${[head, ...rows].map((r) => r.join(',')).join('\n')}\n`);
export const limits = (r) => (Number.isFinite(r.hi) ? `${+r.lo.toPrecision(3)} to ${+r.hi.toFixed(2)}` : `at least ${r.lo}`);
export const verdict = (r) => (r.id === 'target' ? (r.near ? 'off target' : 'on target') : r.pass ? (r.near ? 'pass, near limit' : 'pass') : '**FAIL**');
export const checks = (rows) => table(['ID', 'Profile', 'Check', 'Value', 'Limits', 'Result'], rows.map((r) => [r.id, r.profile, r.what, `${Number.isFinite(r.value) ? +r.value.toPrecision(3) : 'never'}${r.unit ? ` ${r.unit}` : ''}`, limits(r), verdict(r)]));
/** Writes each table between its BEGIN and END marks in the GDD. */
export function fill(tables) {
  let doc = readFileSync(gdd, 'utf8');
  for (const [k, v] of Object.entries(tables)) {
    const re = new RegExp(`(<!-- BEGIN ${k} -->\\n)[\\s\\S]*?(<!-- END ${k} -->)`);
    if (!re.test(doc)) throw new Error(`No place for the table "${k}" in the GDD`);
    doc = doc.replace(re, (_, a, b) => `${a}${v}\n${b}`);
  }
  writeFileSync(gdd, doc);
}
