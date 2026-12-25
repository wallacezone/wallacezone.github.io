// Plays the first minutes of Before Dawn in a real browser, with a fast clock, and compares them with the simulation.
// Usage: node tests/before-dawn.browser.mjs [folder for screenshots]     Needs Playwright with Chromium. About 30 seconds.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { CONFIG as cfg } from '../before-dawn/config.mjs';
import { play } from '../sim/before-dawn/bots.mjs';
import * as E from '../before-dawn/economy.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)); const shots = process.argv[2] === 'act1' ? undefined : process.argv[2];
const { chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript' };
const server = createServer(async (q, r) => {
  let path = new URL(q.url, 'http://x').pathname; if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); r.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise((ok) => { server.once('listening', ok); });
const url = `http://localhost:${server.address().port}/before-dawn/`;

const browser = await chromium.launch(); const problems = [];
async function open(size, { locale = 'it-IT', ...more } = {}) {
  const context = await browser.newContext({ viewport: size, locale, ...more }); const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); }); page.on('pageerror', (e) => problems.push(String(e)));
  await page.clock.install({ time: new Date('2026-01-01T08:00:00') }); await page.goto(url); await page.clock.pauseAt(new Date('2026-01-01T08:00:01'));
  return page;
}
const saved = (page) => page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('before-dawn')); });
const fits = async (page, what) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${what}: horizontal scroll`);
const shot = async (page, name) => { if (shots) { await page.waitForTimeout(700); await page.screenshot({ path: join(shots, `${name}.png`) }); } };

/** Follows the Active bot: same purchases, same places, same taps on the Dial, at the same times. */
const MINUTES = 10;
const bot = play(cfg, 'active', { maxDays: 1, trace: true, series: 30, stop: 'blackout' }); const script = bot.trace.filter((a) => a.t < MINUTES * 60);
async function follow(page, name, stops = []) {
  await page.evaluate(() => { document.getElementById('crank').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); // held for the first 10 minutes
  let t = 0; const seen = {};
  const go = async (to) => { while (to - t > 1e-6) { const d = Math.min(1, to - t); await page.clock.runFor(Math.round(d * 1000)); t += d; const ids = await page.evaluate(() => [...document.querySelectorAll('.page__title')].map((x) => x.textContent)); for (const id of ids) seen[id] ??= t / 60; } };
  const marks = [...stops.map((m) => ({ t: m * 60, shot: m })), ...script].sort((a, b) => a.t - b.t);
  for (const a of marks) {
    await go(Math.round(a.t * 10) / 10);
    if (a.shot) { const there = await page.evaluate(() => ['upgrades', 'beam'].map((n) => !document.querySelector(`[data-panel="${n}"]`).hidden && !document.querySelector(`.tabs [data-view="${n}"]`).hidden)); assert.deepEqual(there, [a.shot > 1, a.shot > 6.2], `${name}: panels at ${a.shot} min`);
      await fits(page, `${name} ${a.shot} min`); await shot(page, `${name}-${String(a.shot).replace('.', '_')}min`); continue; }
    const done = await page.evaluate((x) => { const b = document.querySelector(x); if (!b || b.getAttribute('aria-disabled')) return false; b.click(); return true; }, a.what === 'dial' ? '#dial' : a.kind === 'aim' ? `[data-aim="${a.what}"]` : a.kind === 'source' ? `[data-source="${a.what}"]` : `[data-upgrade="${a.what}"]`);
    if (!done) problems.push(`${name}: could not do ${a.kind} ${a.what} at ${a.t.toFixed(1)} s`);
  }
  await go(MINUTES * 60); return seen;
}

const sizes = { desktop: [1440, 900], phone: [375, 812] }; const key = 'before-dawn';
async function firstMinutes(name) {
  const [width, height] = sizes[name]; const page = await open({ width, height }, { deviceScaleFactor: shots ? 2 : 1 });
  const seen = await follow(page, name, [0.05, 5, 9.5]); const { state } = await saved(page);
  // The page and the simulation must tell the same game.
  const model = bot.series.find((x) => Math.abs(x.online - MINUTES * 60) < 0.01);
  assert.ok(Math.abs(state.earned / model.earned - 1) < 1e-3, `${name}: ${state.earned} Light instead of ${model.earned}`); assert.deepEqual(state.owned, model.owned);
  for (const [title, from, to] of [['La centrale', 0, 0.1], ['Nives, 8 anni', 1.5, 2.75], ['Un contatore senza nome', 2.25, 4], ["L'ago", 3, 5], ['Sul tetto', 5, 7.5], ["Torre dell'orologio", 7, 9.5]]) assert.ok(seen[title] >= from && seen[title] <= to, `${name}: "${title}" at ${seen[title]} min`);
  return { page, state, seen };
}

/** Saving, absences, languages, keyboard: on the game just played. */
async function habits({ page, state }) {
  const load = async (change, at = 0) => { // reload with the save moved back in time
    const d = JSON.parse(change); d.at -= at * 1000;
    await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem(v.slice(-40) + v.length + JSON.parse(v).at)) { sessionStorage.setItem(v.slice(-40) + v.length + JSON.parse(v).at, '1'); localStorage.setItem(k, v); } }, [key, JSON.stringify(d)]);
    await page.reload(); return (await saved(page)).state;
  };
  await page.evaluate(() => document.getElementById('crank').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  const now = JSON.stringify(await saved(page)); const base = JSON.parse(now).state;
  await page.reload(); const same = (await saved(page)).state; assert.ok(Math.abs(same.earned - base.earned) < 1e-6 * base.earned, 'a reload gives or takes Light');
  const expected = (seconds) => { const c = structuredClone(base); E.offline(cfg, c, seconds); return c.earned; };
  const near = (a, b, what) => assert.ok(Math.abs(a / b - 1) < 2e-3, `${what}: ${a} instead of ${b}`);
  near((await load(now, 8 * 3600)).earned, expected(8 * 3600), '8 hours away');
  assert.match(await page.locator('.page--away').first().innerText(), /Mentre non c'eri: 8\sh/); await shot(page, 'desktop-return');
  near((await load(now, 40 * 3600)).earned, expected(24 * 3600), '40 hours away count as 24'); assert.match(await page.locator('.page--away').first().innerText(), /Contano solo le prime/);
  near((await load(now, -5 * 3600)).earned, base.earned, 'clock set back');
  // Hidden for ten minutes: an absence, not play.
  const hide = (on) => page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  await load(now); await hide(true); await page.clock.runFor(600000); await hide(false); near((await saved(page)).state.earned, expected(600), '10 minutes hidden');
  // A broken save starts a new game and is set aside.
  
  const fresh = await page.context().newPage(); fresh.on('pageerror', (e) => problems.push(String(e))); await fresh.addInitScript((k) => { localStorage.setItem(k, '{broken'); }, key); await fresh.goto(url);
  assert.equal((await fresh.evaluate(() => localStorage.getItem('before-dawn-unreadable'))), '{broken'); assert.ok(await fresh.locator('#notice').isVisible());
  // The first tab has seen the save of the second one, and has stopped.
  await page.locator('#notice strong').waitFor(); assert.match(await page.locator('#notice').innerText(), /altra scheda/);
  // English, settings, keyboard.
  await fresh.click('#open-settings'); await fresh.check('[name="lang"][value="en"]'); await fresh.click('#close-settings');
  assert.equal(await fresh.evaluate(() => document.documentElement.lang), 'en'); assert.match(await fresh.locator('#log').innerText(), /The switchboard is dead/);
  await fresh.focus('#crank'); await fresh.keyboard.down(' '); await fresh.clock.runFor(1500); await fresh.keyboard.up(' '); const made = (await saved(fresh)).state.earned; assert.ok(made > 3.5 && made < 7.5, `keyboard crank: ${made}`);
  await fresh.click('#open-settings'); await fresh.click('#reset'); await fresh.click('#reset-yes'); await fresh.waitForLoadState(); await fresh.close();
}

/** The crank with a real mouse and with a real finger: held for 3 seconds, then one short press. */
async function hands() {
  for (const touch of [false, true]) {
    const page = await open({ width: 375, height: 812 }, { hasTouch: touch, isMobile: touch }); const box = await page.locator('#crank').boundingBox(); const at = { x: box.x + 60, y: box.y + 40 };
    const cdp = await page.context().newCDPSession(page); const finger = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [at] });
    const down = async () => { if (touch) await finger('touchStart'); else { await page.mouse.move(at.x, at.y); await page.mouse.down(); } }; const up = () => (touch ? finger('touchEnd') : page.mouse.up());
    const made = async () => (await saved(page)).state.earned / E.crankValue(cfg, E.newGame(cfg)); const who = touch ? 'finger' : 'mouse';
    await down(); await page.clock.runFor(3000); assert.equal(await page.locator('#crank-rate').innerText(), '+3,6 dalla manovella'); if (touch) await shot(page, 'crank-rate'); await up(); await page.clock.runFor(1000); assert.equal(await page.locator('#crank-rate').textContent(), '', `${who}: the crank has stopped`); const held = await made(); assert.ok(Math.abs(held - 12) <= 1, `${who}: ${held} turns in 3 seconds`);
    await down(); await up(); await page.clock.runFor(1000); assert.ok(Math.abs((await made()) - held - 1) < 1e-6, `${who}: a short press is one turn`); await page.context().close();
  }
}

/** A page that starts from a state of the simulation. */
async function resume(size, state, more) {
  const page = await open(size, more); const save = JSON.stringify({ game: key, version: 1, at: Date.parse('2026-01-01T08:00:01'), state });
  await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem(k, v); } }, [key, save]); await page.reload(); return page;
}

/** The first Blackout from the end of act 1, with its choices; then the wait, a choice left open, and the second one. */
async function lever(name) {
  const [width, height] = sizes[name]; const before = play(cfg, 'active', { stop: 'blackout', maxDays: 1 }).state;
  const page = await resume({ width, height }, before, { deviceScaleFactor: shots ? 2 : 1 }); const model = structuredClone((await saved(page)).state); const value = E.blackoutValue(cfg, model);
  assert.match(await page.locator('#lever').innerText(), /Stacca la corrente/); await shot(page, `${name}-lever`);
  await page.click('#lever'); const pick = (id) => page.locator(`#blackout input[value="${id}"]`);
  assert.match(await page.locator('#blackout-gain').innerText(), /^x1 → x8,/); await fits(page, 'blackout');
  for (const id of ['clockTower', 'bakery']) await pick(id).check(); assert.match(await page.locator('#blackout-count').innerText(), /2 di 3/);
  await pick('radioShop').check(); assert.ok(await pick('windStairs').isDisabled()); await pick('openDoor').check(); assert.ok(await pick('windStairs').isEnabled()); // the promise adds a place
  await pick('windStairs').check(); await pick('spareKeys').check(); assert.ok(!(await pick('windStairs').isChecked())); await shot(page, `${name}-blackout`);
  await page.click('#blackout-back'); assert.equal((await saved(page)).state.blackouts, 0); // "not yet" changes nothing
  await page.click('#lever'); for (const id of ['clockTower', 'bakery', 'spareKeys']) await pick(id).check(); await page.click('#blackout-go');
  let { state } = await saved(page); assert.equal(state.act, 2); assert.deepEqual(state.kept, ['clockTower', 'bakery']); assert.deepEqual(state.owned, [25, 25, 25, 10, 10, 0, 0, 0, 0, 0]); assert.equal(state.light, 0); assert.deepEqual(state.promises, { spareKeys: true });
  assert.ok(Math.abs(E.permanent(cfg, state) / value - 1) < 1e-9, 'the bonus is the one shown'); assert.ok(await page.evaluate(() => !document.getElementById('blackout').open)); await shot(page, `${name}-dark`);
  await page.clock.runFor(5000); assert.match(await page.locator('#log').innerText(), /Il primo Blackout/); assert.match(await page.locator('#lever').innerText(), /fra circa/); await shot(page, `${name}-after`);
  // One Kept Light is still free: it can be filled now, the others can no longer change.
  await page.click('#lever'); assert.ok(await pick('bakery').isDisabled()); await pick('radioShop').check(); await shot(page, `${name}-settle`); await page.click('#blackout-go'); ({ state } = await saved(page)); assert.deepEqual(state.kept, ['clockTower', 'bakery', 'radioShop']);
  // The place that follows is chosen in advance.
  if (name === 'phone') await page.click('#tabs [data-view="beam"]');
  const [first, second] = E.targets(cfg, state).map((p) => p.id); await page.click(`[data-aim="${first}"]`); if (second) { await page.click(`[data-queue="${second}"]`); assert.equal((await saved(page)).state.queue, second); } await shot(page, `${name}-queue`);
  // Hidden for a night: the second Blackout is ready and gives the first line of the Logbook.
  const hide = (on) => page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  await hide(true); await page.clock.fastForward(20 * 3600e3); await hide(false); await page.clock.runFor(200); assert.match(await page.locator('#lever').innerText(), /possibile/);
  await page.click('#lever'); assert.deepEqual(await page.$$eval('#blackout-lights :checked', (a) => a.map((x) => x.value).sort()), ['bakery', 'clockTower', 'radioShop']); await pick('neighbours').check(); await page.click('#blackout-go');
  ({ state } = await saved(page)); assert.equal(state.blackouts, 2); assert.ok(state.told.includes('log:1')); await page.reload(); assert.equal((await saved(page)).state.blackouts, 2);
  await page.context().close();
}

