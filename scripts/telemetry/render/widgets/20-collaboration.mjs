/**
 * 20-collaboration.mjs — PRs, merge rate ring, issues, reviews, external repos (900 x 196).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderCollaboration(data, th, themeName) {
  const id = `t-col-${themeName}`;
  const W = 900;
  const H = 196;
  const tr = createTextRenderer(`co${themeName[0]}`);
  const parts = [];

  const c = data.collaboration;
  parts.push(tr.render('mono500', 'COLLABORATION & REVIEWS · 12 MONTHS', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  // Left: Merge rate ring
  const cx = 86;
  const cy = 108;
  const r = 42;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const dash = +(circ * (c.mergeRatePct / 100)).toFixed(2);

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.trackBg}" stroke-width="8"/>`);
  if (dash > 0) {
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 ${cx} ${cy})"/>`);
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round" stroke-dasharray="15 ${circ}" transform="rotate(-90 ${cx} ${cy})">` +
        `<animate attributeName="stroke-dashoffset" values="0;-${dash}" dur="6s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.1;0.8;1" dur="6s" repeatCount="indefinite"/>` +
      `</circle>`
    );
  }
  parts.push(tr.render('inter600', `${Math.round(c.mergeRatePct)}%`, cx, cy + 6, 21, { anchor: 'middle', fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'merge rate', cx, cy + 20, 10, { anchor: 'middle', fill: th.textSecondary }));

  // Stats grid
  const cols = [
    { x: 170, lbl: 'PULL REQUESTS', val: `${fmtNum(c.prsOpened12m)} opened`, sub: `${fmtNum(c.prsMerged12m)} merged · ${fmtNum(c.prsOpen12m)} open` },
    { x: 375, lbl: 'MEDIAN MERGE', val: c.medianMergeHours !== null ? `${c.medianMergeHours} h` : '—', sub: 'from open to merge' },
    { x: 545, lbl: 'ISSUES', val: `${fmtNum(c.issuesOpened12m)} opened`, sub: `${fmtNum(c.issuesClosed12m)} closed` },
    { x: 720, lbl: 'REVIEWS & EXTERNAL', val: `${fmtNum(c.reviewsGiven12m)} reviews`, sub: `Contributed to ${c.contributedRepos} external repos` },
  ];
  cols.forEach((col, i) => {
    if (i > 0) parts.push(`<line x1="${col.x - 18}" y1="54" x2="${col.x - 18}" y2="148" stroke="${th.hairline}" stroke-width="1"/>`);
    parts.push(tr.render('mono500', col.lbl, col.x, 76, 9.5, { letterSpacing: 0.08, fill: th.textTertiary }));
    parts.push(tr.render('inter600', col.val, col.x, 104, 18, { fill: th.textPrimary }));
    parts.push(tr.render('inter500', col.sub, col.x, 126, 11.5, { fill: th.textSecondary }));
  });

  if (c.prsOpened12m === 0 && c.issuesOpened12m === 0 && c.reviewsGiven12m === 0) {
    parts.push(tr.render('mono500', 'Quiet on public PRs/issues in this window — focus has been on direct commits.', 170, H - 20, 10, { fill: th.textTertiary }));
  } else {
    parts.push(tr.render('mono500', `Contributed to ${c.contributedRepos} repositories outside my own`, 170, H - 20, 10, { fill: th.textTertiary }));
  }

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: `Collaboration — ${c.prsOpened12m} PRs, ${c.reviewsGiven12m} reviews`,
    desc: `${c.prsMerged12m} merged PRs, ${c.issuesOpened12m} issues, ${c.contributedRepos} external repos`,
    body: parts.join(''),
    tr,
  });
}
