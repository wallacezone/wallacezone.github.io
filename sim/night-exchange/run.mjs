// Night Exchange, the whole simulation. Writes CSV files, charts and reports in out/ and the generated tables of
// docs/gdd/night-exchange.md. Exit code 1 if a check fails.
//   node sim/night-exchange/run.mjs                 everything
//   node sim/night-exchange/run.mjs game            one part: game, strategies or sensitivity
import { limits } from './format.mjs';

const parts = process.argv.slice(2); const rows = [];
for (const part of parts.length ? parts : ['game', 'strategies', 'sensitivity']) {
  const from = Date.now(); const got = (await import(`./${part}.mjs`)).default; rows.push(...got);
  console.log(`${part}: ${got.filter((r) => r.pass).length} of ${got.length} checks pass, ${got.filter((r) => r.pass && r.near).length} near a limit or off target. ${((Date.now() - from) / 1000).toFixed(0)} s`);
}
const failed = rows.filter((r) => !r.pass);
for (const r of failed) console.log(`FAIL ${r.id} ${r.profile}: ${r.what} = ${r.value} (${limits(r)})`);
if (failed.length) process.exitCode = 1;
