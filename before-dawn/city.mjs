// Before Dawn: the drawing of the city. It only shows the state and never changes it.
// West is on the left. The stars never move, and the flags always point east.
const NS = 'http://www.w3.org/2000/svg';
const GROUND = 470; const LAMP = [1121, 214]; // the searchlight on the roof of the power station

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
}
/** A small repeatable generator, so that the city is the same for everyone and at every visit. */
function dice(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }

// Places of act 1: where the light falls, the outline, and the windows that come back on.
const PLACES = {
  clockTower: { at: [640, 210], d: 'M612 470V190L640 128L668 190V470Z', lit: [[633, 260], [633, 300], [633, 340], [633, 380]], extra: (g) => { el('circle', { class: 'face', cx: 640, cy: 212, r: 17 }, g); el('path', { class: 'hands', d: 'M640 212V200M640 212L648 217' }, g); } },
  bakery: { at: [812, 408], d: 'M768 470V404L812 372L856 404V470ZM836 388V356H848V398Z', lit: [[782, 424], [806, 424], [830, 424]] },
  windStairs: { at: [952, 380], d: 'M900 470V440H920V416H940V392H960V368H980V344H1000V470Z', lit: [[985, 360], [945, 408]] },
  radioShop: { at: [500, 390], d: 'M462 470V382H538V470ZM496 382V318H499V382ZM484 336H511V339H484Z', lit: [[474, 400], [494, 400], [514, 400]] },
  glassworks: { at: [300, 396], d: 'M240 470V400L270 372V400L300 372V400L330 372V400H362V470ZM346 400V330H356V400Z', lit: [[254, 420], [282, 420], [310, 420], [336, 420]] },
  logbook: { at: [120, 400], d: 'M78 470V396H88V384H152V396H162V470ZM114 384V366H126V384Z', lit: [[92, 412], [140, 412]] },
};

