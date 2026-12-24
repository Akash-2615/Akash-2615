/**
 * panel_tile.mjs — Wraps standalone SVGs in a seamless, animated outer panel tile
 * so multi-card README sections render as one continuous unbroken panel.
 */

import { CYCLE_CSS, heartbeatFilterDef, heartbeatStrokeMarkup } from './matrix.mjs';

const GLYPHS = ['0', '1', 'A', 'F', '7', 'C', '9', '3', 'E', '5'];

/**
 * Compute uniform per-tile horizontal padding for a row of `count` equal-width cards
 * so every card in the row has the exact same innerW and outH.
 */
export function rowTileGeom(count, idx, { totalW = 900, outer = 15, gap = 12 } = {}) {
  const outW = totalW / count;
  // Ensure total padding is divisible by count by adjusting outer if needed
  let effOuter = outer;
  const rem = (2 * effOuter + (count - 1) * gap) % count;
  if (rem !== 0) {
    // Pick nearest outer >= gap/2 that makes total divisible by count
    for (let d = 1; d < count; d++) {
      if ((2 * (outer + d) + (count - 1) * gap) % count === 0) { effOuter = outer + d; break; }
      if (outer - d >= gap && (2 * (outer - d) + (count - 1) * gap) % count === 0) { effOuter = outer - d; break; }
    }
  }
  const perTilePad = (2 * effOuter + (count - 1) * gap) / count;
  let padL = effOuter;
  for (let i = 0; i < idx; i++) {
    const prevPadR = perTilePad - padL;
    padL = gap - prevPadR;
  }
  const padR = perTilePad - padL;
  return {
    outW,
    padL,
    padR,
    edgeL: idx === 0,
    edgeR: idx === count - 1,
  };
}

