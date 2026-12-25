// Plays the game with one of the three players. `stop`: 'scrape' = first run only, 'end' = whole game.
import { C, READERS, WORDS } from './data.mjs';
import * as E from './core.mjs';
import { PROFILES, apply, bestReading, bulkUnlocked, chooseLeaf, spend } from './bots.mjs';

export function simulate(name, opt = {}) {
  const p = { stop: 'scrape', ...PROFILES[name], ...opt }, s = E.newState(), idle = name === 'idle';
  const log = [], ev = {}, series = [], ratio = [], checks = [], resets = [], reads = [];
  let online = 0, lineReady = 0, last = null, share = 0, free = -1;
  let run = { t: 0, online: 0, peak: 0 }, edition = { t: 0, online: 0, peak: 0 }, runStart = 0, track = { best: 0 }, session = 0;
  const events = []; // what happened since the last row of the series
  const pending = []; // resets waiting for the return to the peak
  const mark = k => { if (!ev[k]) ev[k] = { online, t: s.t }; };
  const text = k => { reads.push({ online, t: s.t, id: k }); events.push(k); };
  const peak = () => {
    const u = E.unattended(s);
    run.peak = Math.max(run.peak, u); edition.peak = Math.max(edition.peak, u);
    for (let i = pending.length - 1; i >= 0; i--) if (u >= pending[i].goal) { const r = pending[i]; r.back = { online: online - r.online, t: s.t - r.t, same: session === r.session }; pending.splice(i, 1); }
  };
  const line = () => {
    if (idle && session > 1 && free === session) return; // one line per check
    const l = !(p.mute && s.scrapes) && E.readableLines(s).length && p.line(s); // mute: never reads aloud after act 1
    if (!l) return;
    E.startLine(s, l.leaf, l.i); if (idle) free = session;
    lineReady = s.line.end + C.LINE_SECONDS[E.act(s)] * (1 - p.uptime) / p.uptime;
  };
  outer: for (const [a, b] of p.sessions) {
    if (p.stop === 'scrape' && a > 3 * 86400) break; // the first run must be over long before
    if (a > (p.days ?? 60) * 86400 || s.editions >= (p.editions ?? 9)) break;
    if (s.t < a) E.offline(s, a - s.t);
    session++; lineReady = s.t; last = null;
    const check = { t: a, after: 0, buys: 0, first: null, before: E.unattended(s), choices: 0, words: 0, reset: 0 };
    checks.push(check); peak();
    let att = 0, una = 0;
    for (let k = 0; s.t < b - 1e-9; k++) {
      if (online >= (p.until ?? Infinity)) break outer;
      const since = online - run.online;
      if (p.stop === 'end') {
        const kind = p.reset(s, p, { left: b - s.t, since: s.t - a, waited: s.t - (last ?? a), runStart, track });
        if (kind) {
          const prev = kind === 'edition' ? edition : run, g = kind === 'edition' ? E.noteGain(s) : E.vellumGain(s);
          const r = { kind, n: kind === 'edition' ? s.editions + 1 : s.scrapes + 1, t: s.t, online, session, M: kind === 'edition' ? E.editionM(s) : E.scrapeM(s), gain: g, goal: prev.peak, ran: { online: online - prev.online, t: s.t - prev.t }, earned: s.earned, readers: s.readers.join(' '), words: s.order.length, back: null };
          const leaf = kind === 'scrape' ? chooseLeaf(s, p.leaf) : null;
          if (kind === 'edition') { const h = E.handsOffered(s); E.newEdition(s, p.hands ? h[p.hands[s.editions]] : h[p.hand]); } else E.scrape(s, leaf);
          r.leaf = leaf; r.hand = s.hand;
          resets.push(r); pending.push(r);
          if (kind === 'edition') edition = { t: s.t, online, peak: 0 };
          run = { t: s.t, online, peak: 0 }; runStart = s.t; track = { best: 0 }; lineReady = s.t;
          mark(`${kind} ${r.n}`); events.push(`${kind} ${r.n}${leaf ? ` leaf ${leaf}` : kind === 'edition' ? ` hand ${s.hand}` : ''}`); last = s.t; check.first ??= s.t - a; check.reset++; check.choices++;
          if (r.n === 1) text(`beat ${kind}`);
          spend(s, p.spend);
        }
      }
      // one step = one look at the shop
      const trace = online < 600 || (s.scrapes && online - run.online < 120) ? p.trace[0] : online < 1200 ? p.trace[1] : 0;
      for (let guard = 0; guard < (online < 600 ? 1 : 3); guard++) {
        const mult = s.order.length >= 3 ? 1 + (C.READ_MULT - 1) * p.uptime : 1;
        const rate = E.unattended(s) * mult + trace * E.traceValue(s);
        const x = p.shop(s, p, { online, rate, mult, trace, waited: s.t - (last ?? a) });
        if (!x || x.cost > s.signs) break;
        const twin = x.kind === 'word' && WORDS[x.id].fam.length > 1;
        const reading = twin ? (p.reading === 'best' ? bestReading(s, x.id) : p.reading) : 0;
        const leaves = s.leaves, had = x.kind === 'reader' ? s.readers[x.id] : 1, legible = E.LEAF.map(l => E.isLegible(s, l.id));
        const before = E.unattended(s);
        if (!apply(s, x, reading)) throw new Error(`purchase refused: ${x.kind} ${x.id}`);
        if (x.kind === 'upgrade' && s.scrapes) E.buyAllUpgrades(s); // same button
        log.push({ online, t: s.t, kind: x.kind, id: x.kind === 'reader' ? READERS[x.id].id : x.id, n: x.n ?? 1, cost: x.cost, big: x.kind === 'word' || x.kind === 'note' || E.unattended(s) >= 1.01 * before, gap: last === null ? s.t - a : s.t - last,
          prestige: s.scrapes > 0 && (E.canScrape(s) || E.editionReady(s)) });
        last = s.t; check.buys++; check.first ??= s.t - a;
        if (!had) mark(`reader ${READERS[x.id].en}`);
        if (bulkUnlocked(s)) mark('buy x10');
        if (x.kind === 'note') { check.words++; text(`note ${x.id}`); mark(`note ${s.notes.size}`); }
        if (x.kind === 'word') {
          check.words++; text(`word ${x.id}`);
          mark(`word ${s.order.length}`);
          if (twin) { mark(`twin ${x.id}`); check.choices++; }
          if (s.leaves > leaves) { mark(`leaf ${s.leaves} appears`); check.choices++; }
          for (const l of E.LEAF) if (!legible[l.id - 1] && E.isLegible(s, l.id) && (l.id <= E.UNDER || s.scraped.has(l.id - E.UNDER))) { mark(`leaf ${l.id} legible`); text(`leaf ${l.id}`); }
          if (E.deskUnlocked(s)) mark('desk');
          if (s.done) { mark('end'); if (!p.endless) break outer; }
        }
        if (E.actOneDone(s)) {
          mark('scrape available');
          if (p.stop === 'scrape') { check.after = E.unattended(s); check.choices++; if (una) ratio.push(att / una); break outer; }
        }
        if (E.editionReady(s)) mark(`edition ${s.editions + 1} available`);
      }
      if (E.deskUnlocked(s) && !(p.still && s.scrapes && s.desk.length === E.slots(s)) && (!s.scrapes || s.freeDesk || k % Math.ceil(30 / p.look) === 0)) { const d = p.desk(s, p); if (d) E.setDesk(s, d); }
      if (!s.line && s.t >= lineReady - 1e-9) line();
      // advance to the next look, stopping where a new line can start
      let left = Math.min(p.look, b - s.t);
      while (left > 1e-9) {
        const stop = lineReady > s.t ? Math.min(left, lineReady - s.t) : left;
        const base = E.unattended(s), before = s.earned, h = Math.max(stop, 1e-6), skip = online <= 1200 || (s.scrapes > 0 && online - run.online < 180);
        const by = trace * E.traceValue(s);
        E.advance(s, h, trace); online += h; left -= h;
        if (!skip) { att += s.earned - before; una += base * h; if (trace) share = Math.max(share, by / base); }
        if (!s.line && s.t >= lineReady - 1e-9) line();
      }
      peak();
      if (k % Math.round((p.stop === 'end' ? 60 : 10) / p.look) === 0) { series.push([s.t, online, s.signs, E.unattended(s), s.order.length, ...s.readers, s.vellumTotal, s.noteTotal, s.notes.size, last === null ? s.t - a : s.t - last, events.join(' + ')]); events.length = 0; }
    }
    if (una) ratio.push(att / una);
    check.after = E.unattended(s);
  }
  return { name, s, log, ev, series, ratio, checks, share, online, resets, reads };
}
