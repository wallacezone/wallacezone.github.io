// What a worker can do: one game with one change, and its judgement.
import { FIRST_RUN, WHOLE_GAME } from './params.mjs';
import { PROFILES } from './bots.mjs';
import { simulate } from './simulate.mjs';
import { judge } from './run.mjs';
import { judgeGame } from './game.mjs';

const DAYS = { active: 30, optimizer: 18, idle: 36 };
function moved(table, k, f, run) {
  if (!k) return run();
  const [get, set] = table[k], v = get(); set(v * f);
  try { return run(); } finally { set(v); }
}
export const firstRun = (k, f) => moved(FIRST_RUN, k, f, () => ['active', 'optimizer', 'idle'].flatMap(n => judge(simulate(n)).filter(x => !x.pass).map(x => x.id)));

// One whole game for one player, with one constant moved. Returns the end and the failed checks.
export const wholeGame = (name, k, f, opt = {}) => moved(WHOLE_GAME, k, f, () => {
  const r = simulate(name, { stop: 'end', days: DAYS[name], ...opt });
  return { last: DAYS[name], texts: r.s.order.length + r.s.notes.size, signs: r.s.total, days: r.ev.end ? r.ev.end.t / 86400 : null, online: r.ev.end ? r.ev.end.online / 3600 : null, bad: judgeGame(r).filter(x => !x.pass).map(x => ({ id: x.id, value: x.value })) };
});
// One whole game with other rules for the player. Functions cannot cross threads: desk is the name of a profile.
export const otherHours = (name, o) => {
  const r = simulate(name, { stop: 'end', days: DAYS[name], ...o }), v = id => judgeGame(r).find(x => x.id.startsWith(id)).value.match(/[\d:.]+/)[0];
  return { days: r.ev.end ? r.ev.end.t / 86400 : null, online: r.ev.end ? r.ev.end.online / 3600 : null, last: DAYS[name], texts: r.s.order.length + r.s.notes.size, first: r.ev['scrape 1'].online, S1: v('S1'), P2: v('P2'), R1: v('R1') };
};
export const alternative = (name, o) => {
  const { bad, ...r } = wholeGame(name, null, 1, { ...o, ...(typeof o.desk === 'string' ? { desk: PROFILES[o.desk].desk } : {}) });
  return r;
};