function buildBgAnim(animType, outW, outH, accent, seed = 0) {
  if (!animType || animType === 'none') return '';

  if (animType === 'constellation') {
    const pts = [];
    const cols = Math.max(3, Math.round(outW / 58));
    const rows = Math.max(2, Math.round(outH / 52));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jx = ((c * 37 + r * 19 + seed * 13) % 24) - 12;
        const jy = ((c * 23 + r * 41 + seed * 7) % 18) - 9;
        const x = Math.round(((c + 0.5) * outW) / cols + jx);
        const y = Math.round(((r + 0.5) * outH) / rows + jy);
        pts.push({ x, y, i: r * cols + c });
      }
    }
    const lines = [];
    for (let i = 0; i < pts.length - 1; i++) {
      if ((i + 1) % cols !== 0) {
        lines.push(`<line x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}"/>`);
      }
      if (i + cols < pts.length && (i + seed) % 2 === 0) {
        lines.push(`<line x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + cols].x}" y2="${pts[i + cols].y}"/>`);
      }
    }
    const stars = pts.map((p) => {
      const dur = (3.4 + (p.i % 4) * 0.9).toFixed(1);
      const begin = ((p.i * 0.65) % 4.5).toFixed(2);
      return `<circle cx="${p.x}" cy="${p.y}" r="1.4" fill="${accent}" opacity="0.08"><animate attributeName="opacity" values="0.05;0.34;0.05" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
    });
    return `<g stroke="${accent}" stroke-width="0.7" stroke-opacity="0.11" fill="none">${lines.join('')}</g><g>${stars.join('')}</g>`;
  }

  if (animType === 'waveform') {
    const y1 = Math.round(outH * 0.34);
    const y2 = Math.round(outH * 0.68);
    const amp1 = Math.min(18, Math.round(outH * 0.14));
    const amp2 = Math.min(14, Math.round(outH * 0.11));
    const w = outW;
    const p1 = `M 0 ${y1} Q ${Math.round(w * 0.25)} ${y1 - amp1} ${Math.round(w * 0.5)} ${y1} T ${w} ${y1}`;
    const p2 = `M 0 ${y2} Q ${Math.round(w * 0.25)} ${y2 + amp2} ${Math.round(w * 0.5)} ${y2} T ${w} ${y2}`;
    return `<g fill="none" stroke="${accent}" stroke-linecap="round">` +
      `<path d="${p1}" stroke-width="1" stroke-opacity="0.13" stroke-dasharray="10 8">` +
      `<animate attributeName="stroke-dashoffset" from="0" to="-36" dur="6s" repeatCount="indefinite"/></path>` +
      `<path d="${p2}" stroke-width="0.9" stroke-opacity="0.10" stroke-dasharray="14 10">` +
      `<animate attributeName="stroke-dashoffset" from="0" to="48" dur="8s" repeatCount="indefinite"/></path>` +
      `</g>`;
  }

  if (animType === 'matrix') {
    const cols = Math.max(6, Math.round(outW / 32));
    const rows = Math.max(2, Math.min(7, Math.floor(outH / 26)));
    const stepX = outW / cols;
    const els = [];
    for (let c = 0; c < cols; c++) {
      const x = Math.round(stepX * (c + 0.5));
      const dur = (4.2 + (((c + seed) * 7) % 5) * 0.7).toFixed(1);
      const begin = ((((c + seed) * 13) % 11) * 0.45).toFixed(2);
      const colLines = [];
      for (let r = 0; r < rows; r++) {
        const y = Math.round(14 + r * (outH / rows));
        const ch = GLYPHS[((c + seed) * 3 + r * 5) % GLYPHS.length];
        colLines.push(`<text x="${x}" y="${y}">${ch}</text>`);
      }
      els.push(
        `<g opacity="0.03">${colLines.join('')}` +
        `<animate attributeName="opacity" values="0.03;0.20;0.03" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`
      );
    }
    return `<g font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="10" text-anchor="middle" fill="${accent}">${els.join('')}</g>`;
  }

  if (animType === 'horizon') {
    const yMid = Math.round(outH * 0.5);
    return `<g fill="none">` +
      `<line x1="0" y1="${yMid}" x2="${outW}" y2="${yMid}" stroke="${accent}" stroke-width="0.8" stroke-opacity="0.10"/>` +
      `<rect x="-120" y="0" width="120" height="${outH}" fill="${accent}" opacity="0.04">` +
      `<animate attributeName="x" values="-120;${outW + 40}" dur="9s" repeatCount="indefinite"/></rect>` +
      `<circle cx="0" cy="${yMid}" r="2.2" fill="${accent}" opacity="0.35">` +
      `<animate attributeName="cx" values="0;${outW}" dur="9s" repeatCount="indefinite"/></circle>` +
      `</g>`;
  }

  if (animType === 'signal') {
    const cols = Math.max(4, Math.round(outW / 44));
    const rows = Math.max(2, Math.round(outH / 44));
    const dots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.round(((c + 0.5) * outW) / cols);
        const y = Math.round(((r + 0.5) * outH) / rows);
        const dur = (3.6 + ((c + r + seed) % 4) * 0.8).toFixed(1);
        const begin = (((c * 3 + r * 5 + seed) % 9) * 0.4).toFixed(2);
        dots.push(
          `<circle cx="${x}" cy="${y}" r="1.1" fill="${accent}" opacity="0.06">` +
          `<animate attributeName="opacity" values="0.05;0.24;0.05" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`
        );
      }
    }
    const lineY = Math.round(outH * 0.5);
    return `<g>${dots.join('')}</g>` +
      `<line x1="0" y1="${lineY}" x2="${outW}" y2="${lineY}" stroke="${accent}" stroke-width="0.7" stroke-opacity="0.10" stroke-dasharray="6 10">` +
      `<animate attributeName="stroke-dashoffset" from="0" to="-32" dur="5s" repeatCount="indefinite"/></line>`;
  }

  return '';
}

/**
 * Wrap an existing standalone SVG string inside an outer seamless panel tile.
 */
export function wrapInPanelTile(svgStr, themeName = 'dark', {
  outW = 900,
  padL = 14,
  padR = 14,
  padT = 6,
  padB = 6,
  edgeL = true,
  edgeR = true,
  rounded = false,
  animType = 'none',
  seed = 0,
  extraH = 0,
  panelBg: customPanelBg = null,
  panelBdr: customPanelBdr = null,
  accent: customAccent = null,
  noCycle = false,
} = {}) {
  const vbMatch = svgStr.match(/viewBox="0\s+0\s+([\d.]+)\s+([\d.]+)"/);
  const wMatch = svgStr.match(/\bwidth="([\d.]+)"/);
  const hMatch = svgStr.match(/\bheight="([\d.]+)"/);
  const W = vbMatch ? Number(vbMatch[1]) : Number(wMatch?.[1] || 900);
  const H = vbMatch ? Number(vbMatch[2]) : Number(hMatch?.[1] || 100);

  const innerW = outW - padL - padR;
  const innerH = +(H * (innerW / W)).toFixed(2);
  const outH = Math.round(innerH + padT + padB + extraH);

  const isDark = themeName === 'dark';
  const panelBg = customPanelBg || (isDark ? '#0a0e14' : '#f0f4f8');
  const panelBdr = customPanelBdr || (isDark ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)');
  const accent = customAccent || (isDark ? '#58b6ff' : '#0969da');

  const hbFilterId = `pt-hb-${themeName}-${seed}`;
  const bgRect = rounded
    ? `<rect x="0.5" y="0.5" width="${outW - 1}" height="${outH - 1}" rx="16" fill="${panelBg}" stroke="${panelBdr}" stroke-width="1"/>${heartbeatStrokeMarkup(`x="1" y="1" width="${outW - 2}" height="${outH - 2}" rx="16"`, accent, hbFilterId, { isRect: true })}`
    : `<rect x="0" y="0" width="${outW}" height="${outH}" fill="${panelBg}"/>`;
  const leftLine = !rounded && edgeL ? `<line x1="0.5" y1="0" x2="0.5" y2="${outH}" stroke="${panelBdr}" stroke-width="1"/>${heartbeatStrokeMarkup(`x1="1" y1="0" x2="1" y2="${outH}"`, accent, hbFilterId, { isLine: true })}` : '';
  const rightLine = !rounded && edgeR ? `<line x1="${outW - 0.5}" y1="0" x2="${outW - 0.5}" y2="${outH}" stroke="${panelBdr}" stroke-width="1"/>${heartbeatStrokeMarkup(`x1="${outW - 1}" y1="0" x2="${outW - 1}" y2="${outH}"`, accent, hbFilterId, { isLine: true })}` : '';

  const titleMatch = svgStr.match(/<title>([\s\S]*?)<\/title>/);
  const descMatch = svgStr.match(/<desc>([\s\S]*?)<\/desc>/);
  const titleTag = titleMatch ? `<title>${titleMatch[1]}</title>` : '';
  const descTag = descMatch ? `<desc>${descMatch[1]}</desc>` : '';

  // Prevent double hue-rotation if the inner SVG already has .accent-cycle
  let innerSvg = svgStr
    .replace(/\.accent-cycle\s*\{[^}]*\}/g, '/* accent-cycle handled by outer tile */')
    .replace(/\bclass="accent-cycle"/g, 'class="accent-cycle-inner"')
    .replace(/<svg\b[^>]*>/, `<svg x="${padL}" y="${padT}" width="${innerW}" height="${innerH}" viewBox="0 0 ${W} ${H}">`);

  const bgMarkup = buildBgAnim(animType, outW, outH, accent, seed);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${outW} ${outH}" role="img">
  ${titleTag}
  ${descTag}
  <style>
${noCycle ? '' : CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>${heartbeatFilterDef(hbFilterId)}</defs>
  <g${noCycle ? '' : ' class="accent-cycle"'}>
    ${bgRect}
    ${bgMarkup}
    ${leftLine}
    ${rightLine}
    ${innerSvg}
  </g>
</svg>\n`;
}
