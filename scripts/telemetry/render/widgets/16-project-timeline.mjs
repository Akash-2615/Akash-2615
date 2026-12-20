/**
 * 16-project-timeline.mjs — Gantt of 12 most recently pushed repos (900 x 320).
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { muteHexColor } from '../tokens.mjs';

export function renderProjectTimeline(data, th, themeName) {
  const id = `t-pt-${themeName}`;
  const W = 900;
  const list = (data.repos || []).slice(0, 12);
  const H = Math.max(160, 74 + list.length * 22);
  const tr = createTextRenderer(`pt${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'PROJECT TIMELINE · CREATED TO LAST PUSH', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  if (list.length === 0) {
    parts.push(tr.render('inter500', 'No public repositories to display.', 24, 96, 12.5, { fill: th.textSecondary }));
  } else {
    const allStarts = (data.repos || []).map((r) => Date.parse(r.createdAt));
    const minMs = Math.min(...allStarts);
    const maxMs = Date.parse(data.meta.syncedAt);
    const axLeft = 246;
    const axRight = W - 24;
    const axW = axRight - axLeft;
    const xForMs = (ms) => axLeft + Math.max(0, Math.min(1, (ms - minMs) / Math.max(86400000, maxMs - minMs))) * axW;

    const startYr = new Date(minMs).getUTCFullYear();
    const endYr = new Date(maxMs).getUTCFullYear();
    for (let yr = startYr; yr <= endYr; yr++) {
      const yMs = Date.UTC(yr, 0, 1);
      if (yMs >= minMs && yMs <= maxMs) {
        const yx = xForMs(yMs).toFixed(1);
        parts.push(`<line x1="${yx}" y1="44" x2="${yx}" y2="${H - 22}" stroke="${th.hairline}" stroke-width="1"/>`);
        parts.push(tr.render('mono500', String(yr), +yx, 40, 9.5, { anchor: 'middle', fill: th.textTertiary }));
      }
    }

    // Today vertical line
    const todayX = xForMs(maxMs).toFixed(1);
    parts.push(`<line x1="${todayX}" y1="44" x2="${todayX}" y2="${H - 22}" stroke="${th.accent}" stroke-width="1.2" stroke-dasharray="4 3"><animate attributeName="opacity" values="0.45;1;0.45" dur="3s" repeatCount="indefinite"/></line>`);

    list.forEach((r, idx) => {
      const ry = 56 + idx * 22;
      const x1 = xForMs(Date.parse(r.createdAt));
      const x2 = xForMs(Date.parse(r.pushedAt));
      const bw = Math.max(6, x2 - x1);
      const col = muteHexColor(r.primaryLanguage?.color || th.accent, 0.75);
      const begin = (idx * 0.4).toFixed(2);

      parts.push(`<circle cx="28" cy="${ry + 6}" r="3.5" fill="${col}"/>`);
      parts.push(tr.render('inter500', truncateText('inter500', r.name, 11, 194), 40, ry + 10, 11, { fill: r.isArchived ? th.textTertiary : th.textPrimary }));

      if (r.isArchived) {
        parts.push(`<rect x="${x1.toFixed(1)}" y="${ry + 2}" width="${bw.toFixed(1)}" height="8" rx="4" fill="${th.trackBg}" stroke="${th.textTertiary}" stroke-width="1" stroke-dasharray="3 2"/>`);
      } else {
        parts.push(`<rect x="${x1.toFixed(1)}" y="${ry + 2}" width="${bw.toFixed(1)}" height="8" rx="4" fill="${th.accent}" opacity="0.82"/>`);
        parts.push(
          `<rect x="${x1.toFixed(1)}" y="${ry + 2}" width="${bw.toFixed(1)}" height="8" rx="4" fill="#ffffff" opacity="0">` +
            `<animate attributeName="opacity" values="0;0.35;0;0" keyTimes="0;0.12;0.26;1" dur="8s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</rect>`
        );
      }
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: 'Project Timeline — 12 Most Recently Pushed Repositories',
    desc: list.map((r) => r.name).join(', ') || 'No repositories',
    body: parts.join(''),
    tr,
  });
}
