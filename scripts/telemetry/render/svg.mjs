/**
 * svg.mjs — Shared SVG card shell & formatting helpers.
 */

export function escapeXml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

export function svgShell({ id, W, H, radius = 14, th, title, desc, defsExtra = '', body, tr }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${escapeXml(title)}</title>
  <desc>${escapeXml(desc)}</desc>
  <style>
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
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="${radius}" y1="1.5" x2="${W - radius}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
  ${body}
</svg>\n`;
}
