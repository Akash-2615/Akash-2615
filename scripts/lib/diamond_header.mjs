import { CYCLE_CSS, matrixLayer, heartbeatFilterDef, heartbeatStrokeMarkup } from './matrix.mjs';

const THEMES = {
  dark: {
    panelBg: '#0a0e14',
    panelBdr: 'rgba(88,182,255,0.22)',
    surfTop: '#131a24',
    surfBot: '#0e131b',
    bdrTop: 'rgba(255,255,255,0.16)',
    bdrBot: 'rgba(255,255,255,0.05)',
    topHi: 'rgba(255,255,255,0.08)',
    hairline: 'rgba(255,255,255,0.12)',
    textPrimary: '#e6edf3',
    textTertiary: '#6b7685',
    accent: '#58b6ff',
  },
  light: {
    panelBg: '#f0f4f8',
    panelBdr: 'rgba(9,105,218,0.22)',
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    topHi: 'rgba(255,255,255,0.92)',
    hairline: 'rgba(31,35,40,0.12)',
    textPrimary: '#1f2328',
    textTertiary: '#818b98',
    accent: '#0969da',
  },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buildDiamondHeaderParts({
  titleText,
  font,
  themeName,
  idPrefix,
  W = 900,
  H = 64,
  th: customTh = null,
}) {
  const th = customTh || THEMES[themeName];
  const id = `${idPrefix}-${themeName}`;
  const titleSize = 22;
  const titleW = font.getAdvanceWidth(titleText, titleSize, { kerning: true });
  const boxW = Math.min(W - 40, Math.max(220, Math.ceil(titleW) + 104));
  const boxH = 54;
  const boxX = Math.round((W - boxW) / 2);
  const boxY = Math.round((H - boxH) / 2);
  const c = 11;

  const x1 = boxX;
  const x2 = boxX + boxW;
  const y1 = boxY;
  const y2 = boxY + boxH;
  const panelD = `M ${x1 + c} ${y1} L ${x2 - c} ${y1} L ${x2} ${y1 + c} L ${x2} ${y2 - c} L ${x2 - c} ${y2} L ${x1 + c} ${y2} L ${x1} ${y2 - c} L ${x1} ${y1 + c} Z`;
  const perim = Math.round(2 * (boxW + boxH));

  const startX = Math.round(W / 2 - titleW / 2);
  const titlePath = font.getPath(titleText, startX, boxY + 32, titleSize, { kerning: true }).toPathData(2);

  const midY = Math.round(H / 2);
  const dLeftX = boxX + 24;
  const dRightX = boxX + boxW - 24;
  const dLeft = `<polygon points="${dLeftX - 5},${midY} ${dLeftX},${midY - 5} ${dLeftX + 5},${midY} ${dLeftX},${midY + 5}" fill="${th.accent}" opacity="0.80"><animate attributeName="opacity" values="0.45;1;0.45" dur="4s" repeatCount="indefinite"/></polygon>`;
  const dRight = `<polygon points="${dRightX - 5},${midY} ${dRightX},${midY - 5} ${dRightX + 5},${midY} ${dRightX},${midY + 5}" fill="${th.accent}" opacity="0.80"><animate attributeName="opacity" values="0.45;1;0.45" dur="4s" begin="2s" repeatCount="indefinite"/></polygon>`;

  const sideLines = boxX > 28
    ? `<line x1="18" y1="${midY}" x2="${boxX - 10}" y2="${midY}" stroke="${th.hairline}" stroke-width="1"/>
       <line x1="${boxX + boxW + 10}" y1="${midY}" x2="${W - 18}" y2="${midY}" stroke="${th.hairline}" stroke-width="1"/>`
    : '';

  const lineY = boxY + 43;
  const linePad = 38;
  const lineW = boxW - 2 * linePad;
  const underline =
    `<line x1="${boxX + linePad}" y1="${lineY}" x2="${boxX + boxW - linePad}" y2="${lineY}" stroke="url(#${id}-base)" stroke-width="1"/>` +
    `<g clip-path="url(#${id}-lclip)"><rect x="${boxX + linePad - 80}" y="${lineY - 0.75}" width="110" height="1.5" fill="url(#${id}-swp)">` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;${lineW + 160} 0" dur="5.5s" repeatCount="indefinite"/></rect></g>`;

  const defs = `
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-base" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="20%" stop-color="${th.textTertiary || th.textSecondary}" stop-opacity="0.35"/>
      <stop offset="80%" stop-color="${th.textTertiary || th.textSecondary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="260" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="38%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="62%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${boxX - 260} 0;${boxX + boxW + 40} 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="${id}-lclip"><rect x="${boxX + linePad}" y="${lineY - 1.5}" width="${lineW}" height="3"/></clipPath>
  `;

  const markup = `
    ${sideLines}
    <path d="${panelD}" fill="url(#${id}-surf)" stroke="${th.bdrTop}" stroke-width="1"/>
    <path d="${panelD}" fill="none" stroke="${th.accent}" stroke-width="1.2" opacity="0.20">
      <animate attributeName="opacity" values="0.16;0.55;0.16" dur="6s" repeatCount="indefinite"/>
    </path>
    <path d="${panelD}" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-dasharray="140 ${perim}" opacity="0.75">
      <animate attributeName="stroke-dashoffset" values="140;-${perim}" dur="6.5s" repeatCount="indefinite"/>
    </path>
    ${dLeft}${dRight}
    <path d="${titlePath}" fill="url(#${id}-shim)"/>
    ${underline}
  `;

  return { defs, markup };
}

/**
 * Build a dynamic-width diamond-cut sub-panel section header SVG.
 */
export function buildDiamondHeaderSvg({
  titleText,
  font,
  themeName,
  idPrefix,
  W = 900,
  H = 80,
  outerPanelTop = true,
}) {
  const th = THEMES[themeName];
  const id = `${idPrefix}-${themeName}`;
  const titleSize = 22;
  const titleW = font.getAdvanceWidth(titleText, titleSize, { kerning: true });
  const boxW = Math.min(W - 40, Math.max(220, Math.ceil(titleW) + 104));
  const boxH = 54;
  const boxX = Math.round((W - boxW) / 2);
  const boxY = outerPanelTop ? 16 : Math.round((H - boxH) / 2);
  const c = 11; // 45-degree diamond chamfer cut

  const x1 = boxX;
  const x2 = boxX + boxW;
  const y1 = boxY;
  const y2 = boxY + boxH;
  const panelD = `M ${x1 + c} ${y1} L ${x2 - c} ${y1} L ${x2} ${y1 + c} L ${x2} ${y2 - c} L ${x2 - c} ${y2} L ${x1 + c} ${y2} L ${x1} ${y2 - c} L ${x1} ${y1 + c} Z`;
  const perim = Math.round(2 * (boxW + boxH));

  const startX = Math.round(W / 2 - titleW / 2);
  const titlePath = font.getPath(titleText, startX, boxY + 32, titleSize, { kerning: true }).toPathData(2);

  const midY = Math.round(boxY + boxH / 2);
  const dLeftX = boxX + 24;
  const dRightX = boxX + boxW - 24;
  const dLeft = `<polygon points="${dLeftX - 5},${midY} ${dLeftX},${midY - 5} ${dLeftX + 5},${midY} ${dLeftX},${midY + 5}" fill="${th.accent}" opacity="0.80"><animate attributeName="opacity" values="0.45;1;0.45" dur="4s" repeatCount="indefinite"/></polygon>`;
  const dRight = `<polygon points="${dRightX - 5},${midY} ${dRightX},${midY - 5} ${dRightX + 5},${midY} ${dRightX},${midY + 5}" fill="${th.accent}" opacity="0.80"><animate attributeName="opacity" values="0.45;1;0.45" dur="4s" begin="2s" repeatCount="indefinite"/></polygon>`;

  const sideLines = boxX > 28
    ? `<line x1="18" y1="${midY}" x2="${boxX - 10}" y2="${midY}" stroke="${th.hairline}" stroke-width="1"/>
       <line x1="${boxX + boxW + 10}" y1="${midY}" x2="${W - 18}" y2="${midY}" stroke="${th.hairline}" stroke-width="1"/>`
    : '';

  const lineY = boxY + 43;
  const linePad = 38;
  const lineW = boxW - 2 * linePad;
  const underline =
    `<line x1="${boxX + linePad}" y1="${lineY}" x2="${boxX + boxW - linePad}" y2="${lineY}" stroke="url(#${id}-base)" stroke-width="1"/>` +
    `<g clip-path="url(#${id}-lclip)"><rect x="${boxX + linePad - 80}" y="${lineY - 0.75}" width="110" height="1.5" fill="url(#${id}-swp)">` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;${lineW + 160} 0" dur="5.5s" repeatCount="indefinite"/></rect></g>`;

  const topClipPath = outerPanelTop
    ? `<clipPath id="${id}-topclip"><path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H} Z"/></clipPath>
       ${heartbeatFilterDef(`${id}-hbf`)}`
    : '';

  const topBorderD = `M 1 ${H} L 1 18 A 17 17 0 0 1 18 1 L ${W - 18} 1 A 17 17 0 0 1 ${W - 1} 18 L ${W - 1} ${H}`;
  const outerTopMarkup = outerPanelTop
    ? `<path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H} Z" fill="${th.panelBg}"/>
       ${matrixLayer(W, H, th.accent, { cols: 26, maxOpacity: 0.22, clipId: `${id}-topclip` })}
       <path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H}" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
       ${heartbeatStrokeMarkup(topBorderD, th.accent, `${id}-hbf`)}
       <line x1="18.5" y1="1.5" x2="${W - 18.5}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(titleText)}</title>
  <desc>${esc(titleText)}</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-base" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="20%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="80%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="260" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="38%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="62%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${boxX - 260} 0;${boxX + boxW + 40} 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="${id}-lclip"><rect x="${boxX + linePad}" y="${lineY - 1.5}" width="${lineW}" height="3"/></clipPath>
    ${topClipPath}
  </defs>
  <g class="accent-cycle">
    ${outerTopMarkup}
    ${sideLines}
    <path d="${panelD}" fill="url(#${id}-surf)" stroke="${th.bdrTop}" stroke-width="1"/>
    <path d="${panelD}" fill="none" stroke="${th.accent}" stroke-width="1.2" opacity="0.20">
      <animate attributeName="opacity" values="0.16;0.55;0.16" dur="6s" repeatCount="indefinite"/>
    </path>
    <path d="${panelD}" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-dasharray="140 ${perim}" opacity="0.75">
      <animate attributeName="stroke-dashoffset" values="140;-${perim}" dur="6.5s" repeatCount="indefinite"/>
    </path>
    ${dLeft}${dRight}
    <path d="${titlePath}" fill="url(#${id}-shim)"/>
    ${underline}
  </g>
</svg>\n`;
}
