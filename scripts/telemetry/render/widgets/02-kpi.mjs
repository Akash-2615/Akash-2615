/**
 * 02-kpi.mjs — 6 KPI blocks (135 x 96 each).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

function pctDelta(cur, prev) {
  if (!prev || prev <= 0) return null;
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct === 0) return null;
  return { pct, up: pct > 0, text: `${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}%` };
}

export function renderKpis(data, th, themeName) {
  const defs = [
    { key: 'contributions', label: 'Contributions', val: data.activity.last12m.total, delta: pctDelta(data.activity.last12m.total, data.activity.prev12m.total) },
    { key: 'commits', label: 'Commits', val: data.activity.last12m.commits, delta: pctDelta(data.activity.last12m.commits, data.activity.prev12m.commits) },
    { key: 'prs', label: 'Pull requests', val: data.activity.last12m.prs, delta: pctDelta(data.activity.last12m.prs, data.activity.prev12m.prs) },
    { key: 'repos', label: 'Repositories', val: data.profile.publicRepos, delta: null },
    { key: 'stars', label: 'Stars earned', val: data.stars.total, delta: null },
    { key: 'followers', label: 'Followers', val: data.profile.followers, delta: null },
  ];

  const out = {};
  defs.forEach((k, idx) => {
    const id = `t-kpi-${k.key}-${themeName}`;
    const W = 135;
    const H = 96;
    const tr = createTextRenderer(`k${idx}${themeName[0]}`);
    const parts = [];
    const begin = (idx * 0.6).toFixed(1);

    parts.push(tr.render('inter600', fmtNum(k.val), 14, 40, 24, { fill: th.textPrimary }));
    parts.push(tr.render('inter500', k.label, 14, 60, 11.5, { fill: th.textSecondary }));
    if (k.delta) {
      parts.push(tr.render('mono500', k.delta.text, 14, 78, 10, { fill: k.delta.up ? th.green : th.red }));
    } else {
      parts.push(tr.render('mono500', idx < 3 ? '12 mo' : 'Public', 14, 78, 10, { fill: th.textTertiary }));
    }

    // Signature motion: staggered underline sweep
    parts.push(`<line x1="14" y1="86" x2="${W - 14}" y2="86" stroke="${th.hairline}" stroke-width="1.5"/>`);
    parts.push(
      `<line x1="14" y1="86" x2="${W - 14}" y2="86" stroke="${th.accent}" stroke-width="1.5" stroke-dasharray="28 160" opacity="0.85">` +
        `<animate attributeName="stroke-dashoffset" values="28;-120" dur="6s" begin="${begin}s" repeatCount="indefinite"/>` +
      `</line>`
    );

    out[`kpi-${k.key}`] = svgShell({
      id,
      W,
      H,
      radius: 14,
      th,
      title: `${k.label}: ${fmtNum(k.val)}`,
      desc: `${k.label} metric (${fmtNum(k.val)})`,
      body: parts.join(''),
      tr,
    });
  });

  return out;
}
