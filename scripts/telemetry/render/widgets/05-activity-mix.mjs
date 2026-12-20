/**
 * 05-activity-mix.mjs — Donut of commits, PRs, issues, and reviews (440 x 210).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderActivityMix(data, th, themeName) {
  const id = `t-mix-${themeName}`;
  const W = 440;
  const H = 210;
  const tr = createTextRenderer(`mx${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'ACTIVITY MIX · 12 MONTHS', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const a = data.activity.last12m;
  const items = [
    { label: 'Commits', val: a.commits, color: th.accentSteps[4] },
    { label: 'Pull requests', val: a.prs, color: th.accentSteps[3] },
    { label: 'Issues', val: a.issues, color: th.accentSteps[2] },
    { label: 'Code reviews', val: a.reviews, color: th.accentSteps[1] },
  ];
  const sum = items.reduce((s, x) => s + x.val, 0);

  const cx = 86;
  const cy = 114;
  const r = 46;
  const circ = +(2 * Math.PI * r).toFixed(2);

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.trackBg}" stroke-width="10"/>`);
  if (sum > 0) {
    let offset = 0;
    for (const it of items) {
      if (it.val <= 0) continue;
      const seg = (it.val / sum) * circ;
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="10" stroke-dasharray="${seg.toFixed(2)} ${circ}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`
      );
      offset += seg;
    }
    // Signature motion: rotating highlight segment around donut
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 ${circ}">` +
        `<animateTransform attributeName="transform" type="rotate" from="-90 ${cx} ${cy}" to="270 ${cx} ${cy}" dur="8s" repeatCount="indefinite"/>` +
      `</circle>`
    );
  }
  parts.push(tr.render('inter600', fmtNum(sum), cx, cy + 5, 19, { anchor: 'middle', fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'events', cx, cy + 20, 10, { anchor: 'middle', fill: th.textSecondary }));

  // Right legend
  const lx = 166;
  items.forEach((it, idx) => {
    const ly = 64 + idx * 32;
    const pct = sum > 0 ? ((it.val / sum) * 100).toFixed(1) : '0.0';
    parts.push(`<rect x="${lx}" y="${ly}" width="10" height="10" rx="2.5" fill="${it.color}"/>`);
    parts.push(tr.render('inter500', it.label, lx + 18, ly + 9, 12.5, { fill: th.textPrimary }));
    parts.push(tr.render('mono500', `${fmtNum(it.val)} · ${pct}%`, W - 22, ly + 9, 11, { anchor: 'end', fill: th.textSecondary }));
  });

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Activity Mix — ${fmtNum(sum)} events`,
    desc: items.map((i) => `${i.label}: ${i.val}`).join(', '),
    body: parts.join(''),
    tr,
  });
}
