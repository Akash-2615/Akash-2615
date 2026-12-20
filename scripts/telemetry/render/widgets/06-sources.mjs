/**
 * 06-sources.mjs — Top 8 commit sources in 12 months (440 x 264).
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderSources(data, th, themeName) {
  const id = `t-src-${themeName}`;
  const W = 440;
  const H = 264;
  const tr = createTextRenderer(`sr${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'TOP COMMIT SOURCES · 12 MONTHS', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const list = (data.sources || []).slice(0, 8);
  if (list.length === 0) {
    parts.push(tr.render('inter500', 'No commit contributions recorded in the last 12 months.', 22, 132, 12.5, { fill: th.textSecondary }));
  } else {
    const maxCommits = Math.max(1, ...list.map((s) => s.commits));
    list.forEach((s, idx) => {
      const y = 46 + idx * 26;
      const name = truncateText('inter500', s.nameWithOwner.replace(/^Akash-2615\//, ''), 11.5, 165);
      const barMaxW = 148;
      const bw = Math.max(6, Math.round((s.commits / maxCommits) * barMaxW));
      const begin = (idx * 0.45).toFixed(2);
      const barCol = s.isPrivate ? th.textTertiary : th.accent;

      parts.push(tr.render('inter500', name, 22, y + 12, 11.5, { fill: s.isPrivate ? th.textSecondary : th.textPrimary }));
      parts.push(`<rect x="196" y="${y + 3}" width="${barMaxW}" height="10" rx="5" fill="${th.trackBg}"/>`);
      parts.push(`<rect x="196" y="${y + 3}" width="${bw}" height="10" rx="5" fill="${barCol}" opacity="0.88"/>`);
      parts.push(
        `<rect x="196" y="${y + 3}" width="${bw}" height="10" rx="5" fill="#ffffff" opacity="0">` +
          `<animate attributeName="opacity" values="0;0.3;0;0" keyTimes="0;0.1;0.25;1" dur="8s" begin="${begin}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
      parts.push(tr.render('mono500', `${fmtNum(s.commits)} (${s.share}%)`, W - 22, y + 12, 10, { anchor: 'end', fill: th.textSecondary }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: 'Top Commit Sources (12 months)',
    desc: list.map((s) => `${s.nameWithOwner}: ${s.commits}`).join(', ') || 'No commit sources',
    body: parts.join(''),
    tr,
  });
}
