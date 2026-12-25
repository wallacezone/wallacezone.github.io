// Before Dawn: turns the state into what the player reads. It never changes the state.
import * as E from './economy.mjs';
import { drawCity } from './city.mjs';
import { createLever } from './lever.mjs';
import it from './text/it.mjs';
import en from './text/en.mjs';

export const LANGS = { it, en };
const $ = (id) => document.getElementById(id);

export function createUI(cfg, act) {
  let lang = 'it'; const city = drawCity($('city')); const last = new Map(); let amount = 1; let listed = ''; const extra = []; let unread = null;
  const t = (key, v = {}) => (LANGS[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const has = (key) => key in LANGS[lang];

  // ---------- numbers ----------
  const digits = (x, o) => x.toLocaleString(lang === 'it' ? 'it-IT' : 'en-US', { useGrouping: 'always', ...o });
  /** In full up to 999,999, then three digits and a suffix, then scientific from 1e15. */
  function num(x) {
    if (x < 100 && x % 1) return digits(Math.floor(x * 10 + 1e-6) / 10, { maximumFractionDigits: 1 });
    if (x < 1e6) return digits(Math.floor(x + 1e-6), { maximumFractionDigits: 0 });
    const three = (v) => digits(v, { minimumSignificantDigits: 3, maximumSignificantDigits: 3, roundingMode: 'floor' });
    if (x < 1e15) { const k = x < 1e9 ? 0 : x < 1e12 ? 1 : 2; return `${three(x / 10 ** (6 + 3 * k))} ${'MBT'[k]}`; }
    const p = Math.floor(Math.log10(x) + 1e-12); return `${three(x / 10 ** p)}e${p}`;
  }
  const price = (x) => num(Math.ceil(x - 1e-9)); // never show a price lower than the real one
  const time = (s) => clock(s).replaceAll(' ', '\u00a0'); // never split over two lines
  function clock(s) {
    if (s < 60) return t('time.s', { n: Math.max(1, Math.ceil(s)) });
    const m = Math.round(s / 60); if (m < 60) return t('time.min', { n: m });
    const h = Math.floor(m / 60); if (h < 24) return t('time.h', { h, m: String(m % 60).padStart(2, '0') });
    return t('time.d', { d: Math.floor(h / 24), h: h % 24 });
  }

  // ---------- small helpers ----------
  const set = (node, key, value, write) => { const id = `${node.id || (node.dataset.uid ??= String(Math.random()))}/${key}`; if (last.get(id) === value) return; last.set(id, value); write(value); };
  const text = (node, value) => set(node, 'text', value, (v) => { node.textContent = v; });
  const attr = (node, name, value) => set(node, name, value, (v) => (v === null ? node.removeAttribute(name) : node.setAttribute(name, v)));
  const make = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };

  /** A row of the shop. The whole row is the button. */
  function row(list, id, kind) {
    const li = make('li', 'row', list); const b = make('button', `buy buy--${kind}`, li); b.type = 'button'; b.dataset[kind] = id;
    const dot = make('span', `dot dot--${id}`, b); const r = { li, b, dot };
    for (const k of ['name', 'count', 'note', 'price', 'fill']) r[k] = make('span', `buy__${k}`, b);
    for (const k of ['name', 'count', 'note', 'price']) r[k].setAttribute('aria-hidden', 'true');
    b.addEventListener('click', () => (kind === 'source' ? act.buySource(+id, amount) : act.buyUpgrade(id)));
    return r;
  }

  // ---------- sources ----------
  const sources = cfg.sources.map((g, i) => row($('sources'), i, 'source'));
  function drawSources(s) {
    const next = cfg.sources.findIndex((g, i) => !E.onSale(cfg, s, i));
    sources.forEach((r, i) => {
      const sale = E.onSale(cfg, s, i); const outline = i === next && i < s.sourcesOpen;
      r.li.hidden = !sale && !outline; if (r.li.hidden) return;
      r.li.classList.toggle('row--outline', outline);
      attr(r.b, 'aria-disabled', null); r.dot.className = `dot dot--${cfg.sources[i].id}`;
      if (outline) {
        const need = cfg.openAt * cfg.sources[i].baseCost; const line = t('shop.next', { n: num(need) });
        text(r.name, '· · ·'); text(r.count, ''); text(r.note, line); text(r.price, ''); attr(r.b, 'aria-disabled', 'true'); attr(r.b, 'aria-label', `${t('unknown')}. ${line}`);
        r.fill.style.setProperty('--part', Math.min(1, s.earned / need).toFixed(3)); return;
      }
      const k = amount === 'max' ? Math.max(1, E.affordable(cfg, s, i)) : amount; const cost = E.sourceCost(cfg, s, i, k); const can = cost <= s.light; const name = t(`source.${cfg.sources[i].id}`);
      const each = cfg.sources[i].output * E.sourceMult(cfg, s, i) * E.globalMult(cfg, s);
      text(r.name, name); text(r.count, num(s.owned[i])); text(r.note, t('shop.each', { n: num(each) })); text(r.price, k > 1 ? `x${num(k)}  ${price(cost)}` : price(cost));
      attr(r.b, 'aria-disabled', can ? null : 'true'); attr(r.b, 'aria-label', t('shop.buy', { k, name, cost: price(cost), n: s.owned[i] }));
      r.fill.style.setProperty('--part', Math.min(1, s.light / cost).toFixed(3));
    });
    $('amount').hidden = !s.bulkOn;
  }
  function drawAmount() {
    const box = $('amount'); box.textContent = ''; box.setAttribute('aria-label', t('shop.amount'));
    for (const k of [1, cfg.bulk.size, 'max']) {
      const b = make('button', '', box); b.type = 'button'; b.textContent = k === 'max' ? t('shop.max') : `x${k}`; b.setAttribute('aria-pressed', String(k === amount));
      b.addEventListener('click', () => { amount = k; for (const o of box.children) o.setAttribute('aria-pressed', String(o === b)); act.redraw(); });
    }
  }

  // ---------- upgrades ----------
  const upgrades = new Map();
  function upgradeText(u) {
    const name = (i) => t(`source.${cfg.sources[i].id}`);
    if (u.kind === 'source') return [t('upgrade.source', { name: name(u.source), n: cfg.sourceUpgrades.needs.indexOf(u.need) + 2 }), t('upgrade.sourceEffect', { name: name(u.source), x: u.mult })];
    if (u.kind === 'favour') return [t('upgrade.favour', { b: name(u.source) }), t('upgrade.favourEffect', { a: name(u.from), b: name(u.source), x: digits(cfg.favour.perUnit * 100, {}) })];
    return [t(`upgrade.${u.id}`), t(u.kind === 'crank' ? 'upgrade.crankEffect' : 'upgrade.lensEffect', { x: digits(u.mult, {}) })];
  }
  function drawUpgrades(s) {
    const open = E.openUpgrades(cfg, s).sort((a, b) => a.cost - b.cost); const ids = open.map((u) => u.id); const key = ids.join();
    if (last.get('upgrades') !== key) {
      last.set('upgrades', key); const list = $('upgrades'); const active = document.activeElement?.dataset?.upgrade;
      for (const [id, r] of upgrades) if (!ids.includes(id)) { r.li.remove(); upgrades.delete(id); }
      open.forEach((u, i) => { if (!upgrades.has(u.id)) upgrades.set(u.id, row(list, u.id, 'upgrade')); const { li } = upgrades.get(u.id); if (list.children[i] !== li) list.insertBefore(li, list.children[i] ?? null); });
      if (active) (list.querySelector(`[data-upgrade="${active}"]`) ?? list.querySelector('button') ?? $('crank')).focus({ preventScroll: true });
      $('upgrades-empty').hidden = open.length > 0;
    }
    for (const u of open) {
      const r = upgrades.get(u.id); const cost = E.upgradeCost(cfg, s, u); const [name, effect] = upgradeText(u); r.dot.className = `dot dot--${u.source === undefined ? u.kind : cfg.sources[u.source].id}`;
      text(r.name, name); text(r.note, effect); text(r.price, price(cost)); attr(r.b, 'aria-disabled', cost <= s.light ? null : 'true');
      attr(r.b, 'aria-label', t('shop.improve', { name, cost: price(cost), effect })); r.fill.style.setProperty('--part', Math.min(1, s.light / cost).toFixed(3));
    }
  }

  // ---------- the searchlight ----------
  const ruleText = (p) => Object.entries(p.rule).map(([k, v]) => t(`rule.${k}`, { x: digits(k === 'awayGlow' ? v : Math.round(Math.abs(k === 'dial' || k === 'away' ? v : v - 1) * 100), {}) })).join('. ');
  const targets = new Map(); const lit = (s, id) => (s.kept ?? s.revealed).includes(id);
  function drawBeam(s, rate) {
    text($('beam-name'), t('beam.name')); const open = E.targets(cfg, s); const key = `${lang}|${s.beamOn}|${open.map((p) => p.id)}|${s.target}|${s.queue}|${s.kept}|${s.revealed}`;
    if (last.get('targets') !== key) {
      last.set('targets', key); const list = $('targets'); const active = document.activeElement?.dataset?.aim; const queued = document.activeElement?.dataset?.queue; targets.clear(); list.textContent = '';
      for (const p of open) {
        const li = make('li', 'spot', list); const b = make('button', 'target', li); b.type = 'button'; b.dataset.aim = p.id; if (p.id === s.target) b.setAttribute('aria-current', 'true');
        const r = { b }; for (const k of ['name', 'kind', 'left', 'bar']) r[k] = make('span', `target__${k}`, b);
        r.name.textContent = t(`place.${p.id}`); r.kind.textContent = t(`family.${p.family}`); b.addEventListener('click', () => act.aim(p.id)); targets.set(p.id, r);
        if (s.blackouts && s.target && p.id !== s.target) { // the place that follows, chosen in advance
          const next = make('button', 'next', li); next.type = 'button'; next.dataset.queue = p.id; next.setAttribute('aria-pressed', String(s.queue === p.id));
          next.textContent = t(s.queue === p.id ? 'beam.queued' : 'beam.queue'); make('span', 'hidden', next).textContent = `: ${t(`place.${p.id}`)}`; next.addEventListener('click', () => act.queue(p.id));
        }
      }
      if (queued) (list.querySelector(`[data-queue="${queued}"]`) ?? list.querySelector('button') ?? $('log')).focus({ preventScroll: true });
      if (active) (list.querySelector(`[data-aim="${active}"]`) ?? list.querySelector('button') ?? $('log')).focus({ preventScroll: true });
      const done = $('done'); done.textContent = ''; $('done-name').hidden = !s.revealed.length;
      for (const id of s.revealed.slice().sort((a, b) => lit(s, b) - lit(s, a))) { const p = cfg.places.find((x) => x.id === id); const li = make('li', lit(s, id) ? '' : 'dark', done); make('strong', '', li).textContent = t(`place.${id}`); li.append(` ${p.id === 'logbook' ? t('rule.key') : lit(s, id) ? ruleText(p) : t('beam.dark')}`); }
    }
    text($('beam-note'), !open.length ? t('beam.none') : s.target ? '' : t('beam.choose'));
    for (const p of open) {
      const r = targets.get(p.id); const left = E.exposureLeft(cfg, s, p.id); const now = p.id === s.target;
      text(r.left, `${now ? t('beam.aimed') : t('beam.need', { n: num(p.exposure) })}${rate > 0 ? `. ${t('beam.left', { t: time(left / rate) })}` : ''}`);
      r.bar.style.setProperty('--part', (1 - left / p.exposure).toFixed(3));
    }
  }

  // ---------- the journal ----------
  const story = (id) => (has(`tell.${id}`) ? { title: t(`tell.${id}.title`), body: t(`tell.${id}`) } : { title: id.startsWith('place:') ? t(id.replace(':', '.')) : t('log.soon.title'), body: t('log.soon') });
  function page(p) { const a = make('article', `page${p.kind ? ` page--${p.kind}` : ''}`); make('h3', 'page__title', a).textContent = p.title; for (const line of [p.body].flat()) make('p', '', a).textContent = line; return a; }
  function absence(r) {
    const body = [t('away.light', { n: num(r.light) })];
    if (r.counted < r.seconds) body.push(t('away.cap', { t: time(r.counted) }));
    if (r.places.length) body.push(t('away.places', { list: r.places.map((id) => t(`place.${id}`)).join(', ') }));
    if (r.units) body.push(t('away.units', { n: num(r.units) }));
    return { title: t('away.title', { t: time(r.seconds) }), body, kind: 'away' };
  }
  function drawLog(s) {
    const key = `${lang}|${s.told.length}|${extra.length}`; if (listed === key) return; listed = key;
    const all = s.told.map((id) => story(id)); // extras keep the place they had when they arrived
    if (s.told.includes('blackout')) all.splice(s.told.indexOf('blackout') + 1, 0, { title: t('log.end.title'), body: t('log.end'), kind: 'away' });
    for (const x of extra.slice().reverse()) all.splice(x.after, 0, absence(x.report));
    $('log').replaceChildren(...all.reverse().map(page));
  }
  /** Fragments that have just arrived: read aloud once, and shown on the map when the journal is not in view. */
  function arrive(ids) {
    if (!ids.length) return;
    $('say').textContent = ids.map((id) => { const p = story(id); return `${p.title}. ${p.body}`; }).join(' ');
    unread = ids.at(-1); notePage();
  }
  function notePage() {
    const b = $('new-page'); const seen = document.body.dataset.view === 'log'; if (seen) unread = null;
    b.hidden = !unread; if (unread) b.textContent = t('log.new', { t: story(unread).title });
    document.querySelector('.tabs [data-view="log"]').classList.toggle('mark', !!unread);
  }

  // ---------- the switchboard ----------
  let turned = 0;
  function drawBoard(s, turns) {
    turned += turns; $('crank-arm').style.transform = `rotate(${(turned * 360).toFixed(1)}deg)`;
    $('crank').classList.toggle('crank--first', !s.earned && !s.blackouts); text($('crank-value'), t('perTurn', { n: num(E.crankValue(cfg, s)) }));
    const dial = $('dial'); if (dial.disabled === s.dialOn) dial.disabled = !s.dialOn; dial.classList.toggle('dial--off', !s.dialOn);
    const tune = E.inTune(cfg, s); const part = Math.min(2, s.needle / cfg.dial.hold[s.act - 1]);
    $('needle').style.transform = `rotate(${s.dialOn ? (-35 * part).toFixed(1) : -70}deg)`; dial.classList.toggle('dial--tune', s.dialOn && tune);
    text($('dial-name'), s.dialOn ? t('dial.act') : '· · ·'); text($('dial-state'), !s.dialOn ? '' : tune ? t('dial.in', { n: digits(E.dialMult(cfg, s), { maximumFractionDigits: 1 }) }) : t('dial.out'));
    attr(dial, 'aria-label', s.dialOn ? `${t('dial.name')}: ${tune ? t('dial.in', { n: digits(E.dialMult(cfg, s), { maximumFractionDigits: 1 }) }) : t('dial.out')}. ${t('dial.act')}` : t('unknown'));
    const m = Math.floor(s.fed); $('meter').classList.toggle('meter--off', !s.meterSeen); text($('meter-name'), s.meterSeen ? t('meter.name') : t('unknown')); text($('meter-value'), s.meterSeen ? num(m) : '');
    const shown = !s.meterSeen ? '' : m < 1e8 ? String(m).padStart(8, '0') : num(m);
    set($('meter-digits'), 'digits', shown, (v) => { $('meter-digits').replaceChildren(...[...(v || '        ')].map((c) => { const i = document.createElement('i'); i.textContent = c; return i; })); });
  }

  // ---------- everything ----------
  let size = [736, 520]; const measure = () => { const b = $('city').getBoundingClientRect(); if (b.width && b.height) size = [Math.round(b.width), Math.round(b.height)]; };
  new ResizeObserver(measure).observe($('city')); measure();
  /** Upgrades and searchlight have no panel and no tab until there is something in them. Afterwards they stay. */
  function reveal(s) {
    const ready = { upgrades: s.beamOn || s.dialOn || Object.keys(s.upgrades).length > 0 || E.openUpgrades(cfg, s).length > 0, beam: s.beamOn };
    for (const [name, on] of Object.entries(ready)) for (const e of document.querySelectorAll(`[data-panel="${name}"], .tabs [data-view="${name}"]`)) if (e.hidden === on) e.hidden = !on;
  }
  function draw(s, turns = 0, speed = null) {
    reveal(s);
    const base = E.output(cfg, s); const out = base * (E.inTune(cfg, s) ? E.dialMult(cfg, s) : 1); const rate = E.beamRate(cfg, s, out);
    text($('light'), num(Math.floor(s.light))); text($('rate'), num(out));
    if (speed !== null) text($('crank-rate'), speed > 0 ? t('crankRate', { n: num(speed * E.crankValue(cfg, s)) }) : '');
    drawBoard(s, turns); drawSources(s); drawUpgrades(s); drawBeam(s, rate); drawLog(s); lever.draw(s, base);
    const [candles, lamps, gasLantern, arcLamp, neonSign, floodlight] = s.owned; const p = s.target && cfg.places.find((x) => x.id === s.target);
    city.update({ candles, lamps, gasLantern, arcLamp, neonSign, floodlight, open: E.targets(cfg, s).map((x) => x.id), found: s.revealed, lit: s.kept ?? s.revealed, target: s.target, progress: p ? Math.round((1 - E.exposureLeft(cfg, s, p.id) / p.exposure) * 200) / 200 : 0, size });
    document.querySelector('.tabs [data-view="beam"]').classList.toggle('mark', s.beamOn && !s.target && E.targets(cfg, s).length > 0);
  }
  const lever = createLever(cfg, { t, num, time, text, make, ruleText }, act);
  /** The lights go out, and for a moment the floor hums. */
  function cut() { const c = $('city').parentElement; c.classList.remove('city--cut'); void c.offsetWidth; c.classList.add('city--cut'); }
  function language(next) {
    lang = next; document.documentElement.lang = lang; last.clear(); listed = '';
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
    for (const r of document.querySelectorAll('[name="lang"]')) r.checked = r.value === lang;
    city.label(t); drawAmount(); notePage();
  }
  function view(name) { document.body.dataset.view = name; for (const b of $('tabs').children) b.setAttribute('aria-current', String(b.dataset.view === name)); notePage(); }
  for (const b of $('tabs').children) b.addEventListener('click', () => view(b.dataset.view));
  $('new-page').addEventListener('click', () => { view('log'); $('log').scrollTop = 0; $('log').focus({ preventScroll: true }); });
  view('sources');

  function notice(title, body, button) {
    const n = $('notice'); n.textContent = ''; n.hidden = false; if (title) make('strong', '', n).textContent = t(title); make('p', '', n).textContent = t(body);
    if (button) { const b = make('button', 'plain', n); b.type = 'button'; b.textContent = t(button.label); b.addEventListener('click', button.run); }
  }
  return { draw, language, arrive, cut, notice, absent: (report, s) => { extra.push({ report, after: s.told.length }); }, num, time };
}
