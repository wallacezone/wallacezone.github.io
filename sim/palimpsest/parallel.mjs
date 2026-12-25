// Runs many simulations on all processor cores. Used by run.mjs; the workers are in worker.mjs.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';

// A task is { fn: exported function of tasks.mjs, args: [...] }. Results come back in the same order.
export function runAll(tasks) {
  return new Promise((ok, no) => {
    const out = Array(tasks.length); let next = 0, left = tasks.length;
    if (!tasks.length) return ok(out);
    const pool = Array.from({ length: Math.min(tasks.length, availableParallelism()) }, () => new Worker(new URL('./worker.mjs', import.meta.url)));
    const give = w => { if (next < tasks.length) { w.postMessage({ i: next, ...tasks[next] }); next++; } };
    for (const w of pool) {
      w.on('message', ({ i, value }) => { out[i] = value; if (--left === 0) { pool.forEach(x => x.terminate()); ok(out); } else give(w); });
      w.on('error', no); give(w);
    }
  });
}
