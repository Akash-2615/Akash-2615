/**
 * 18-ci-status.mjs — Latest CI checks state for pinned repos (440 x 244).
 */

import { createTextRenderer, truncateText } from '../text.mjs';
import { svgShell } from '../svg.mjs';

export function renderCIStatus(data, th, themeName) {
  const id = `t-ci-${themeName}`;
  const W = 440;
  const H = 244;
  const tr = createTextRenderer(`ci${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'CI STATUS · PINNED REPOS', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const items = data.ci.items || [];
  const allNone = items.length === 0 || items.every((i) => i.state === 'NONE');

  if (allNone) {
    parts.push(`<rect x="22" y="54" width="${W - 44}" height="156" rx="12" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1" stroke-dasharray="4 4"/>`);
    parts.push(tr.render('inter500', 'No CI checks detected yet', W / 2, 134, 12.5, { anchor: 'middle', fill: th.textSecondary }));
  } else {
    const stateMap = {
      SUCCESS: { label: 'passing', col: th.green, bg: th.greenSoft, pulse: false },
      FAILURE: { label: 'failing', col: th.red, bg: th.redSoft, pulse: false },
      ERROR: { label: 'failing', col: th.red, bg: th.redSoft, pulse: false },
      PENDING: { label: 'pending', col: th.amber, bg: th.amberSoft, pulse: true },
      NONE: { label: 'no checks', col: th.textTertiary, bg: th.wellBg, pulse: false },
    };
    items.slice(0, 6).forEach((it, idx) => {
      const y = 52 + idx * 30;
      const st = stateMap[it.state] || stateMap.NONE;
      parts.push(tr.render('inter500', truncateText('inter500', it.name, 12, 250), 22, y + 14, 12, { fill: th.textPrimary }));

      const pw = 86;
      const px = W - 22 - pw;
      parts.push(`<rect x="${px}" y="${y}" width="${pw}" height="21" rx="10.5" fill="${st.bg}" stroke="${st.col}" stroke-opacity="0.45" stroke-width="1"/>`);
      if (st.pulse) {
        parts.push(`<circle cx="${px + 12}" cy="${y + 10.5}" r="3" fill="${st.col}"><animate attributeName="opacity" values="0.35;1;0.35" dur="3s" repeatCount="indefinite"/></circle>`);
      } else {
        parts.push(`<circle cx="${px + 12}" cy="${y + 10.5}" r="3" fill="${st.col}"/>`);
      }
      parts.push(tr.render('mono500', st.label, px + 22, y + 14, 10, { fill: st.col }));
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: 'CI Status — Pinned Repositories',
    desc: items.map((i) => `${i.name}: ${i.state}`).join(', ') || 'No CI checks detected yet',
    body: parts.join(''),
    tr,
  });
}
