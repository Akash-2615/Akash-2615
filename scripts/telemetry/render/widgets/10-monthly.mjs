/**
 * 10-monthly.mjs — 12-month contribution trend area + line (900 x 210).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderMonthly(data, th, themeName) {
  const id = `t-mo-${themeName}`;
  const W = 900;
  const H = 210;
  const tr = createTextRenderer(`mo${themeName[0]}`);
  const parts = [];

  const m = data.monthly;
  parts.push(tr.render('mono500', 'MONTHLY TREND · 12 MONTHS', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));
  parts.push(tr.render('inter600', `Peak: ${m.peakMonth}`, 24, 52, 16, { fill: th.textPrimary }));
  parts.push(tr.render('mono500', `Running total: ${fmtNum(m.runningTotal)}`, W - 24, 50, 11, { anchor: 'end', fill: th.accent }));

  const months = m.months || [];
  const maxVal = Math.max(1, ...months.map((x) => x.total));
  const x0 = 44;
  const x1 = W - 44;
  const yBase = 166;
  const yTop = 74;
  const chartH = yBase - yTop;
  const stepX = (x1 - x0) / Math.max(1, months.length - 1);

  const pts = months.map((x, idx) => {
    const px = +(x0 + idx * stepX).toFixed(1);
    const py = +(yBase - (x.total / maxVal) * chartH).toFixed(1);
    return { px, py, ...x };
  });

  if (pts.length > 1) {
    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.px} ${p.py}`).join(' ');
    const areaD = `${lineD} L ${pts[pts.length - 1].px} ${yBase} L ${pts[0].px} ${yBase} Z`;
    const pathId = `${id}-path`;

    parts.push(`<path d="${areaD}" fill="url(#${id}-area)"/>`);
    parts.push(`<path id="${pathId}" d="${lineD}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);

    // Signature motion: dot traveling along the line
    parts.push(
      `<circle r="4" fill="${th.accent}">` +
        `<animateMotion dur="8s" repeatCount="indefinite"><mpath href="#${pathId}"/></animateMotion>` +
      `</circle>`
    );
  }

  pts.forEach((p) => {
    parts.push(`<circle cx="${p.px}" cy="${p.py}" r="2.8" fill="${th.surfTop}" stroke="${th.accent}" stroke-width="1.5"/>`);
    parts.push(tr.render('mono500', p.label.slice(0, 3), p.px, yBase + 18, 9.5, { anchor: 'middle', fill: p.label === m.peakMonth ? th.accent : th.textTertiary }));
    const deltaTxt = p.delta === 0 ? '0' : `${p.delta > 0 ? '+' : ''}${p.delta}`;
    parts.push(tr.render('mono500', deltaTxt, p.px, yBase + 31, 8.5, { anchor: 'middle', fill: p.delta > 0 ? th.green : p.delta < 0 ? th.red : th.textTertiary }));
  });

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: `Monthly Trend — Peak: ${m.peakMonth}, Total: ${fmtNum(m.runningTotal)}`,
    desc: months.map((x) => `${x.label}: ${x.total}`).join(', '),
    defsExtra: `<linearGradient id="${id}-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${th.accent}" stop-opacity="0.24"/><stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/></linearGradient>`,
    body: parts.join(''),
    tr,
  });
}