/** Usage: node tests/before-dawn.browser.mjs act1. The whole of act 1, sessions and absences included. */
async function wholeAct() {
  const b = play(cfg, 'active', { stop: 'blackout', maxDays: 1, trace: true }); const page = await open({ width: 1024, height: 768 }); let t = 0; let online = 0; let i = 0;
  const sel = (a) => (a.what === 'dial' ? '#dial' : a.kind === 'aim' ? `[data-aim="${a.what}"]` : a.kind === 'source' ? `[data-source="${a.what}"]` : `[data-upgrade="${a.what}"]`);
  const hide = (on) => page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  const crank = (on) => page.evaluate((o) => { const c = document.getElementById('crank'); clearInterval(window.hand); const send = (x) => c.dispatchEvent(new PointerEvent(x, { bubbles: true })); send('pointerup'); if (o === 'hold') send('pointerdown'); if (o === 'press') window.hand = setInterval(() => { send('pointerdown'); send('pointerup'); }, 500); }, on);
  let mode = ''; let late = 0;
  for (const x of b.sessions) {
    if (x.from > t) { await crank(''); await hide(true); await page.clock.fastForward(Math.round((x.from - t) * 1000)); await hide(false); t = x.from; mode = ''; }
    const to = Math.min(x.to, b.end.t);
    while (t < to - 1e-6) {
      const want = online < 600 ? 'hold' : online < 3600 ? 'press' : ''; if (want !== mode) { mode = want; await crank(mode); }
      while (i < b.trace.length && b.trace[i].t <= t + 0.05) {
        const a = b.trace[i]; const k = a.kind === 'source' ? b.purchases.find((p) => Math.abs(p.t - a.t) < 0.01)?.k ?? 1 : 1;
        const ok = await page.evaluate(([q, n]) => { const am = document.querySelector(`#amount button:nth-child(${n > 1 ? 2 : 1})`); if (am) am.click(); const e = document.querySelector(q); if (!e || e.getAttribute('aria-disabled')) return false; e.click(); return true; }, [sel(a), k]);
        if (!ok) { late += 1; if (t - a.t > 5) throw new Error(`act 1: stuck at ${(t / 60).toFixed(1)} min on ${a.kind} ${a.what} x${k}, Light ${(await saved(page)).state.light}`); break; } i += 1;
      }
      const next = Math.min(to, i < b.trace.length ? Math.max(t + 0.1, b.trace[i].t) : to, t + 30); const d = Math.max(0.1, Math.round((next - t) * 10) / 10); for (let ms = Math.round(d * 1000); ms > 0; ms -= 500) await page.clock.fastForward(Math.min(500, ms)); t += d; online += d; // the page catches up tick by tick
    }
  }
  const { state } = await saved(page); console.log(`act 1: ${(online / 60).toFixed(0)} min online, Light ${state.earned.toExponential(4)} against ${b.state.earned.toExponential(4)}, places ${state.revealed.length}, retries ${late}`);
  assert.ok(Math.abs(state.earned / b.state.earned - 1) < 0.01); assert.deepEqual(state.owned, b.state.owned); assert.ok(b.state.revealed.every((id) => state.revealed.includes(id)));
}

