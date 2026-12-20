/**
 * 19-commit-log.mjs — Real latest 5 public commits terminal graph (900 x 210).
 */

import { createTextRenderer, truncateText, measureText } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { relativeTimeFrom } from '../../lib/time.mjs';

export function renderCommitLog(data, th, themeName) {
  const id = `t-cl-${themeName}`;
  const W = 900;
  const commits = (data.history.latestCommits || []).slice(0, 5);
  const H = Math.max(150, 62 + commits.length * 32);
  const tr = createTextRenderer(`cl${themeName[0]}`);
  const parts = [];
  const now = new Date(data.meta.syncedAt);

  parts.push(`<rect x="18" y="18" width="9" height="9" rx="2" fill="${th.accent}"/>`);
  parts.push(tr.render('mono500', '$ git log --graph --oneline -n 5', 36, 26.5, 11.5, { fill: th.textPrimary }));
  parts.push(`<line x1="18" y1="40" x2="${W - 18}" y2="40" stroke="${th.hairline}" stroke-width="1"/>`);

  if (commits.length === 0) {
    parts.push(tr.render('mono500', 'No public commits in the last 90 days.', 24, 92, 11.5, { fill: th.textSecondary }));
  } else {
    const startY = 64;
    const stepY = 32;
    const endY = startY + (commits.length - 1) * stepY;

    parts.push(`<line x1="25" y1="${startY}" x2="25" y2="${endY}" stroke="${th.hairline}" stroke-width="1.5"/>`);
    // Signature motion: pulse traveling down graph line
    parts.push(
      `<line x1="25" y1="${startY}" x2="25" y2="${endY}" stroke="${th.accent}" stroke-width="2" stroke-dasharray="28 200">` +
        `<animate attributeName="stroke-dashoffset" values="28;-160" dur="6s" repeatCount="indefinite"/>` +
      `</line>`
    );

    commits.forEach((c, idx) => {
      const cy = startY + idx * stepY;
      parts.push(`<circle cx="25" cy="${cy}" r="3.5" fill="${th.accent}"/>`);
      parts.push(tr.render('mono500', c.sha7, 42, cy + 4, 11, { fill: th.accent }));

      const chipW = Math.min(168, Math.ceil(measureText('mono500', c.repo, 10)) + 16);
      const chipX = 104;
      parts.push(`<rect x="${chipX}" y="${cy - 9}" width="${chipW}" height="18" rx="5" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>`);
      parts.push(tr.render('mono500', truncateText('mono500', c.repo, 10, chipW - 14), chipX + 8, cy + 3.5, 10, { fill: th.textSecondary }));

      const msgX = chipX + chipW + 12;
      const rel = relativeTimeFrom(c.committedDate, now);
      const msgMaxW = W - 94 - msgX;
      parts.push(tr.render('mono500', truncateText('mono500', c.headline, 11, msgMaxW), msgX, cy + 4, 11, { fill: th.textPrimary }));
      parts.push(tr.render('mono500', rel, W - 22, cy + 4, 10.5, { anchor: 'end', fill: th.textTertiary }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: 'Latest Public Commits ($ git log --graph --oneline -n 5)',
    desc: commits.map((c) => `${c.sha7} ${c.repo}: ${c.headline}`).join('; ') || 'No recent commits',
    body: parts.join(''),
    tr,
  });
}
