/**
 * 17-stars.mjs — Cumulative stars step chart + top 5 starred repos (440 x 244).
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderStars(data, th, themeName) {
  const id = `t-sr-${themeName}`;
  const W = 440;
  const H = 244;
  const tr = createTextRenderer(`sr2${themeName[0]}`);
  const parts = [];

  const s = data.stars;
  parts.push(tr.render('mono500', 'STARS EARNED', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  if (s.total === 0 || (s.series || []).length === 0) {
    parts.push(`<rect x="22" y="54" width="${W - 44}" height="156" rx="12" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1" stroke-dasharray="4 4"/>`);
    parts.push(tr.render('inter500', '0 stars earned across public repositories yet', W / 2, 134, 12, { anchor: 'middle', fill: th.textSecondary }));
  } else {
    parts.push(tr.render('inter600', `${fmtNum(s.total)} total`, 22, 54, 18, { fill: th.textPrimary }));
    parts.push(tr.render('mono500', `+${s.last30d} in last 30 days`, W - 22, 53, 10.5, { anchor: 'end', fill: s.last30d > 0 ? th.green : th.textTertiary }));

    const series = s.series;
    const x0 = 24;
    const x1 = W - 24;
    const yBase = 122;
    const yTop = 72;
    const maxV = Math.max(1, s.total);
    const stepPts = [];
    series.forEach((pt, idx) => {
      const px = +(x0 + (idx / Math.max(1, series.length - 1)) * (x1 - x0)).toFixed(1);
      const py = +(yBase - (pt.total / maxV) * (yBase - yTop)).toFixed(1);
      if (idx > 0) stepPts.push({ px, py: stepPts[stepPts.length - 1].py });
      stepPts.push({ px, py });
    });
    const d = stepPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.px} ${p.py}`).join(' ');
    const pathId = `${id}-stpath`;
    parts.push(`<line x1="${x0}" y1="${yBase}" x2="${x1}" y2="${yBase}" stroke="${th.hairline}" stroke-width="1"/>`);
    parts.push(`<path id="${pathId}" d="${d}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-linejoin="round"/>`);
    parts.push(`<circle r="3.5" fill="${th.accent}"><animateMotion dur="7s" repeatCount="indefinite"><mpath href="#${pathId}"/></animateMotion></circle>`);
    const lastPt = stepPts[stepPts.length - 1];
    parts.push(`<circle cx="${lastPt.px}" cy="${lastPt.py}" r="4" fill="${th.accent}"><animate attributeName="opacity" values="0.45;1;0.45" dur="3s" repeatCount="indefinite"/></circle>`);

    // Top 5 starred repos
    (s.topRepos || []).slice(0, 5).forEach((r, idx) => {
      const ry = 144 + idx * 19;
      parts.push(tr.render('inter500', truncateText('inter500', r.name, 11, 290), 24, ry, 11, { fill: th.textPrimary }));
      parts.push(tr.render('mono500', `★ ${r.stars}`, W - 24, ry, 10.5, { anchor: 'end', fill: th.accent }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Stars Earned — ${fmtNum(s.total)}`,
    desc: `Cumulative stars over time (+${s.last30d} in last 30 days)`,
    body: parts.join(''),
    tr,
  });
}
