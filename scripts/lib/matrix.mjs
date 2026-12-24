/**
 * matrix.mjs — Shared subtle Matrix-fade animation layer + 24s synchronized color-cycling CSS.
 */

export const CYCLE_CSS = `    @keyframes cycle15 {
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
    .accent-cycle { animation: cycle15 24s linear infinite; }`;

const GLYPHS = ['0', '1', 'A', 'F', '7', 'C', '9', '3', 'E', '5'];

export function matrixLayer(W, H, accent, { cols = 26, maxOpacity = 0.22, clipId = null } = {}) {
  const stepX = W / cols;
  const rows = Math.max(1, Math.min(8, Math.floor(H / 26)));
  const els = [];

  for (let c = 0; c < cols; c++) {
    const x = Math.round(stepX * (c + 0.5));
    const dur = (4.2 + ((c * 7) % 5) * 0.7).toFixed(1);
    const begin = (((c * 13) % 11) * 0.45).toFixed(2);
    const colLines = [];
    for (let r = 0; r < rows; r++) {
      const y = Math.round(14 + r * (H / rows));
      const ch = GLYPHS[(c * 3 + r * 5) % GLYPHS.length];
      colLines.push(`<text x="${x}" y="${y}">${ch}</text>`);
    }
    els.push(
      `<g opacity="0.03">${colLines.join('')}` +
        `<animate attributeName="opacity" values="0.02;${maxOpacity};0.02" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `</g>`
    );
  }

  const clipAttr = clipId ? ` clip-path="url(#${clipId})"` : '';
  return `<g${clipAttr} font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="10" text-anchor="middle" fill="${accent}">${els.join('')}</g>`;
}

export function glowFilterDef(id) {
  return `<filter id="${id}" x="-6%" y="-8%" width="112%" height="116%"><feGaussianBlur stdDeviation="2.5"/></filter>`;
}

export function breathingGlowBorder(x, y, w, h, rx, accent, filterId, beginSec = 0) {
  const begin = beginSec ? ` begin="${Number(beginSec).toFixed(2)}s"` : '';
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${accent}" stroke-width="4" filter="url(#${filterId})" opacity="0.14">` +
    `<animate attributeName="opacity" values="0.14;0.72;0.20;0.58;0.14;0.14" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s"${begin} repeatCount="indefinite"/></rect>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${accent}" stroke-width="2" opacity="0.28">` +
    `<animate attributeName="opacity" values="0.28;0.94;0.36;0.84;0.28;0.28" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s"${begin} repeatCount="indefinite"/></rect>`
  );
}

export function heartbeatFilterDef(id) {
  return `<filter id="${id}" x="-4%" y="-6%" width="108%" height="112%"><feGaussianBlur stdDeviation="3.5"/></filter>`;
}

export function heartbeatStrokeMarkup(dOrAttrs, accent, filterId, { isLine = false, isRect = false } = {}) {
  const geom = isLine || isRect ? dOrAttrs : `d="${dOrAttrs}"`;
  const tag = isLine ? 'line' : isRect ? 'rect' : 'path';
  const animGlow = `<animate attributeName="opacity" values="0.14;0.72;0.20;0.58;0.14;0.14" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s" repeatCount="indefinite"/>`;
  const animCore = `<animate attributeName="opacity" values="0.28;0.94;0.36;0.84;0.28;0.28" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s" repeatCount="indefinite"/>`;
  return (
    `<${tag} ${geom} fill="none" stroke="${accent}" stroke-width="4" filter="url(#${filterId})" opacity="0.14">${animGlow}</${tag}>` +
    `<${tag} ${geom} fill="none" stroke="${accent}" stroke-width="2" opacity="0.28">${animCore}</${tag}>`
  );
}
