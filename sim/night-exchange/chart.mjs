// Night Exchange: a line chart with a logarithmic vertical axis, as a static SVG.
const COLORS = ['#257de0', '#f47230', '#00b894']; const W = 860; const H = 420; const L = 64; const R = 100; const T = 64; const B = 44;

/** `lines`: [{name, points: [[day, value]], marks: [day]}]. A mark is a Transfer. `step` is the number of powers of ten between grid lines. */
export function logChart({ title, note, lines, step = 4 }) {
  const all = lines.flatMap((l) => l.points.filter((p) => p[1] > 0)); const days = Math.ceil(Math.max(...all.map((p) => p[0])));
  const lo = Math.floor(Math.log10(Math.min(...all.map((p) => p[1]))) / step) * step; const hi = Math.ceil(Math.log10(Math.max(...all.map((p) => p[1]))) / step) * step;
  const x = (d) => +(L + (W - L - R) * d / days).toFixed(1); const y = (v) => +(T + (H - T - B) * (1 - (Math.log10(v) - lo) / (hi - lo))).toFixed(1);
  const text = (px, py, s, more = '') => `<text x="${px}" y="${py}" ${more}>${s}</text>`; const o = [];
  for (let p = lo; p <= hi; p += step) o.push(`<line x1="${L}" x2="${W - R}" y1="${y(10 ** p)}" y2="${y(10 ** p)}" stroke="#e7e7e7"/>`, text(L - 8, y(10 ** p) + 4, `10<tspan dy="-5" font-size="9">${p}</tspan>`, 'text-anchor="end"'));
  for (let d = 0; d <= days; d += 2) o.push(text(x(d), H - B + 18, d, 'text-anchor="middle"')); o.push(text((L + W - R) / 2, H - 8, 'Days since the start', 'text-anchor="middle"'));
  lines.forEach((l, i) => {
    const pts = l.points.filter((p) => p[1] > 0); const end = pts.at(-1); const c = COLORS[i];
    o.push(`<path d="M${pts.map((p) => `${x(p[0])} ${y(p[1])}`).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`);
    for (const d of l.marks ?? []) { const p = pts.findLast((q) => q[0] <= d); if (p) o.push(`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="4" fill="${c}" stroke="#fff" stroke-width="2"/>`); }
    o.push(text(x(end[0]) + 8, y(end[1]) + 4 + (l.shift ?? 0), l.name, 'fill="#191919"'));
    o.push(`<line x1="${L + i * 110}" x2="${L + 18 + i * 110}" y1="46" y2="46" stroke="${c}" stroke-width="3"/>`, text(L + 24 + i * 110, 50, l.name));
  });
  const label = `${title}. ${note}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}" font-family="system-ui, sans-serif" font-size="12" fill="#666">\n<rect width="${W}" height="${H}" fill="#fff"/>\n${text(16, 24, title, 'font-size="15" font-weight="600" fill="#191919"')}\n${text(L + 340, 50, note)}\n${o.join('\n')}\n</svg>\n`;
}
