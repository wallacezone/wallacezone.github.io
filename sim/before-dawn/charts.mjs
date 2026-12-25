// Before Dawn: static SVG charts for the report. No dependencies.
const INK = '#191919'; const SOFT = '#666666'; const GRID = '#e4e4e4';
export const COLORS = { active: '#257de0', optimizer: '#f47230', idle: '#00b894' };
const NAMES = { active: 'Active', optimizer: 'Optimizer', idle: 'Idle' };
const W = 860; const H = 420; const L = 74; const R = 96; const T = 72; const B = 52;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, s, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${o.fill ?? SOFT}" font-size="${o.size ?? 12}" text-anchor="${o.anchor ?? 'start'}"${o.bold ? ' font-weight="600"' : ''}>${esc(s)}</text>`;
const frame = (h, title, sub, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="t d" font-family="system-ui, sans-serif"><title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc><rect width="${W}" height="${h}" fill="#ffffff"/>${text(16, 26, title, { fill: INK, size: 16, bold: true })}${text(16, 46, sub)}${body}</svg>\n`;
const legend = (keys, y = 64) => keys.map((k, i) => `<line x1="${L + i * 110}" x2="${L + 18 + i * 110}" y1="${y}" y2="${y}" stroke="${COLORS[k]}" stroke-width="2"/>${text(L + 24 + i * 110, y + 4, NAMES[k])}`).join('');
const sup = (n) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');

/** Line chart with a logarithmic y axis. series: {key: [[x, y], ...]}; ticks: [[value, label], ...]; labels: {key: anchor} names a line at its end. */
export function logLines({ title, sub, desc, series, xMax, xStep, xLabel, ticks, limit, labels = {} }) {
  const lo = Math.log10(ticks[0][0]); const hi = Math.log10(ticks.at(-1)[0]); const h = H + 20; const top = T + 20;
  const px = (x) => L + (x / xMax) * (W - L - R); const py = (y) => top + (1 - (Math.log10(y) - lo) / (hi - lo)) * (h - top - B);
  let body = legend(Object.keys(series), 70);
  for (const [v, label] of ticks) body += `<line x1="${L}" x2="${W - R}" y1="${py(v).toFixed(1)}" y2="${py(v).toFixed(1)}" stroke="${GRID}"/>${text(L - 8, py(v) + 4, label, { anchor: 'end' })}`;
  for (let x = 0; x <= xMax; x += xStep) body += text(px(x), h - B + 20, x, { anchor: 'middle' });
  body += text(L + (W - L - R) / 2, h - 10, xLabel, { anchor: 'middle' });
  if (limit) body += `<line x1="${L}" x2="${W - R}" y1="${py(limit[0]).toFixed(1)}" y2="${py(limit[0]).toFixed(1)}" stroke="${INK}" stroke-dasharray="4 4"/>${text(W - R + 6, py(limit[0]) + 4, limit[1], { fill: INK })}`;
  for (const [k, pts] of Object.entries(series)) {
    const ok = pts.filter(([, y]) => y >= ticks[0][0]);
    body += `<polyline fill="none" stroke="${COLORS[k]}" stroke-width="2" stroke-linejoin="round" points="${ok.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ')}"/>`;
    if (labels[k]) { const [ex, ey] = ok.at(-1); body += text(px(ex) + (labels[k] === 'end' ? 0 : 6), py(ey) + (labels[k] === 'end' ? -8 : 4), NAMES[k], { fill: INK, anchor: labels[k] }); }
  }
  return frame(h, title, sub, desc, body);
}
/** Ticks at powers of ten, every `every` decades. */
export const decades = (from, to, every) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => [10 ** (from + i * every), `10${sup(from + i * every)}`]);

/** One row for each parameter: a line from the value at the low factor to the value at the high one. */
export function ranges({ title, sub, desc, rows, max, window: [a, b], base, off }) {
  const left = 210; const right = 40; const step = 26; const top = 92; const h = top + rows.length * step + 46; const px = (v) => left + (Math.min(v, max) / max) * (W - left - right);
  let body = `<circle cx="${left}" cy="66" r="4.5" fill="#fff" stroke="${COLORS.active}" stroke-width="2"/>${text(left + 10, 70, '-20%')}<circle cx="${left + 66}" cy="66" r="5" fill="${COLORS.active}"/>${text(left + 76, 70, '+20%')}${text(left + 130, 70, 'Grey band: accepted window. Dashed line: current value')}`;
  body += `<rect x="${px(a)}" y="${top - 10}" width="${px(b) - px(a)}" height="${rows.length * step + 6}" fill="#f1f1f1"/><line x1="${px(base)}" x2="${px(base)}" y1="${top - 10}" y2="${top + rows.length * step - 4}" stroke="${INK}" stroke-dasharray="4 4"/>`;
  for (let v = 0; v <= max; v += 2) body += text(px(v), h - 26, v, { anchor: 'middle' });
  rows.forEach(({ label, low, high }, i) => {
    const y = top + i * step + 6; body += text(left - 12, y + 4, label, { anchor: 'end', fill: INK });
    body += `<line x1="${px(low)}" x2="${px(high)}" y1="${y}" y2="${y}" stroke="${COLORS.active}" stroke-width="2"/>`;
    for (const [v, fill] of [[low, '#fff'], [high, COLORS.active]]) body += `<circle cx="${px(v)}" cy="${y}" r="5" fill="${fill}" stroke="${COLORS.active}" stroke-width="2"/>`;
    if (low > max || high > max) body += text(W - right - 8, y - 6, off, { anchor: 'end' });
  });
  return frame(h, title, sub, desc, body + text(left + (W - left - right) / 2, h - 8, 'Day of Dawn, Active', { anchor: 'middle' }));
}
