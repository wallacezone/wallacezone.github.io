// Before Dawn: the loop, the player's actions and the saved game.
import { CONFIG as cfg } from './config.mjs';
import * as E from './economy.mjs';
import { createUI, LANGS } from './ui.mjs';
import { newCrank, press, speedometer, advance, away, encode, decode, SAVE_EVERY } from './session.mjs';

const KEY = 'before-dawn'; const LANG = 'before-dawn-lang'; const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  drop(k) { try { localStorage.removeItem(k); } catch { /* nothing was saved */ } },
};

let timer = 0; let s = E.newGame(cfg); const crank = newCrank(); const speed = speedometer(cfg); let left = 0; let clock = Date.now(); let saved = clock; let stopped = false; let warned = false;

// ---------- the story and the screen ----------
const tell = () => ui.arrive(E.tell(cfg, s));
const act = {
  redraw: () => ui.draw(s),
  buySource(i, amount) { const k = amount === 'max' ? E.affordable(cfg, s, i) : amount; if (!stopped && E.buySource(cfg, s, i, k)) changed(); },
  buyUpgrade(id) { if (!stopped && E.buyUpgrade(cfg, s, id)) changed(); },
  queue(id) { if (!stopped && E.setQueue(cfg, s, id)) changed(); },
  state: () => s,
  /** The Blackout with its choices: first the promise, which can add a place, then the Kept Lights. */
  blackout(promise, lights) {
    if (stopped || !E.blackout(cfg, s)) return false;
    if (promise) E.makePromise(cfg, s, promise);
    E.keep(cfg, s, lights); crank.pending = 0; ui.cut(); changed(); save(); return true;
  },
  /** Choices left open at the last Blackout. */
  settle(promise, lights) {
    if (stopped) return false;
    if (promise) E.makePromise(cfg, s, promise);
    if (lights.length) E.keep(cfg, s, s.runTime > 0 ? lights : [...s.kept, ...lights]);
    changed(); save(); return true;
  },
  aim(id) { if (!stopped && E.aim(cfg, s, id)) changed(); },
};
const ui = createUI(cfg, act);
function changed() { tell(); ui.draw(s); }

// ---------- saving ----------
function save() {
  if (stopped) return; saved = Date.now();
  if (!store.set(KEY, encode(s, saved)) && !warned) { warned = true; ui.notice(null, 'save.off'); }
}
function stop() { stopped = true; crank.held = false; clearInterval(timer); }

// ---------- time ----------
/** The time since the last look at the clock. A clock set back counts as no time at all. */
function gap() { const now = Date.now(); const ms = Math.max(0, now - clock); clock = now; return ms; }
function comeBack(ms) { left = 0; const report = away(cfg, s, ms / 1000); if (report) ui.absent(report, s); changed(); }

function beat() {
  if (stopped || document.hidden) return;
  const ms = gap();
  if (ms >= 60000) { comeBack(ms); return; } // the device was asleep
  const r = advance(cfg, s, ms + left, crank); left = r.left; tell(); ui.draw(s, r.turns, speed(clock, r.turns, crank.held));
  if (Date.now() - saved >= SAVE_EVERY * 1000) save();
}

document.addEventListener('visibilitychange', () => {
  if (stopped) return; release();
  if (document.hidden) { const r = advance(cfg, s, gap() + left, crank); left = r.left; tell(); save(); } else comeBack(gap());
});
addEventListener('pagehide', () => { if (!stopped && !document.hidden) { const ms = gap(); if (ms < 60000) advance(cfg, s, ms + left, crank); left = 0; } if (!document.hidden) save(); });
addEventListener('pageshow', (e) => { if (e.persisted && !stopped) comeBack(gap()); });
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && !stopped) { stop(); ui.notice('tab.title', 'tab.text', { label: 'tab.here', run: () => location.reload() }); } });

// ---------- the crank: hold it, or press as often as you like ----------
let hold = 0;
const grab = () => { if (stopped) return; press(crank); clearTimeout(hold); hold = setTimeout(() => { crank.held = true; }, 1000 / cfg.crank.holdRate); $('crank').classList.add('crank--held'); };
function release() { clearTimeout(hold); crank.held = false; $('crank').classList.remove('crank--held'); }
const handle = $('crank');
handle.addEventListener('pointerdown', (e) => { if (e.button) return; try { handle.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } grab(); });
for (const e of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) handle.addEventListener(e, release);
handle.addEventListener('contextmenu', (e) => e.preventDefault());
const turnKey = (e) => e.key === ' ' || e.key === 'Enter';
handle.addEventListener('keydown', (e) => { if (!turnKey(e)) return; e.preventDefault(); if (!e.repeat) grab(); });
handle.addEventListener('keyup', (e) => { if (turnKey(e)) { e.preventDefault(); release(); } });
handle.addEventListener('click', (e) => { if (e.detail === 0 && !e.pointerType) press(crank); }); // assistive technology sends only a click

$('dial').addEventListener('click', () => { if (!stopped && s.dialOn) { E.tapDial(s); ui.draw(s); } });

// ---------- settings ----------
const box = $('settings'); const ask = (on) => { $('reset-ask').hidden = !on; $('reset').hidden = on; };
$('open-settings').addEventListener('click', () => { ask(false); box.showModal(); });
$('close-settings').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
for (const r of document.querySelectorAll('[name="lang"]')) r.addEventListener('change', () => { store.set(LANG, r.value); ui.language(r.value); ui.draw(s); });
$('reset').addEventListener('click', () => { ask(true); $('reset-no').focus(); });
$('reset-no').addEventListener('click', () => { ask(false); $('reset').focus(); });
$('reset-yes').addEventListener('click', () => { stop(); store.drop(KEY); location.reload(); });

// ---------- start ----------
const chosen = store.get(LANG); ui.language(chosen in LANGS ? chosen : (navigator.language ?? 'it').startsWith('it') ? 'it' : 'en');
const text = store.get(KEY); const found = text ? decode(cfg, text) : null; let since = 0;
if (found) { s = found.state; since = Math.max(0, clock - found.at); } else if (text) { store.set(`${KEY}-unreadable`, text); ui.notice(null, 'save.bad'); }
timer = setInterval(beat, 100);
if (found) comeBack(since); else changed();
save();
