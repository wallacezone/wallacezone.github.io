// Night Exchange: alternative strategies. `single` changes one rule of a bot; `grid` crosses the three choices the game offers.
const lines = { story: 'Follow the stories', mixed: 'Compare the two values', hold: 'Always hold', close: 'Always close' };
export const BOT_NAMES = ['active', 'optimizer', 'idle'];
export const LINES = lines;

/** [choice, strategy, change]. `null` marks the bot's own rule. */
export function single(cfg) {
  const name = (id) => cfg.plans.find((p) => p.id === id).name;
  return [
    ...Object.entries(lines).map(([id, n]) => ['Lines', n, { lines: id }]),
    ...cfg.plans.map((p) => ['Plan', `Always ${p.name}`, { plan: p.id }]),
    ...[['overtime', 'staff'], ['watch', 'staff'], ['staff', 'overtime']].map(([a, b]) => ['Plan', `${name(a)} first in each post, then ${name(b)}`, { plan: { first: a, then: b } }]),
    ...cfg.posts.map((p) => ['Post', `Always ${p.name}`, { posts: [p.id, p.id, p.id] }]),
    ...[2, 3, 4, 5, 6].map((x) => ['Sign at', `G of at least ${x}`, { worth: x }]),
    ...[1.25, 1.5].map((x) => ['Transfer at', `${x} times the Seniority needed`, { stay: x }]),
    ...[['payback', 'Best payback'], ['dearest', 'Dearest affordable'], ['cheapest', 'Cheapest first']].map(([id, n]) => ['Purchases', n, { buys: id }]),
    ['Lamps', 'Never answered', { lamps: 0 }],
  ];
}
export const singleJobs = (cfg) => single(cfg).flatMap(([choice, strategy, change]) => BOT_NAMES.map((bot) => ({ bot, change, choice, strategy })));
export const gridJobs = (cfg) => BOT_NAMES.flatMap((bot) => cfg.plans.flatMap((p) => cfg.posts.flatMap((q) => Object.keys(lines).map((l) => ({ bot, plan: p.id, post: q.id, line: l, change: { plan: p.id, posts: [q.id, q.id, q.id], lines: l } })))));
export const orderJobs = (cfg) => { const id = cfg.posts.map((p) => p.id); return BOT_NAMES.flatMap((bot) => id.flatMap((a) => id.flatMap((b) => id.map((c) => ({ bot, change: { posts: [a, b, c] } }))))); };

/** How often each option of one choice finishes first (or within 0.5% of the first) when the other two choices are fixed. */
export function wins(results, key) {
  const groups = new Map(); const out = {};
  for (const r of results) { const id = ['bot', 'plan', 'post', 'line'].filter((k) => k !== key).map((k) => r[k]).join('/'); if (!groups.has(id)) groups.set(id, []); groups.get(id).push(r); }
  for (const g of groups.values()) {
    const best = Math.min(...g.map((r) => r.days));
    for (const r of g) { const o = out[r[key]] ??= { first: 0, alone: 0, of: 0, worst: 0, where: [] }; o.of += 1; o.worst = Math.max(o.worst, r.days / best - 1);
      if (r.days <= best * 1.005) { o.first += 1; if (g.every((x) => x === r || x.days > best * 1.005)) { o.alone += 1; o.where.push(r); } } }
  }
  return out;
}
