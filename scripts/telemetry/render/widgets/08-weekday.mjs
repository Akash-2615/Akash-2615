/**
 * 08-weekday.mjs — Average contributions per weekday (440 x 210).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell } from '../svg.mjs';

export function renderWeekday(data, th, themeName) {
  const id = `t-wd-${themeName}`;
  const W = 440;
  const H = 210;
  const tr = createTextRenderer(`wd${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'WEEKDAY RHYTHM · 12 MONTHS', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));
  parts.push(tr.render('inter600', `Most active: ${data.weekday.peakWeekday}`, 22, 54, 16, { fill: th.textPrimary }));

  const days = data.weekday.days || [];
  const maxAvg = Math.max(0.1, ...days.map((d) => d.avg));
  const startX = 28;
  const baseY = 166;
  const maxH = 82;
  const slotW = (W - 56) / 7;
  const bw = 28;

  days.forEach((d, idx) => {
    const bx = Math.round(startX + idx * slotW + (slotW - bw) / 2);
    const bh = d.avg > 0 ? Math.max(4, Math.round((d.avg / maxAvg) * maxH)) : 3;
    const isPeak = d.name === data.weekday.peakWeekday && d.avg > 0;
    const begin = (idx * 0.45).toFixed(2);
    const fill = isPeak ? th.accent : th.accentSteps[2];

    parts.push(`<rect x="${bx}" y="${baseY - maxH}" width="${bw}" height="${maxH}" rx="5" fill="${th.trackBg}"/>`);
    parts.push(
      `<rect x="${bx}" y="${baseY - bh}" width="${bw}" height="${bh}" rx="5" fill="${fill}" opacity="0.9">` +
        `<animate attributeName="opacity" values="0.72;1;0.72" dur="5s" begin="${begin}s" repeatCount="indefinite"/>` +
      `</rect>`
    );
    parts.push(tr.render('mono500', String(d.avg), bx + bw / 2, baseY - bh - 6, 9.5, { anchor: 'middle', fill: isPeak ? th.accent : th.textSecondary }));
    parts.push(tr.render('mono500', d.short, bx + bw / 2, baseY + 18, 10, { anchor: 'middle', fill: isPeak ? th.textPrimary : th.textTertiary }));
  });

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Weekday Rhythm — Most active: ${data.weekday.peakWeekday}`,
    desc: days.map((d) => `${d.short}: ${d.avg}/day`).join(', '),
    body: parts.join(''),
    tr,
  });
}