/** No horizontal scroll, and every control large enough, at the sizes of CLAUDE.md. */
async function layout(state) {
  for (const [w, h] of [[320, 640], [375, 667], [768, 1024], [960, 700], [1024, 768], [1440, 900]]) for (const lang of ['it', 'en']) {
    const page = await open({ width: w, height: h }, { locale: lang === 'it' ? 'it-IT' : 'en-US', reducedMotion: 'reduce' });
    const save = JSON.stringify({ game: key, version: 1, at: Date.parse('2026-01-01T08:00:01'), state }); await page.addInitScript(([k, v]) => { localStorage.setItem(k, v); }, [key, save]); await page.reload();
    for (const view of w < 960 ? ['sources', 'upgrades', 'beam', 'log'] : ['']) {
      if (view) await page.click(`#tabs [data-view="${view}"]`); await fits(page, `${w} ${lang} ${view}`); await shot(page, `size-${w}-${lang}${view && `-${view}`}`);
      const small = await page.evaluate(() => [...document.querySelectorAll('button, a')].filter((b) => b.offsetParent && !b.classList.contains('skip')).map((b) => [b.id || b.className || b.textContent, b.getBoundingClientRect()]).filter(([, r]) => r.width < 24 || r.height < 24 || r.right > innerWidth + 1 || r.left < -1).map(([n]) => n)); assert.deepEqual(small, [], `${w} ${lang}: too small or outside`);
      const cut = await page.evaluate(() => [...document.querySelectorAll('.top, .city, .board, .crank, .dial, .meter, .panel, .buy, .target, .tabs button')].filter((b) => b.offsetParent && [...b.querySelectorAll(':scope > *, .meter__digits > *, .board__text > *')].some((c) => { if (c.matches('.hidden, svg, .buy__fill, .target__bar')) return false; const [o, i] = [b.getBoundingClientRect(), c.getBoundingClientRect()]; return i.width && (i.right > o.right + 1 || i.left < o.left - 1); })).map((b) => b.className || b.textContent)); assert.deepEqual(cut, [], `${w} ${lang}: cut or overlapping`);
    }
    await page.context().close();
  }
}

try {
  if (process.argv.includes('act1')) { await wholeAct(); assert.deepEqual(problems, []); console.log('Act 1 in the browser: same as the simulation.'); } else {
  const [desktop, phone] = await Promise.all([firstMinutes('desktop'), firstMinutes('phone')]);
  console.log('minutes:', Object.entries(desktop.seen).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));
  await Promise.all([habits(desktop), hands(), lever('desktop'), lever('phone'), layout(phone.state)]);
  assert.deepEqual(problems, []); console.log('Before Dawn in the browser: all checks pass.');
  }
} finally { await browser.close(); server.close(); }
