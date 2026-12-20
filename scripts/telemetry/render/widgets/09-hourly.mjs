/**
 * 09-hourly.mjs — 24-hour IST commit histogram (440 x 210).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell } from '../svg.mjs';

export function renderHourly(data, th, themeName) {
  const id = `t-hr-${themeName}`;
  const W = 440;
  const H = 210;
  const tr = createTextRenderer(`hr${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'HOURLY RHYTHM · IST (90 DAYS)', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));
  parts.push(tr.render('inter600', `Peak: ${data.history.peakHourWindow}`, 22, 54, 16, { fill: th.textPrimary }));

  const hours = data.history.hourlyIST || Array(24).fill(0);
  const maxVal = Math.max(1, ...hours);
  const startX = 24;
  const chartW = W - 48;
  const baseY = 166;
  const maxH = 82;
  const slotW = chartW / 24;
  const bw = Math.max(8, Math.floor(slotW - 4));

  hours.forEach((cnt, hr) => {
    const bx = (startX + hr * slotW + (slotW - bw) / 2).toFixed(1);
    const bh = cnt > 0 ? Math.max(4, Math.round((cnt / maxVal) * maxH)) : 3;
    const isHot = cnt === maxVal && cnt > 0;
    parts.push(`<rect x="${bx}" y="${baseY - bh}" width="${bw}" height="${bh}" rx="2.5" fill="${isHot ? th.accent : th.accentSteps[2]}" opacity="${cnt > 0 ? '0.9' : '0.45'}"/>`);
    if (hr % 6 === 0) {
      parts.push(tr.render('mono500', `${String(hr).padStart(2, '0')}h`, +bx + bw / 2, baseY + 18, 9.5, { anchor: 'middle', fill: th.textTertiary }));
    }
  });

  // Signature motion: soft highlight scanning across hours every 8s
  parts.push(
    `<rect x="${startX}" y="${baseY - maxH}" width="24" height="${maxH}" rx="4" fill="${th.accent}" opacity="0.16">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${chartW - 24} 0" dur="8s" repeatCount="indefinite"/>` +
    `</rect>`
  );

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Hourly Rhythm (IST) — Peak: ${data.history.peakHourWindow}`,
    desc: `24-hour commit distribution in Asia/Kolkata (IST)`,
    body: parts.join(''),
    tr,
  });
}
