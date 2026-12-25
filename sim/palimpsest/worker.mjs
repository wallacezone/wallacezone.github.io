import { parentPort } from 'node:worker_threads';
import * as T from './tasks.mjs';
parentPort.on('message', ({ i, fn, args }) => parentPort.postMessage({ i, value: T[fn](...args) }));
