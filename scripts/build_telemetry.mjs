/**
 * build_telemetry.mjs — Generates custom GitHub Stats (LED meter bars) & Languages (10x10 waffle grid) SVG.
 * Uses real live stats fetched from GitHub for Akash-2615:
 *   - 483 Contributions (1Y), 39 Public Repos, 13 Stars, 1 Follower
 *   - Top Languages by repo size: Jupyter Notebook 48%, Python 40%, JavaScript 10%, TypeScript 2%
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'telemetry');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "'Times New Roman',Times,Georgia,serif";
const fontBoldBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const fontBold = opentype.parse(fontBoldBuf.buffer.slice(fontBoldBuf.byteOffset, fontBoldBuf.byteOffset + fontBoldBuf.byteLength));

const THEMES = {
  dark: {
    surfTop: '#131a24',
    surfBot: '#0e131b',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    hi: 'rgba(255,255,255,0.07)',
    title: '#e6edf3',
    muted: '#94a3b8',
    accent: '#ef4444',
    unlit: 'rgba(255,255,255,0.06)',
  },
  light: {
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    hi: 'rgba(255,255,255,0.9)',
    title: '#1f2328',
    muted: '#59636e',
    accent: '#dc2626',
    unlit: 'rgba(31,35,40,0.08)',
  },
};

const STATS = [
  { label: 'Commits (1Y)', value: '483', lit: 10 },
  { label: 'Repositories', value: '39', lit: 8 },
  { label: 'Stars', value: '13', lit: 5 },
  { label: 'Followers', value: '1', lit: 2 },
];

const LANGS = [
  { name: 'Jupyter Notebook', pct: 48, color: '#f97316' },
  { name: 'Python', pct: 40, color: '#38bdf8' },
  { name: 'JavaScript', pct: 10, color: '#facc15' },
  { name: 'TypeScript', pct: 2, color: '#6366f1' },
];

function buildTelemetryCard(themeName) {
  const th = THEMES[themeName];
  const id = `gt-${themeName}`;
  const W = 900;
  const H = 250;
  const cardW = 442;
  const gap = 16;
  const leftX = 0;
  const rightX = cardW + gap;

  // Left card: GITHUB STATS with 4 vertical 10-segment LED bars
  const statHead = fontBold.getPath('GITHUB STATS', leftX + 34, 30, 12, { kerning: true }).toPathData(2);
  const segW = 28;
  const segH = 10;
  const segGap = 4;
  const baseBottomY = 204;
  const barXs = [62, 162, 262, 362];

  const barsMarkup = STATS.map((st, sIdx) => {
    const bx = barXs[sIdx];
    const valW = Math.ceil(fontBold.getAdvanceWidth(st.value, 14, { kerning: true }));
    const valPath = fontBold.getPath(st.value, bx + Math.round((segW - valW) / 2), baseBottomY - st.lit * (segH + segGap) - 8, 14, { kerning: true }).toPathData(2);
    const segments = [];
    for (let i = 0; i < 10; i++) {
      const sy = baseBottomY - (i + 1) * (segH + segGap);
      const isLit = i < st.lit;
      if (!isLit) {
        segments.push(`    <rect x="${bx}" y="${sy}" width="${segW}" height="${segH}" rx="2.5" fill="${th.unlit}"/>`);
      } else {
        const op = (0.45 + (i / 9) * 0.55).toFixed(2);
        const hiOp = Math.min(1, parseFloat(op) + 0.25).toFixed(2);
        const begin = (sIdx * 0.35 + i * 0.08).toFixed(2);
        segments.push(
          `    <rect x="${bx}" y="${sy}" width="${segW}" height="${segH}" rx="2.5" fill="${th.accent}" opacity="${op}"><animate attributeName="opacity" values="${op};${hiOp};${op}" dur="3.6s" begin="${begin}s" repeatCount="indefinite"/></rect>`
        );
      }
    }
    return `    <path d="${valPath}" fill="${th.title}"/>
${segments.join('\n')}
    <text x="${bx + segW / 2}" y="226" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="${th.muted}">${st.label}</text>`;
  }).join('\n');

  // Right card: LANGUAGES with 10x10 waffle grid (100 cells) + legend
  const langHead = fontBold.getPath('LANGUAGES', rightX + 34, 30, 12, { kerning: true }).toPathData(2);
  const cellColors = [];
  for (const l of LANGS) {
    for (let k = 0; k < l.pct; k++) cellColors.push(l.color);
  }
  while (cellColors.length < 100) cellColors.push(th.unlit);

  const waffleX = rightX + 24;
  const waffleY = 56;
  const cSize = 13;
  const cGap = 3.5;
  const waffleCells = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const idx = r * 10 + c;
      const col = cellColors[idx];
      const cx = (waffleX + c * (cSize + cGap)).toFixed(1);
      const cy = (waffleY + r * (cSize + cGap)).toFixed(1);
      const begin = (((r + c) * 0.12) % 3.6).toFixed(2);
      waffleCells.push(
        `    <rect x="${cx}" y="${cy}" width="${cSize}" height="${cSize}" rx="2.5" fill="${col}" opacity="0.9"><animate attributeName="opacity" values="0.82;1;0.82" dur="4s" begin="${begin}s" repeatCount="indefinite"/></rect>`
      );
    }
  }

  const legendX = rightX + 206;
  const legendMarkup = LANGS.map((l, idx) => {
    const ly = 78 + idx * 34;
    return `    <rect x="${legendX}" y="${ly}" width="11" height="11" rx="2.5" fill="${l.color}"/>
    <text x="${legendX + 20}" y="${ly + 9.5}" font-family="${SANS}" font-size="12.5" font-weight="700" fill="${th.title}">${l.name}</text>
    <text x="${rightX + cardW - 22}" y="${ly + 9.5}" text-anchor="end" font-family="${SANS}" font-size="12.5" font-weight="700" fill="${th.muted}">${l.pct}%</text>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>GitHub Stats &amp; Languages — Akash-2615</title>
  <desc>483 Commits (1Y), 39 Repositories, 13 Stars, 1 Follower · Languages: Jupyter Notebook 48%, Python 40%, JavaScript 10%, TypeScript 2%</desc>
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
  </defs>
  <rect x="${leftX + 0.5}" y="0.5" width="${cardW - 1}" height="${H - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="${leftX + 14}" y1="1.5" x2="${leftX + cardW - 14}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
  <rect x="${leftX + 18}" y="20" width="9" height="9" rx="2" fill="${th.accent}"/>
  <path d="${statHead}" fill="${th.title}"/>
${barsMarkup}
  <rect x="${rightX + 0.5}" y="0.5" width="${cardW - 1}" height="${H - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="${rightX + 14}" y1="1.5" x2="${rightX + cardW - 14}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
  <rect x="${rightX + 18}" y="20" width="9" height="9" rx="2" fill="${th.accent}"/>
  <path d="${langHead}" fill="${th.title}"/>
${waffleCells.join('\n')}
${legendMarkup}
</svg>\n`;
}

for (const theme of ['dark', 'light']) {
  const p = path.join(OUT_DIR, `github-stats-waffle-${theme}.svg`);
  fs.writeFileSync(p, buildTelemetryCard(theme), 'utf8');
  console.log(`github-stats-waffle-${theme}.svg: ${fs.statSync(p).size} bytes`);
}
