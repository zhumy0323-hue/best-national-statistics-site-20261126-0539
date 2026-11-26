// Hand-written SVG charts. No libraries, no network: every chart is drawn from the
// site's own data in data.js and rendered inline in the page.

const NS = 'http://www.w3.org/2000/svg';
const BLUE = '#1d4ed8';
const TEAL = '#0d9488';
const AMBER = '#d97706';
const SLATE = '#475569';
const GRID = '#e2e8f0';

function svgEl(tag, attrs, children = '') {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ');
  return `<${tag} ${a}>${children}</${tag}>`;
}

function niceTicks(min, max, count = 4) {
  const step = (max - min) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const s = nice * mag;
  const lo = Math.floor(min / s) * s;
  const ticks = [];
  for (let v = lo; v <= max + s * 0.001; v += s) ticks.push(v);
  return ticks;
}

function fmtTick(v) {
  if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(v % 1000000 ? 1 : 0) + 'm';
  if (Math.abs(v) >= 1000) return (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k';
  return String(Math.round(v * 10) / 10);
}

// Line chart over YEARS. values: number[], labels: year strings.
export function lineChart({ values, labels, color = BLUE, height = 260, format = (v) => String(v), title = '' }) {
  const W = 720, H = height, PL = 56, PR = 16, PT = 14, PB = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const pad = (max - min) * 0.12 || 1;
  const lo = min - pad, hi = max + pad;
  const x = (i) => PL + (i * (W - PL - PR)) / (values.length - 1);
  const y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  let g = '';
  for (const t of niceTicks(lo, hi)) {
    const yy = y(t);
    g += svgEl('line', { x1: PL, y1: yy, x2: W - PR, y2: yy, stroke: GRID, 'stroke-width': 1 });
    g += svgEl('text', { x: PL - 8, y: yy + 4, 'text-anchor': 'end', 'font-size': 12, fill: SLATE }, fmtTick(t));
  }
  const area = `M ${x(0)} ${y(values[0])} ` + values.map((v, i) => `L ${x(i)} ${y(v)}`).join(' ') +
    ` L ${x(values.length - 1)} ${H - PB} L ${x(0)} ${H - PB} Z`;
  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  g += svgEl('path', { d: area, fill: color, opacity: 0.08 });
  g += svgEl('path', { d: line, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  values.forEach((v, i) => {
    g += svgEl('circle', { cx: x(i), cy: y(v), r: 3.5, fill: '#fff', stroke: color, 'stroke-width': 2 },
      `<title>${labels[i]}: ${format(v)}</title>`);
  });
  labels.forEach((lb, i) => {
    if (i % 2 === 0) g += svgEl('text', { x: x(i), y: H - 8, 'text-anchor': 'middle', 'font-size': 12, fill: SLATE }, lb);
  });
  const t = title ? svgEl('text', { x: PL, y: 12, 'font-size': 13, 'font-weight': 600, fill: '#0f172a' }, title) : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title || 'Line chart'}" style="width:100%;height:auto;display:block">${t}${g}</svg>`;
}

// Vertical bar chart.
export function barChart({ values, labels, color = TEAL, height = 260, format = (v) => String(v), title = '' }) {
  const W = 720, H = height, PL = 56, PR = 16, PT = 14, PB = 30;
  const max = Math.max(...values) * 1.08;
  const min = Math.min(0, Math.min(...values));
  const y = (v) => PT + (1 - (v - min) / (max - min)) * (H - PT - PB);
  const bw = (W - PL - PR) / values.length;
  let g = '';
  for (const t of niceTicks(min, max)) {
    const yy = y(t);
    g += svgEl('line', { x1: PL, y1: yy, x2: W - PR, y2: yy, stroke: GRID, 'stroke-width': 1 });
    g += svgEl('text', { x: PL - 8, y: yy + 4, 'text-anchor': 'end', 'font-size': 12, fill: SLATE }, fmtTick(t));
  }
  values.forEach((v, i) => {
    const bx = PL + i * bw + bw * 0.18;
    g += svgEl('rect', { x: bx.toFixed(1), y: y(v).toFixed(1), width: (bw * 0.64).toFixed(1), height: (y(0) - y(v)).toFixed(1), rx: 3, fill: color },
      `<title>${labels[i]}: ${format(v)}</title>`);
    g += svgEl('text', { x: (bx + bw * 0.32).toFixed(1), y: H - 8, 'text-anchor': 'middle', 'font-size': 12, fill: SLATE }, labels[i]);
  });
  const t = title ? svgEl('text', { x: PL, y: 12, 'font-size': 13, 'font-weight': 600, fill: '#0f172a' }, title) : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title || 'Bar chart'}" style="width:100%;height:auto;display:block">${t}${g}</svg>`;
}

// Horizontal bars for categories (age bands, sectors, regions).
export function hbarChart({ items, format = (v) => String(v), color = BLUE, title = '' }) {
  const W = 720, rowH = 34, PT = title ? 30 : 8, PB = 8;
  const H = PT + items.length * rowH + PB;
  const max = Math.max(...items.map((d) => d.value));
  const labelW = 150;
  let g = '';
  items.forEach((d, i) => {
    const yy = PT + i * rowH;
    const w = ((W - labelW - 90) * d.value) / max;
    g += svgEl('text', { x: 0, y: yy + 17, 'font-size': 13, fill: '#0f172a' }, d.label);
    g += svgEl('rect', { x: labelW, y: yy + 4, width: Math.max(2, w).toFixed(1), height: 18, rx: 3, fill: d.color || color },
      `<title>${d.label}: ${format(d.value)}</title>`);
    g += svgEl('text', { x: labelW + Math.max(2, w) + 8, y: yy + 17, 'font-size': 12, fill: SLATE }, format(d.value));
  });
  const t = title ? svgEl('text', { x: 0, y: 16, 'font-size': 13, 'font-weight': 600, fill: '#0f172a' }, title) : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title || 'Bar chart'}" style="width:100%;height:auto;display:block">${t}${g}</svg>`;
}

// Donut chart with a legend.
export function donutChart({ items, title = '' }) {
  const size = 260, cx = 130, cy = 130, r = 95, ir = 58;
  const total = items.reduce((a, d) => a + d.value, 0);
  const colors = ['#1d4ed8', '#0d9488', '#d97706', '#7c3aed', '#db2777', '#475569'];
  let a0 = -Math.PI / 2;
  let paths = '';
  items.forEach((d, i) => {
    const frac = d.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    paths += svgEl('path', {
      d: `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z`,
      fill: colors[i % colors.length], stroke: '#fff', 'stroke-width': 2,
    }, `<title>${d.label}: ${d.value}%</title>`);
    a0 = a1;
  });
  const legend = items.map((d, i) =>
    `<li><span class="swatch" style="background:${colors[i % colors.length]}"></span>${d.label} <strong>${d.value}%</strong></li>`).join('');
  const t = title ? `<h3>${title}</h3>` : '';
  return `<div class="donut-wrap">${t}<div class="donut-flex"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${title || 'Donut chart'}" style="width:220px;height:220px;flex:none">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="700" fill="#0f172a">${total}%</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="${SLATE}">of all jobs</text></svg><ul class="legend">${legend}</ul></div></div>`;
}