export function drawCity(svg) {
  svg.textContent = ''; const roll = dice(41);
  const defs = el('defs', {}, svg);
  const sky = el('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, class: 'sky-top' }, sky); el('stop', { offset: 1, class: 'sky-low' }, sky);
  const ray = el('linearGradient', { id: 'ray', gradientUnits: 'userSpaceOnUse', x1: LAMP[0], y1: LAMP[1], x2: 0, y2: 400 }, defs);
  el('stop', { offset: 0, class: 'ray-near' }, ray); el('stop', { offset: 1, class: 'ray-far' }, ray);
  el('rect', { width: 1200, height: 520, fill: 'url(#sky)' }, svg);

  const stars = el('g', { class: 'stars' }, svg);
  for (let i = 0; i < 80; i += 1) el('circle', { cx: (roll() * 1200).toFixed(0), cy: (roll() ** 1.4 * 300).toFixed(0), r: (0.6 + roll() * 0.9).toFixed(1), opacity: (0.35 + roll() * 0.65).toFixed(2) }, stars);

  const far = el('g', { class: 'far' }, svg);
  for (let x = -10; x < 1200;) { const w = 46 + roll() * 70; const h = 110 + roll() * 150; el('rect', { x: x.toFixed(0), y: (GROUND - h).toFixed(0), width: (w + 1).toFixed(0), height: h.toFixed(0) }, far); x += w; }

  const beam = el('path', { class: 'ray', fill: 'url(#ray)' }, svg);

  // ---------- houses and their windows ----------
  const near = el('g', { class: 'near' }, svg); const glass = el('g', { class: 'glass' }, svg);
  const gaps = [[72, 168], [234, 368], [456, 544], [604, 676], [762, 862], [894, 1006]]; // room for the places
  const windows = []; let roof = 350; let x = 0; let first = null;
  while (x < 1050) {
    const gap = gaps.find(([a, b]) => x >= a - 26 && x < b);
    if (gap) { x = gap[1]; continue; }
    const next = Math.min(1050, ...gaps.filter(([a]) => a > x).map(([a]) => a));
    const w = Math.min(next - x, 48 + Math.floor(roll() * 4) * 12); const h = 120 + Math.floor(roll() * 9) * 20; const y = GROUND - h;
    el('rect', { x, y, width: w, height: h }, near); if (x <= 719 && x + w > 719) roof = y;
    if (roll() < 0.35) el('rect', { x: x + 8, y: y - 12, width: 14, height: 12 }, near);
    if (roll() < 0.25) { el('rect', { x: x + w - 12, y: y - 34, width: 2, height: 34 }, near); el('path', { class: 'flag', d: `M${x + w - 10} ${y - 34}l17 4l-17 5Z` }, near); }
    const cols = Math.floor((w - 8) / 14); const left = x + (w - cols * 14 + 6) / 2;
    for (let r = 0; r < Math.floor((h - 26) / 20); r += 1) for (let c = 0; c < cols; c += 1) windows.push(el('rect', { x: left + c * 14, y: y + 12 + r * 20, width: 8, height: 11 }, glass));
    x += w;
  }
  for (let i = windows.length - 1; i > 0; i -= 1) { const j = Math.floor(roll() * (i + 1)); [windows[i], windows[j]] = [windows[j], windows[i]]; }
  // The first window to light up is on the third floor, near the station.
  first = windows.findIndex((w) => { const wx = +w.getAttribute('x'); const wy = +w.getAttribute('y'); return wx > 690 && wx < 760 && wy > 380 && wy < 415; });
  if (first > 0) [windows[0], windows[first]] = [windows[first], windows[0]];

  // ---------- the power station ----------
  el('path', { class: 'station', d: 'M1050 470V300H1086V250H1160V300H1200V470ZM1172 300V190H1186V300Z' }, svg);
  el('path', { class: 'station', d: 'M1112 250V228H1130V250Z' }, svg);
  const lamp = el('circle', { class: 'lamp', cx: LAMP[0], cy: LAMP[1], r: 9 }, svg);
  for (const wx of [1062, 1098, 1122, 1146]) el('rect', { class: 'work', x: wx, y: 330, width: 10, height: 26 }, svg);

  // ---------- places ----------
  const places = {}; const placeLayer = el('g', {}, svg);
  for (const [id, p] of Object.entries(PLACES)) {
    const g = el('g', { class: 'place', 'data-place': id }, placeLayer);
    el('path', { class: 'shape', d: p.d }, g); p.extra?.(g);
    for (const [wx, wy] of p.lit) el('rect', { class: 'pane', x: wx, y: wy, width: 14, height: 14 }, g);
    places[id] = g;
  }

  // ---------- lights outside ----------
  const out = el('g', { class: 'outside' }, svg);
  el('rect', { class: 'street', x: 0, y: GROUND, width: 1200, height: 50 }, out);
  const spread = (n, make) => { const all = Array.from({ length: n }, (_, i) => make(i)); return all; };
  const lights = {
    gasLantern: spread(40, (i) => { const lx = 1040 - ((i * 7) % 40) * 26; const g = el('g', { class: 'gas' }, out); el('path', { d: `M${lx} 486V462` }, g); el('circle', { class: 'halo', cx: lx, cy: 460, r: 9 }, g); el('circle', { cx: lx, cy: 460, r: 3 }, g); return g; }),
    arcLamp: spread(12, (i) => { const lx = 1022 - ((i * 5) % 12) * 88; const g = el('g', { class: 'arc' }, out); el('path', { d: `M${lx} 494V424` }, g); el('circle', { class: 'halo', cx: lx, cy: 422, r: 18 }, g); el('circle', { cx: lx, cy: 422, r: 4 }, g); return g; }),
    neonSign: [el('g', { class: 'neon' }, out)],
    floodlight: spread(6, (i) => { const lx = 392 + i * 11; const g = el('g', { class: 'flood' }, out); el('circle', { class: 'halo', cx: lx, cy: 300, r: 16 }, g); el('circle', { cx: lx, cy: 300, r: 4 }, g); return g; }),
  };
  const sign = lights.neonSign[0]; el('path', { d: `M690 ${roof}v-10M748 ${roof}v-10` }, sign); el('rect', { x: 677, y: roof - 44, width: 84, height: 34, rx: 2 }, sign);
  const words = [30, 17].map((up) => el('text', { x: 719, y: roof - up, 'text-anchor': 'middle' }, sign));
  const west = el('text', { class: 'side', x: 14, y: 28 }, svg); const east = el('text', { class: 'side', x: 1186, y: 28, 'text-anchor': 'end' }, svg);

  let shown = ''; let lit = 0;
  return {
    /** view: {candles, lamps, gasLantern, arcLamp, neonSign, floodlight, open, found, lit, target, progress, size: [width, height] of the drawing} */
    update(view) {
      const key = JSON.stringify(view); if (key === shown) return; shown = key;
      const candles = Math.min(view.candles, Math.floor(windows.length * 0.55)); const lamps = Math.min(view.lamps, windows.length - Math.floor(windows.length * 0.55));
      // Candles and oil lamps take turns, so the first window is always a candle.
      const total = candles + lamps; let oil = 0;
      for (let i = 0; i < Math.max(total, lit); i += 1) {
        const isOil = i < total && oil < lamps && (i % 2 === 1 || i - oil >= candles); if (isOil) oil += 1;
        windows[i].setAttribute('class', i >= total ? '' : isOil ? 'oil' : 'candle');
      }
      lit = total;
      for (const k of Object.keys(lights)) lights[k].forEach((g, i) => g.classList.toggle('on', i < view[k]));
      for (const [id, g] of Object.entries(places)) {
        const done = view.lit.includes(id); const aimed = view.target === id;
        g.setAttribute('class', `place${done ? ' place--done' : aimed ? ' place--aimed' : view.found.includes(id) ? ' place--found' : view.open.includes(id) ? ' place--open' : ''}`);
        g.style.setProperty('--seen', aimed ? (0.15 + 0.75 * view.progress).toFixed(3) : 0);
      }
      const at = PLACES[view.target]?.at; beam.style.display = at ? '' : 'none'; lamp.classList.toggle('on', !!at);
      if (at) {
        const [dx, dy] = [at[0] - LAMP[0], at[1] - LAMP[1]]; const len = Math.hypot(dx, dy); const [nx, ny] = [(-dy / len) * 52, (dx / len) * 52];
        const far1 = [at[0] + (dx / len) * 60, at[1] + (dy / len) * 60];
        beam.setAttribute('d', `M${LAMP[0]} ${LAMP[1]}L${far1[0] + nx} ${far1[1] + ny}L${far1[0] - nx} ${far1[1] - ny}Z`);
        ray.setAttribute('x2', far1[0]); ray.setAttribute('y2', far1[1]);
      }
      // The city is wider than most screens: show the part from the place in the light towards the station.
      const [cw, ch] = view.size; const high = Math.min(ch < 260 ? 390 : 520, (1200 * ch) / cw); const wide = Math.min(1200, high * (cw / ch || 1)); const top = 520 - high;
      const from = Math.max(0, Math.min(1200 - wide, (at ?? [1200])[0] - 110));
      svg.setAttribute('viewBox', `${from.toFixed(0)} ${top.toFixed(0)} ${wide.toFixed(0)} ${high.toFixed(0)}`);
      for (const [side, sx] of [[west, from + 14], [east, from + wide - 14]]) { side.setAttribute('x', sx.toFixed(0)); side.setAttribute('y', (top + 28).toFixed(0)); }
    },
    label(t) { const w = t('neon').split(' '); words[0].textContent = w.slice(0, 2).join(' '); words[1].textContent = w.slice(2).join(' '); west.textContent = t('west'); east.textContent = t('east'); },
  };
}
