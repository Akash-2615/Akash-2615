/**
 * 15-repo-pulse.mjs — "Where my time goes · last 90 days" (900 x dynamic height).
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { relativeTimeFrom } from '../../lib/time.mjs';

export function renderRepoPulse(data, th, themeName) {
  const id = `t-rp-${themeName}`;
  const W = 900;
  const rows = (data.history.perRepo || []).slice(0, 6);
  const H = Math.max(160, 74 + rows.length * 36);
  const tr = createTextRenderer(`rp${themeName[0]}`);
  const parts = [];
  const now = new Date(data.meta.syncedAt);

  parts.push(tr.render('mono500', 'WHERE MY TIME GOES · LAST 90 DAYS', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));
  parts.push(tr.render('mono500', `${data.history.totalCommits90} commits across active repos`, W - 24, 28, 10.5, { anchor: 'end', fill: th.textSecondary }));

  if (rows.length === 0) {
    parts.push(tr.render('inter500', 'No repository activity in the last 90 days.', 24, 96, 12.5, { fill: th.textSecondary }));
  } else {
    const maxCommits = Math.max(1, ...rows.map((r) => r.commits90));
    rows.forEach((r, idx) => {
      const y = 52 + idx * 36;
      const begin = (idx * 0.5).toFixed(2);
      const name = truncateText('inter600', r.name, 12.5, 220);

      if (idx === 0 && r.commits90 > 0) {
        parts.push(`<circle cx="28" cy="${y + 12}" r="3.5" fill="${th.green}"><animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/></circle>`);
      } else {
        parts.push(`<circle cx="28" cy="${y + 12}" r="3" fill="${r.commits90 > 0 ? th.accent : th.textTertiary}"/>`);
      }
      parts.push(tr.render('inter600', name, 42, y + 16, 12.5, { fill: th.textPrimary }));

      if (r.commits90 === 0) {
        parts.push(tr.render('mono500', 'no commits in 90 days', 290, y + 16, 10.5, { fill: th.textTertiary }));
      } else {
        const bw = Math.max(8, Math.round((r.commits90 / maxCommits) * 240));
        parts.push(`<rect x="290" y="${y + 7}" width="240" height="10" rx="5" fill="${th.trackBg}"/>`);
        parts.push(`<rect x="290" y="${y + 7}" width="${bw}" height="10" rx="5" fill="${th.accent}" opacity="0.88"/>`);
        parts.push(
          `<rect x="290" y="${y + 7}" width="${bw}" height="10" rx="5" fill="#ffffff" opacity="0">` +
            `<animate attributeName="opacity" values="0;0.32;0;0" keyTimes="0;0.1;0.25;1" dur="8s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</rect>`
        );
        parts.push(tr.render('mono500', `${r.commits90} (${r.share}%)`, 546, y + 16, 10.5, { fill: th.textPrimary }));
      }

      // 12-week sparkline (x=646..754)
      const wMax = Math.max(1, ...(r.weekly12 || [0]));
      (r.weekly12 || []).forEach((cnt, wIdx) => {
        const sx = 646 + wIdx * 9;
        const sh = cnt > 0 ? Math.max(3, Math.round((cnt / wMax) * 16)) : 2;
        parts.push(`<rect x="${sx}" y="${y + 20 - sh}" width="6" height="${sh}" rx="1.5" fill="${cnt > 0 ? th.accent : th.trackBg}"/>`);
      });

      parts.push(tr.render('mono500', `push ${relativeTimeFrom(r.pushedAt, now)}`, W - 24, y + 16, 10, { anchor: 'end', fill: th.textTertiary }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: 'Repository Pulse — Last 90 Days',
    desc: rows.map((r) => `${r.name}: ${r.commits90} commits`).join(', ') || 'No recent activity',
    body: parts.join(''),
    tr,
  });
}
