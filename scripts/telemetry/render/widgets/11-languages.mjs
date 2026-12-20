/**
 * 11-languages.mjs — Two-panel language breakdown (900 x 232).
 * Left: By code size (Jupyter Notebook excluded). Right: By repositories.
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { muteHexColor } from '../tokens.mjs';

export function renderLanguages(data, th, themeName) {
  const id = `t-lg-${themeName}`;
  const W = 900;
  const H = 232;
  const tr = createTextRenderer(`lg${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'LANGUAGES · STACK BREAKDOWN', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));
  parts.push(`<line x1="450" y1="24" x2="450" y2="${H - 22}" stroke="${th.hairline}" stroke-width="1"/>`);

  // Left: By code size (notebooks excluded)
  const bySize = data.languages.byCodeSize || [];
  parts.push(tr.render('inter600', 'By code size (Jupyter Notebook excluded)', 24, 54, 14, { fill: th.textPrimary }));

  const barX = 24;
  const barY = 70;
  const barW = 402;
  if (bySize.length === 0) {
    parts.push(tr.render('inter500', 'No code byte data available.', 24, 118, 12, { fill: th.textSecondary }));
  } else {
    let curX = barX;
    bySize.forEach((l, i) => {
      const segW = i === bySize.length - 1 ? Math.max(4, barX + barW - curX) : Math.max(4, Math.round((l.pct / 100) * barW));
      const col = muteHexColor(l.color, 0.75);
      parts.push(`<rect x="${curX}" y="${barY}" width="${segW}" height="14" rx="${i === 0 || i === bySize.length - 1 ? 3 : 0}" fill="${col}"/>`);
      curX += segW;
    });
    // Signature motion: sheen sweeping across stacked bar
    parts.push(
      `<rect x="${barX}" y="${barY}" width="44" height="14" rx="3" fill="#ffffff" opacity="0.28">` +
        `<animateTransform attributeName="transform" type="translate" values="0 0;${barW - 44} 0;0 0" dur="8s" repeatCount="indefinite"/>` +
      `</rect>`
    );

    bySize.slice(0, 7).forEach((l, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const lx = 24 + colIdx * 204;
      const ly = 104 + rowIdx * 24;
      const col = muteHexColor(l.color, 0.75);
      parts.push(`<circle cx="${lx + 5}" cy="${ly + 6}" r="4.5" fill="${col}"/>`);
      parts.push(tr.render('inter500', truncateText('inter500', l.name, 11.5, 115), lx + 16, ly + 10, 11.5, { fill: th.textPrimary }));
      parts.push(tr.render('mono500', `${l.pct}%`, lx + 186, ly + 10, 10.5, { anchor: 'end', fill: th.textSecondary }));
    });
  }
  parts.push(tr.render('mono500', 'Excludes Jupyter Notebook JSON size to reflect source code.', 24, H - 16, 9.5, { fill: th.textTertiary }));

  // Right: By repositories
  const byRepo = data.languages.byRepoCount || [];
  parts.push(tr.render('inter600', 'By repositories (notebooks included)', 474, 54, 14, { fill: th.textPrimary }));
  if (byRepo.length === 0) {
    parts.push(tr.render('inter500', 'No primary languages recorded.', 474, 118, 12, { fill: th.textSecondary }));
  } else {
    const maxCnt = Math.max(1, ...byRepo.map((r) => r.count));
    byRepo.slice(0, 6).forEach((r, idx) => {
      const ry = 74 + idx * 24;
      const col = muteHexColor(r.color, 0.75);
      const bw = Math.max(8, Math.round((r.count / maxCnt) * 180));
      parts.push(`<circle cx="479" cy="${ry + 6}" r="4.5" fill="${col}"/>`);
      parts.push(tr.render('inter500', truncateText('inter500', r.name, 11.5, 130), 490, ry + 10, 11.5, { fill: th.textPrimary }));
      parts.push(`<rect x="630" y="${ry + 2}" width="180" height="8" rx="4" fill="${th.trackBg}"/>`);
      parts.push(`<rect x="630" y="${ry + 2}" width="${bw}" height="8" rx="4" fill="${col}"/>`);
      parts.push(tr.render('mono500', `${r.count} (${r.pct}%)`, W - 24, ry + 10, 10, { anchor: 'end', fill: th.textSecondary }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: 'Languages — By code size & by repositories',
    desc: bySize.map((l) => `${l.name} ${l.pct}%`).join(', ') || 'Language distribution',
    body: parts.join(''),
    tr,
  });
}
