// Runs many games at once, one worker thread for each processor. The order of the results is the order of the jobs.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { game } from './variants.mjs';

export function playAll(cfg, jobs) {
  if (!jobs.length) return Promise.resolve([]);
  return new Promise((done, fail) => {
    const out = new Array(jobs.length); let next = 0; let left = jobs.length;
    for (let k = 0; k < Math.min(availableParallelism(), jobs.length); k += 1) {
      const w = new Worker(new URL(import.meta.url), { workerData: { nightExchange: cfg } });
      const feed = () => { if (next < jobs.length) { w.postMessage([next, jobs[next]]); next += 1; } else w.terminate(); };
      w.on('message', ([n, result]) => { out[n] = result; left -= 1; if (left) feed(); else { w.terminate(); done(out); } }); w.on('error', fail); feed();
    }
  });
}
if (!isMainThread && workerData?.nightExchange) parentPort.on('message', ([n, job]) => parentPort.postMessage([n, game(workerData.nightExchange, job)]));
