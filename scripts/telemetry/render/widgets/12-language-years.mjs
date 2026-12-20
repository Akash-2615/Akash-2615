/**
 * 12-language-years.mjs — Repos created per year stacked by primary language (440 x 220).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { muteHexColor } from '../tokens.mjs';

export function renderLanguageYears(data, th, themeName) {
  const id = `t-ly-${themeName}`;
  const W = 440;
  const H = 220;
  const tr = createTextRenderer(`ly${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'REPOSITORIES CREATED BY YEAR', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const years = data.languages.byYear || [];
  if (years.length === 0) {
    parts.push(tr.render('inter500', 'No public repositories created yet.', 22, 116, 12.5, { fill: th.textSecondary }));
  } else {
    const maxTotal = Math.max(1, ...years.map((y) => y.total));
    const startX = 36;
    const chartW = W - 72;
    const baseY = 178;
    const maxH = 104;
    const slotW = chartW / years.length;
    const bw = Math.min(44, Math.max(20, Math.floor(slotW - 14)));

    years.forEach((yr, idx) => {
      const bx = Math.round(startX + idx * slotW + (slotW - bw) / 2);
      const isLatest = idx === years.length - 1;
      let curY = baseY;
      const begin = (idx * 0.5).toFixed(2);

      for (const seg of yr.segments) {
        const sh = Math.max(3, Math.round((seg.count / maxTotal) * maxH));
        curY -= sh;
        const col = muteHexColor(seg.color, 0.75);
        parts.push(`<rect x="${bx}" y="${curY}" width="${bw}" height="${sh}" rx="2" fill="${col}" opacity="${isLatest ? '1' : '0.82'}"/>`);
      }
      parts.push(
        `<rect x="${bx}" y="${curY}" width="${bw}" height="${baseY - curY}" rx="3" fill="#ffffff" opacity="0">` +
          `<animate attributeName="opacity" values="0;0.24;0;0" keyTimes="0;0.12;0.28;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
      parts.push(tr.render('mono500', String(yr.total), bx + bw / 2, curY - 6, 10, { anchor: 'middle', fill: isLatest ? th.accent : th.textSecondary }));
      parts.push(tr.render('mono500', String(yr.year), bx + bw / 2, baseY + 18, 10, { anchor: 'middle', fill: isLatest ? th.textPrimary : th.textTertiary }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: 'Repositories Created by Year',
    desc: years.map((y) => `${y.year}: ${y.total}`).join(', ') || 'No repositories',
    body: parts.join(''),
    tr,
  });
}
