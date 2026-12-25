// Static SVG charts of the whole game, written by run.mjs.
const DAY = 86400, W = 900, H = 460, L = 78, R = 24, T = 64, B = 52;
const COLOR = { active: '#257de0', optimizer: '#f47230', idle: '#00a888' }, NAME = { active: 'Active', optimizer: 'Optimizer', idle: 'Idle' };
const INK = '#191919', SOFT = '#666666', GRID = '#e7e7e7', AXIS = '#c2c2c2';
const sup = n => String(n).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const text = (x, y, s, o = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${o}>${s}</text>`;

// series: [{ name, points: [[x, y]] }].
function chart({ title, note, xLabel, yLabel, xMax, xStep, y, ticks, series, dots = [] }) {
  const X = v => L + v / xMax * (W - L - R), Y = v => H - B - y(v) * (H - T - B);
  let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" font-family="system-ui, sans-serif" font-size="13" fill="${SOFT}"><title>${title}</title><desc>${note}</desc><rect width="${W}" height="${H}" fill="#ffffff"/>`;
  o += text(L, 24, title, `font-size="17" font-weight="600" fill="${INK}"`) + text(L, 45, note);
  for (const [v, label] of ticks) o += `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${GRID}"/>` + text(L - 8, Y(v) + 4, label, 'text-anchor="end"');
  for (let v = 0; v <= xMax + 1e-9; v += xStep) o += text(X(v), H - B + 20, v, 'text-anchor="middle"');
  o += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="${AXIS}"/>` + text((L + W - R) / 2, H - 12, xLabel, 'text-anchor="middle"') + text(16, T + (H - T - B) / 2, yLabel, `text-anchor="middle" transform="rotate(-90 16 ${T + (H - T - B) / 2})"`);
  for (const s of series) o += `<polyline fill="none" stroke="${COLOR[s.name]}" stroke-width="2" stroke-linejoin="round" points="${s.points.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')}"/>`;
  for (const d of dots) o += `<circle cx="${X(d.x).toFixed(1)}" cy="${Y(d.y).toFixed(1)}" r="5" fill="${COLOR[d.name]}" stroke="#ffffff" stroke-width="2"/>`;
  let lx = W - R; // legend, right to left, on the line of the title
  for (const s of [...series].reverse()) { lx -= NAME[s.name].length * 7.5 + 26; o += `<circle cx="${lx.toFixed(1)}" cy="19" r="5" fill="${COLOR[s.name]}"/>` + text(lx + 10, 24, NAME[s.name], `fill="${INK}"`); }
  return o + '</svg>\n';
}
const log = (lo, hi) => v => Math.max(0, (Math.log10(Math.max(v, 1e-9)) - lo) / (hi - lo));
const powers = (lo, hi, by) => { const t = []; for (let e = lo; e <= hi; e += by) t.push([10 ** e, `10${sup(e)}`]); return t; };

export function charts(runs) {
  const last = Math.max(...runs.map(r => r.s.t)) / DAY, xMax = Math.ceil(last / 2) * 2, out = {};
  // Output, one point per hour of play time at most, dots on the New Editions
  const S = runs.map(r => ({ name: r.name, points: r.series.filter((x, i) => x[3] > 0 && (r.name === 'idle' || i % 3 === 0 || i === r.series.length - 1)).map(x => [x[0] / DAY, x[3]]) }));
  const top = Math.ceil(Math.log10(Math.max(...S.flatMap(s => s.points.map(p => p[1])))) / 5) * 5;
  out['chart-output.svg'] = chart({ title: 'Output over the whole game', note: 'Signs per second, unattended, logarithmic scale. Every fall is a Scrape or a New Edition; dots are the New Editions.',
    xLabel: 'Days since the start', yLabel: 'Signs per second', xMax, xStep: 2, y: log(-1, top), ticks: powers(0, top, 5), series: S,
    dots: runs.flatMap(r => r.resets.filter(x => x.kind === 'edition').map(x => ({ name: r.name, x: x.t / DAY, y: x.goal }))) });
  out['chart-texts.svg'] = chart({ title: 'Texts read', note: `Words and margin notes, "river" included. The game ends when all ${61 + 21} are read.`,
    xLabel: 'Days since the start', yLabel: 'Texts read', xMax, xStep: 2, y: v => v / 82, ticks: [0, 20, 40, 60, 80].map(v => [v, v]),
    series: runs.map(r => ({ name: r.name, points: [[0, 1], ...r.reads.filter(x => /^(word|note)/.test(x.id)).flatMap((x, i) => [[x.t / DAY, i + 1], [x.t / DAY, i + 2]])] })) });
  // Waits between purchases, longest in each hour online
  const pl = runs.filter(r => r.name !== 'idle');
  out['chart-waits.svg'] = chart({ title: 'Longest wait for a purchase, by hour of play', note: 'Time online after the first 10 minutes, waits with a reset available included. Logarithmic scale. The limit of P2 is 600 s.',
    xLabel: 'Hours online', yLabel: 'Seconds', xMax: Math.ceil(Math.max(...pl.map(r => r.online)) / 3600 / 2) * 2, xStep: 4, y: log(0, 3), ticks: [1, 10, 60, 180, 600].map(v => [v, v]),
    series: pl.map(r => { const h = []; for (const x of r.log) if (x.online > 600) { const k = Math.floor(x.online / 3600); h[k] = Math.max(h[k] ?? 0, x.gap); } return { name: r.name, points: h.map((v, k) => [k + .5, Math.max(1, v ?? 1)]) }; }) });
  return out;
}
