/**
 * svg.mjs — Shared SVG card shell & formatting helpers.
 */

export function escapeXml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

const CYCLE_CSS = `    @keyframes cycle15 {
      0%, 100% { filter: hue-rotate(0deg); }
      6.67% { filter: hue-rotate(24deg); }
      13.33% { filter: hue-rotate(48deg); }
      20% { filter: hue-rotate(72deg); }
      26.67% { filter: hue-rotate(96deg); }
      33.33% { filter: hue-rotate(120deg); }
      40% { filter: hue-rotate(144deg); }
      46.67% { filter: hue-rotate(168deg); }
      53.33% { filter: hue-rotate(192deg); }
      60% { filter: hue-rotate(216deg); }
      66.67% { filter: hue-rotate(240deg); }
      73.33% { filter: hue-rotate(264deg); }
      80% { filter: hue-rotate(288deg); }
      86.67% { filter: hue-rotate(312deg); }
      93.33% { filter: hue-rotate(336deg); }
    }
    .accent-cycle { animation: cycle15 24s linear infinite; }
    .t { stroke-width: 2.2px; stroke-linejoin: round; paint-order: stroke; }`;

let _panelFrame = { outW: null, padL: 14, padR: 14, padT: 6, padB: 6, edgeL: true, edgeR: true };

export function setPanelFrame(opts) {
  _panelFrame = { outW: null, padL: 14, padR: 14, padT: 6, padB: 6, edgeL: true, edgeR: true, ...opts };
}

export function svgShell({ id, W, H, radius = 14, th, title, desc, defsExtra = '', body, tr }) {
  const pf = _panelFrame;
  const outW = pf.outW || W;
  const outH = H + pf.padT + pf.padB;
  const innerW = outW - pf.padL - pf.padR;
  const innerH = H;
  const isDark = th.surfTop === '#131a24';
  const panelBg = isDark ? '#0a0e14' : '#f0f4f8';
  const panelBdr = isDark ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';
  const leftLine = pf.edgeL ? `<line x1="0.5" y1="0" x2="0.5" y2="${outH}" stroke="${panelBdr}" stroke-width="1"/>` : '';
  const rightLine = pf.edgeR ? `<line x1="${outW - 0.5}" y1="0" x2="${outW - 0.5}" y2="${outH}" stroke="${panelBdr}" stroke-width="1"/>` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${outW} ${outH}" role="img">
  <title>${escapeXml(title)}</title>
  <desc>${escapeXml(desc)}</desc>
  <style>
${CYCLE_CSS}
    .t { stroke-width: 2.2px; stroke-linejoin: round; paint-order: stroke; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    ${defsExtra}
    ${tr ? tr.defsMarkup() : ''}
  </defs>
  <g class="accent-cycle">
    <rect x="0" y="0" width="${outW}" height="${outH}" fill="${panelBg}"/>
    ${leftLine}
    ${rightLine}
    <svg x="${pf.padL}" y="${pf.padT}" width="${innerW}" height="${innerH}" viewBox="0 0 ${W} ${H}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
      <line x1="${radius}" y1="1.5" x2="${W - radius}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
      ${body}
    </svg>
  </g>
</svg>\n`;
}
