// Before Dawn: the main lever. One strip on the switchboard, and the dialog where a Blackout is prepared.
// The same dialog, between two Blackouts, shows what is kept and lets the player use what is still free.
import * as E from './economy.mjs';

const $ = (id) => document.getElementById(id);

export function createLever(cfg, { t, num, time, text, make, ruleText }, act) {
  const box = $('blackout'); let state = null; let ready = false; let picks = []; let promise = null; let boxes = [];
  const place = (id) => cfg.places.find((p) => p.id === id);
  const seats = () => E.slots(cfg, promise ? { ...state, promises: { ...state.promises, [promise]: true } } : state);
  const old = () => (ready ? [] : state.kept ?? []); // lights that can no longer be changed in this run

  const canPromise = () => (ready || state.vows > 0 ? cfg.blackout.promises.filter((p) => !state.promises[p.id] && Math.max(2, state.act) <= (p.untilAct ?? 3)) : []);
  const promiseText = (p) => { const [a, b, c, d, e] = p.start ?? []; return t(`promise.${p.id}.effect`, { a, b, c, d, e }); };

  function refresh() { // after every choice
    const room = seats(); picks = picks.slice(0, Math.max(0, room - old().length)); const chosen = [...old(), ...picks];
    for (const b of boxes) { b.checked = chosen.includes(b.value); b.disabled = old().includes(b.value) || (!b.checked && chosen.length >= room); }
    text($('blackout-count'), `${t('blackout.count', { n: chosen.length, m: room })}. ${chosen.length < room && boxes.length > chosen.length ? t('blackout.free') : ''}`);
    $('blackout-go').hidden = !ready && !picks.length && !promise;
  }
  function choice(parent, type, name, value, title, note) {
    const label = make('label', 'pick', parent); const input = make('input', '', label); Object.assign(input, { type, name, value });
    const words = make('span', '', label); make('strong', '', words).textContent = title; make('span', 'pick__note', words).textContent = note; return input;
  }
  function build(s) {
    state = s; ready = E.mayBlackout(cfg, s); promise = null; box.dataset.ready = String(ready);
    const places = s.revealed.map(place).filter((p) => !p.key); picks = ready ? (s.kept ?? []).slice() : [];
    if (ready && places.length <= seats()) picks = places.map((p) => p.id); // nothing to choose between
    $('blackout-reset').hidden = !ready; $('blackout-rule').hidden = ready; $('blackout-gain-note').hidden = !ready;
    $('blackout-gain-name').textContent = t(ready ? 'blackout.gain' : 'blackout.now');
    $('blackout-rule').textContent = t('blackout.rule', { h: cfg.blackout.interval / 3600, g: num(cfg.blackout.minGain) });
    const list = $('blackout-lights'); list.textContent = '';
    boxes = places.map((p) => { const b = choice(list, 'checkbox', 'light', p.id, t(`place.${p.id}`), ruleText(p)); b.addEventListener('change', () => { picks = b.checked ? [...picks, p.id] : picks.filter((x) => x !== p.id); refresh(); }); return b; });
    const offers = canPromise(); $('blackout-promise').hidden = !offers.length; const promises = $('blackout-promises'); promises.textContent = '';
    for (const p of offers) { const b = choice(promises, 'radio', 'promise', p.id, t(`promise.${p.id}`), promiseText(p)); b.addEventListener('change', () => { promise = p.id; refresh(); }); }
    const made = cfg.blackout.promises.filter((p) => s.promises[p.id]); $('blackout-made').hidden = !made.length;
    $('blackout-made-list').replaceChildren(...made.map((p) => { const li = make('li'); make('strong', '', li).textContent = t(`promise.${p.id}`); li.append(` ${promiseText(p)}`); return li; }));
    $('blackout-go').textContent = t(ready ? 'blackout.go' : 'blackout.set'); $('blackout-back').textContent = t(ready ? 'blackout.back' : 'settings.close');
    refresh(); live(s);
  }
  /** The numbers that keep changing while the dialog is open. */
  function live(s) {
    const now = E.permanent(cfg, s);
    text($('blackout-gain'), ready ? `x${num(now)} → x${num(now * E.blackoutValue(cfg, s))}` : `x${num(now)}`);
  }

  $('lever').addEventListener('click', () => { build(act.state()); box.showModal(); box.scrollTop = 0; });
  $('blackout-back').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  $('blackout-go').addEventListener('click', () => { const done = ready ? act.blackout(promise, picks) : act.settle(promise, picks); if (done) box.close(); });

  return {
    draw(s, out) {
      const b = $('lever'); const known = s.revealed.includes('logbook'); if (b.hidden === known) b.hidden = !known; if (!known) return;
      const wait = E.blackoutWait(cfg, s, out); b.classList.toggle('lever--ready', wait === 0);
      text($('lever-state'), wait === 0 ? (s.blackouts ? t('lever.ready', { x: num(E.blackoutValue(cfg, s)) }) : t('lever.first')) : wait < 30 * 86400 ? t('lever.wait', { t: time(wait) }) : t('lever.waitLong'));
      if (box.open) { if ((wait === 0) !== ready) build(s); else live(s); }
    },
  };
}
