/**
 * build_research.mjs — Generates redesigned Research & Publications SVGs (dark & light themes):
 *   - research-header-{dark,light}.svg      (900x48, CAPS typing + shimmer)
 *   - research-papers-{dark,light}.svg      (290x132, 3-col card)
 *   - research-cases-{dark,light}.svg       (290x132, 3-col card)
 *   - research-reviews-{dark,light}.svg     (290x132, 3-col card)
 *   - research-featured-{dark,light}.svg    (616x124, Featured Paper card)
 *   - research-orcid-{dark,light}.svg       (272x124, ORCID card)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { wrapInPanelTile, rowTileGeom } from './lib/panel_tile.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'research');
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
    desc: '#cbd5e1',
    muted: '#9aa4b2',
    accent: '#58b6ff',
    badgeBg: 'rgba(88,182,255,0.12)',
    badgeBdr: 'rgba(88,182,255,0.42)',
    gold: '#f59e0b',
    goldBg: 'rgba(245,158,11,0.14)',
    goldBdr: 'rgba(245,158,11,0.45)',
    wellBg: 'rgba(255,255,255,0.04)',
    wellBdr: 'rgba(255,255,255,0.10)',
    hairline: 'rgba(255,255,255,0.10)',
    orcid: '#A6CE39',
  },
  light: {
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    hi: 'rgba(255,255,255,0.9)',
    title: '#1f2328',
    desc: '#334155',
    muted: '#59636e',
    accent: '#0969da',
    badgeBg: 'rgba(9,105,218,0.08)',
    badgeBdr: 'rgba(9,105,218,0.35)',
    gold: '#b45309',
    goldBg: 'rgba(245,158,11,0.12)',
    goldBdr: 'rgba(180,83,9,0.35)',
    wellBg: 'rgba(31,35,40,0.04)',
    wellBdr: 'rgba(31,35,40,0.10)',
    hairline: 'rgba(31,35,40,0.10)',
    orcid: '#779A1E',
  },
};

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
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function simpleGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(simpleIconsJson, name);
  const rendered = iconToSVG(data, { height: size });
  const vb = rendered.attributes.viewBox || '0 0 24 24';
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}" fill="${color}">${body}</svg>`;
}

function buildHeader(themeName) {
  const th = THEMES[themeName];
  const id = `rh-${themeName}`;
  const W = 900;
  const H = 48;
  const titleText = 'RESEARCH & PUBLICATIONS';
  const titleSize = 26;
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const startX = Math.round(450 - titleW / 2);
  const endX = startX + titleW + 4;
  const titlePath = fontBold.getPath(titleText, startX, 27, titleSize, { kerning: true }).toPathData(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>RESEARCH &amp; PUBLICATIONS</title>
  <desc>Research &amp; Publications</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><rect x="${startX - 2}" y="2" width="${titleW + 6}" height="34">
      <animate attributeName="width" values="0;${titleW + 6};${titleW + 6};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="240" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${startX - 240} 0;${endX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="20%" stop-color="${th.accent}" stop-opacity="0.35"/>
      <stop offset="80%" stop-color="${th.accent}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-lclip"><rect x="120" y="39" width="660" height="3"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <g clip-path="url(#${id}-clip)">
      <path d="${titlePath}" fill="url(#${id}-shim)"/>
    </g>
    <rect x="${endX}" y="6" width="2.4" height="23" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${startX};${endX};${endX};${startX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <line x1="120" y1="40" x2="780" y2="40" stroke="url(#${id}-line)" stroke-width="1"/>
    <g clip-path="url(#${id}-lclip)">
      <rect x="-40" y="39.25" width="160" height="1.5" fill="url(#${id}-swp)">
        <animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/>
      </rect>
    </g>
  </g>
</svg>\n`;
}

function buildCategoryCard(card, idx, themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `rc-${card.slug}-${themeName}`;
  const W = 290;
  const H = 132;

  const numPath = fontBold.getPath(card.count, 20, 44, 30, { kerning: true }).toPathData(2);
  const titlePath = fontBold.getPath(card.title, 20, 72, 16.5, { kerning: true }).toPathData(2);
  const icon = lucideGlyph(card.icon, 18, W - 47, 23, th.accent, `${id}-ic`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(card.count)} ${esc(card.title)}</title>
  <desc>${esc(card.count)} ${esc(card.title)} — ${esc(card.sub)}</desc>
  <style>
${CYCLE_CSS}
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
    <radialGradient id="${id}-glow" cx="90%" cy="15%" r="50%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.09' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-glow)"/>
    <line x1="15" y1="1.5" x2="${W - 15}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <rect x="${W - 56}" y="14" width="36" height="36" rx="10" fill="${th.wellBg}" stroke="${th.wellBdr}" stroke-width="1"/>
    ${icon}
    <path d="${numPath}" fill="${th.title}"/>
    <path d="${titlePath}" fill="${th.title}"/>
    <text x="20" y="92" font-family="${SANS}" font-size="12" font-weight="500" fill="${th.muted}">${esc(card.sub)}</text>
    <rect x="20" y="108" width="28" height="2.5" rx="1.25" fill="${th.accent}" opacity="0.6">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="3.6s" begin="${(idx * 0.5).toFixed(1)}s" repeatCount="indefinite"/>
    </rect>
    <text x="${W - 72}" y="113" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${th.accent}">Explore</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" begin="${(idx * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
      <path d="M${W - 30} 109.5h10m-3.5-3.5 3.5 3.5-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>\n`;
}

function buildFeaturedPaper(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `rf-${themeName}`;
  const W = 616;
  const H = 124;

  const titlePath = fontBold.getPath('Agentic CTI-Hybrid', 22, 66, 20, { kerning: true }).toPathData(2);
  const pill1W = 114;
  const pill2W = 198;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Featured Paper: Agentic CTI-Hybrid</title>
  <desc>Agentic CTI-Hybrid — six-agent LLM cyber threat intelligence + cyber-physical correlation, ICCSI-2026 (S-VYASA Bengaluru), Springer IFIP AICT.</desc>
  <style>
${CYCLE_CSS}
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
    <radialGradient id="${id}-glow" cx="92%" cy="18%" r="45%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.09' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-glow)"/>
    <line x1="15" y1="1.5" x2="${W - 15}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <rect x="22" y="16" width="${pill1W}" height="22" rx="11" fill="${th.badgeBg}" stroke="${th.badgeBdr}" stroke-width="1"/>
    <text x="${22 + pill1W / 2}" y="30.5" text-anchor="middle" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.accent}">FEATURED PAPER</text>
    <rect x="${22 + pill1W + 8}" y="16" width="${pill2W}" height="22" rx="11" fill="${th.goldBg}" stroke="${th.goldBdr}" stroke-width="1"/>
    <text x="${22 + pill1W + 8 + pill2W / 2}" y="30.5" text-anchor="middle" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.gold}">ICCSI-2026 · Springer IFIP AICT</text>
    <rect x="${W - 122}" y="16" width="100" height="24" rx="12" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>
    <text x="${W - 108}" y="31.5" font-family="${SANS}" font-size="11" font-weight="700" fill="${th.accent}">Read Paper</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${W - 44} 28h11m-4-4 4 4-4 4" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="${titlePath}" fill="${th.title}"/>
    <text x="22" y="90" font-family="${SANS}" font-size="13" font-weight="700" fill="${th.desc}">Six-agent LLM cyber threat intelligence + cyber-physical correlation</text>
    <text x="22" y="108" font-family="${SANS}" font-size="12" font-weight="500" fill="${th.muted}">Presented at S-VYASA Bengaluru · Published in Springer IFIP AICT</text>
  </g>
</svg>\n`;
}

function buildOrcidCard(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `ro-${themeName}`;
  const W = 272;
  const H = 124;

  const orcidGlyph = simpleGlyph('orcid', 22, 27, 25, th.orcid, `${id}-or`);
  const titlePath = fontBold.getPath('ORCID Profile', 70, 39, 16, { kerning: true }).toPathData(2);
  const idPath = fontBold.getPath('0009-0006-8048-0498', 20, 79, 15.5, { kerning: true }).toPathData(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>ORCID 0009-0006-8048-0498</title>
  <desc>ORCID Researcher Profile: 0009-0006-8048-0498</desc>
  <style>
${CYCLE_CSS}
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
    <radialGradient id="${id}-glow" cx="90%" cy="18%" r="50%">
      <stop offset="0%" stop-color="${th.orcid}" stop-opacity="${isDark ? '0.10' : '0.06'}"/>
      <stop offset="100%" stop-color="${th.orcid}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15" fill="url(#${id}-glow)"/>
    <line x1="15" y1="1.5" x2="${W - 15}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <rect x="20" y="18" width="36" height="36" rx="10" fill="${th.wellBg}" stroke="${th.wellBdr}" stroke-width="1"/>
    ${orcidGlyph}
    <path d="${titlePath}" fill="${th.title}"/>
    <text x="70" y="53" font-family="${SANS}" font-size="11" font-weight="500" fill="${th.muted}">Verified Researcher ID</text>
    <path d="${idPath}" fill="${th.orcid}"/>
    <text x="20" y="106" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${th.accent}">View ORCID Record</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M132 102.5h11m-4-3.5 4 3.5-4 3.5" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>\n`;
}

const CARDS = [
  { slug: 'papers', count: '4', title: 'Research Papers', sub: 'Peer-reviewed & pre-print manuscripts', icon: 'file-text' },
  { slug: 'cases', count: '21', title: 'Case Studies', sub: 'Applied ML & systems deep dives', icon: 'book-open' },
  { slug: 'reviews', count: '2', title: 'Literature Reviews', sub: 'Structured domain surveys', icon: 'search' },
];

const generated = [];
for (const theme of ['dark', 'light']) {
  const files = [
    [`research-header-${theme}.svg`, wrapInPanelTile(buildHeader(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 6, padB: 6, edgeL: true, edgeR: true, animType: 'waveform', seed: 0,
    })],
    ...CARDS.map((c, idx) => [`research-${c.slug}-${theme}.svg`, wrapInPanelTile(buildCategoryCard(c, idx, theme), theme, {
      ...rowTileGeom(3, idx, { totalW: 900, outer: 15, gap: 12 }),
      padT: 4, padB: 6, animType: 'waveform', seed: idx + 1,
    })]),
    [`research-featured-${theme}.svg`, wrapInPanelTile(buildFeaturedPaper(theme), theme, {
      outW: 620, padL: 15, padR: 6, padT: 4, padB: 6, edgeL: true, edgeR: false, animType: 'waveform', seed: 4,
    })],
    [`research-orcid-${theme}.svg`, wrapInPanelTile(buildOrcidCard(theme), theme, {
      outW: 280, padL: 6, padR: 15, padT: 4, padB: 6, edgeL: false, edgeR: true, animType: 'waveform', seed: 5, extraH: 3,
    })],
  ];
  for (const [name, content] of files) {
    const p = path.join(OUT_DIR, name);
    fs.writeFileSync(p, content, 'utf8');
    generated.push({ file: name, bytes: fs.statSync(p).size });
  }
}

console.log(`Generated ${generated.length} research SVGs:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(32)} ${g.bytes} bytes`);
}
