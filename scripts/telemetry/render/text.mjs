/**
 * text.mjs — Vector outline text renderer using @fontsource .woff + opentype.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODULES_DIR = path.resolve(__dirname, '../../node_modules');

function loadFont(relPath) {
  const buf = fs.readFileSync(path.join(MODULES_DIR, relPath));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

function loadFontOptional(absPath, fallback) {
  try {
    if (fs.existsSync(absPath)) {
      const buf = fs.readFileSync(absPath);
      return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    }
  } catch { /* fallback on non-macOS */ }
  return fallback;
}

const inter600Font = loadFont('@fontsource/inter/files/inter-latin-600-normal.woff');
export const FONTS = {
  inter500: loadFont('@fontsource/inter/files/inter-latin-500-normal.woff'),
  inter600: inter600Font,
  timesBold: loadFontOptional(path.resolve(__dirname, '../../fonts/Times New Roman Bold.ttf'), loadFontOptional('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf', inter600Font)),
  mono500: loadFont('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
};

export function measureText(fontKey, text, size, { letterSpacing = 0, kerning = true } = {}) {
  const font = FONTS[fontKey];
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(String(text));
  let width = 0;
  for (let i = 0; i < glyphs.length; i++) {
    width += glyphs[i].advanceWidth * scale;
    if (kerning && i < glyphs.length - 1) {
      width += font.getKerningValue(glyphs[i], glyphs[i + 1]) * scale;
    }
    if (i < glyphs.length - 1 && letterSpacing) {
      width += letterSpacing * size;
    }
  }
  return width;
}

export function truncateText(fontKey, text, size, maxW, opts = {}) {
  const str = String(text || '');
  if (measureText(fontKey, str, size, opts) <= maxW) return str;
  const ell = '…';
  let lo = 0;
  let hi = str.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (measureText(fontKey, str.slice(0, mid) + ell, size, opts) <= maxW) lo = mid;
    else hi = mid - 1;
  }
  return str.slice(0, Math.max(0, lo)).trimEnd() + ell;
}

export function wrapBalanced(fontKey, text, size, maxW) {
  const str = String(text || '').trim();
  if (!str) return [];
  if (measureText(fontKey, str, size) <= maxW) return [str];
  const words = str.split(/\s+/);
  let best = null;
  let bestDiff = Infinity;
  for (let k = 1; k <= words.length - 2; k++) {
    const l1 = words.slice(0, k).join(' ');
    const l2 = words.slice(k).join(' ');
    const w1 = measureText(fontKey, l1, size);
    const w2 = measureText(fontKey, l2, size);
    if (w1 <= maxW && w2 <= maxW) {
      const diff = Math.abs(w1 - w2);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = [l1, l2];
      }
    }
  }
  if (best) return best;
  const l1Words = [];
  for (const w of words) {
    const cand = [...l1Words, w].join(' ');
    if (measureText(fontKey, cand, size) <= maxW) l1Words.push(w);
    else break;
  }
  const l1 = l1Words.join(' ') || words[0];
  const rest = words.slice(l1Words.length || 1).join(' ');
  return rest ? [l1, truncateText(fontKey, rest, size, maxW)] : [l1];
}

export function createTextRenderer(prefix) {
  const glyphMap = new Map();
  let nextId = 0;

  function render(fontKey, text, x, y, size, { anchor = 'start', letterSpacing = 0, kerning = true, fill = '#000', opacity = 1 } = {}) {
    const str = String(text ?? '');
    if (!str) return '';
    const font = FONTS[fontKey];
    const totalW = measureText(fontKey, str, size, { letterSpacing, kerning });
    let curX = x;
    if (anchor === 'middle') curX = x - totalW / 2;
    else if (anchor === 'end') curX = x - totalW;

    const scale = size / font.unitsPerEm;
    const normScale = +(size / 100).toFixed(4);
    const invScale = 100 / size;
    const glyphs = font.stringToGlyphs(str);
    const uses = [];

    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      if (g.index !== undefined) {
        const key = `${fontKey}:${g.index}`;
        let entry = glyphMap.get(key);
        if (!entry) {
          const d = g.getPath(0, 0, 100).toPathData(0);
          entry = d ? { id: `${prefix}${(nextId++).toString(36)}`, d } : { id: null, d: '' };
          glyphMap.set(key, entry);
        }
        if (entry.id) {
          uses.push(`<use href="#${entry.id}" x="${Math.round(curX * invScale)}" y="${Math.round(y * invScale)}"/>`);
        }
      }
      curX += g.advanceWidth * scale;
      if (kerning && i < glyphs.length - 1) {
        curX += font.getKerningValue(g, glyphs[i + 1]) * scale;
      }
      if (i < glyphs.length - 1 && letterSpacing) {
        curX += letterSpacing * size;
      }
    }
    const opAttr = opacity < 1 ? ` opacity="${opacity}"` : '';
    return `<g class="t" fill="${fill}" stroke="${fill}"${opAttr} transform="scale(${normScale})">${uses.join('')}</g>`;
  }

  function defsMarkup() {
    const items = [];
    for (const entry of glyphMap.values()) {
      if (entry.id) items.push(`<path id="${entry.id}" d="${entry.d}"/>`);
    }
    return items.join('');
  }

  return { render, defsMarkup };
}
