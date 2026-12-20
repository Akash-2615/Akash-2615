/**
 * 07-code-churn.mjs — 90-day weekly additions vs deletions (440 x 264).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderCodeChurn(data, th, themeName) {
  const id = `t-ch-${themeName}`;
  const W = 440;
  const H = 264;
  const tr = createTextRenderer(`ch${themeName[0]}`);
  const parts = [];

  const h = data.history;
  parts.push(tr.render('mono500', `CODE CHURN · 90 DAYS${h.approx ? ' (APPROX)' : ''}`, 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const netSign = h.netChurn90 >= 0 ? '+' : '';
  parts.push(tr.render('inter600', `${netSign}${fmtNum(h.netChurn90)} net lines`, 22, 56, 18, { fill: th.textPrimary }));
  parts.push(tr.render('mono500', `+${fmtNum(h.additions90)} / -${fmtNum(h.deletions90)}`, W - 22, 55, 11, { anchor: 'end', fill: th.accent }));

  const weekly = h.weekly || [];
  const maxVal = Math.max(1, ...weekly.map((w) => Math.max(w.additions, w.deletions)));
  const chartX = 24;
  const chartW = W - 48;
  const midY = 148;
  const maxBarH = 62;
  const slotW = chartW / Math.max(1, weekly.length);
  const bw = Math.max(8, Math.floor(slotW - 8));

  parts.push(`<line x1="${chartX}" y1="${midY}" x2="${W - chartX}" y2="${midY}" stroke="${th.hairline}" stroke-width="1"/>`);

  weekly.forEach((w, idx) => {
    const bx = (chartX + idx * slotW + (slotW - bw) / 2).toFixed(1);
    const addH = w.additions > 0 ? Math.max(3, Math.round((w.additions / maxVal) * maxBarH)) : 0;
    const delH = w.deletions > 0 ? Math.max(3, Math.round((w.deletions / maxVal) * maxBarH)) : 0;
    const begin = (idx * 0.35).toFixed(2);
    if (addH > 0) {
      parts.push(`<rect x="${bx}" y="${midY - addH}" width="${bw}" height="${addH}" rx="2.5" fill="${th.accent}" opacity="0.88"><animate attributeName="opacity" values="0.72;1;0.72" dur="6s" begin="${begin}s" repeatCount="indefinite"/></rect>`);
    }
    if (delH > 0) {
      parts.push(`<rect x="${bx}" y="${midY + 2}" width="${bw}" height="${delH}" rx="2.5" fill="${th.textTertiary}" opacity="0.55"/>`);
    }
  });

  const busiest = h.busiestWeek ? `Busiest week: ${h.busiestWeek}` : 'No commits in last 90 days';
  parts.push(tr.render('inter500', busiest, 22, H - 18, 11.5, { fill: th.textSecondary }));
  parts.push(tr.render('mono500', `${fmtNum(h.totalCommits90)} commits`, W - 22, H - 18, 10.5, { anchor: 'end', fill: th.textTertiary }));

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Code Churn (90 days) — ${netSign}${fmtNum(h.netChurn90)} net lines`,
    desc: `+${h.additions90} additions, -${h.deletions90} deletions across ${h.totalCommits90} commits`,
    body: parts.join(''),
    tr,
  });
}
