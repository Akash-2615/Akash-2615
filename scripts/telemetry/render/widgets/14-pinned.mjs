/**
 * 14-pinned.mjs — Up to 6 pinned repository cards (270 x 146 each).
 */

import { createTextRenderer, truncateText, wrapBalanced } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { muteHexColor } from '../tokens.mjs';
import { lucideGlyph } from '../icons.mjs';
import { relativeTimeFrom } from '../../lib/time.mjs';

export function renderPinned(data, th, themeName) {
  const pinned = (data.pinned || []).slice(0, 6);
  const now = new Date(data.meta.syncedAt);
  const out = {};

  pinned.forEach((repo, idx) => {
    const id = `t-pin-${idx}-${themeName}`;
    const W = 270;
    const H = 146;
    const tr = createTextRenderer(`pn${idx}${themeName[0]}`);
    const parts = [];
    const begin = (idx * 0.7).toFixed(1);

    const title = truncateText('inter600', repo.name, 14, 210);
    parts.push(lucideGlyph('folder-git-2', 14, 16, 17, th.accent, `${id}-fg`));
    parts.push(tr.render('inter600', title, 36, 29, 14, { fill: th.textPrimary }));

    const descLines = wrapBalanced('inter500', repo.description || 'Public GitHub repository.', 11.5, W - 32);
    descLines.slice(0, 2).forEach((line, lIdx) => {
      parts.push(tr.render('inter500', line, 16, 54 + lIdx * 16, 11.5, { fill: th.textSecondary }));
    });

    // Bottom metadata
    const langName = repo.primaryLanguage?.name || 'Code';
    const langCol = muteHexColor(repo.primaryLanguage?.color || th.accent, 0.75);
    parts.push(`<circle cx="21" cy="108" r="4" fill="${langCol}"/>`);
    parts.push(tr.render('inter500', truncateText('inter500', langName, 11, 92), 30, 112, 11, { fill: th.textPrimary }));

    parts.push(lucideGlyph('star', 11, 134, 102, th.textTertiary, `${id}-st`));
    parts.push(tr.render('mono500', String(repo.stars), 149, 112, 10.5, { fill: th.textSecondary }));

    parts.push(lucideGlyph('git-fork', 11, 182, 102, th.textTertiary, `${id}-fk`));
    parts.push(tr.render('mono500', String(repo.forks), 197, 112, 10.5, { fill: th.textSecondary }));

    parts.push(tr.render('mono500', `Updated ${relativeTimeFrom(repo.pushedAt, now)}`, 16, 132, 9.5, { fill: th.textTertiary }));

    // Signature motion: faint top-edge highlight, staggered
    parts.push(
      `<line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.accent}" stroke-width="1.5" opacity="0">` +
        `<animate attributeName="opacity" values="0;0.75;0;0" keyTimes="0;0.12;0.28;1" dur="8s" begin="${begin}s" repeatCount="indefinite"/>` +
      `</line>`
    );

    out[`pinned-${idx + 1}`] = svgShell({
      id,
      W,
      H,
      radius: 14,
      th,
      title: `${repo.name} — ${langName}, ${repo.stars} stars`,
      desc: repo.description || repo.name,
      body: parts.join(''),
      tr,
    });
  });

  return out;
}
