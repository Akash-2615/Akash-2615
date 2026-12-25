/**
 * build_ui.mjs — Generates editorial, restrained SVG UI assets in assets/ui/
 * using opentype.js vector text outlines (Inter + JetBrains Mono).
 *
 * Usage:
 *   node scripts/build_ui.mjs             # build all assets
 *   node scripts/build_ui.mjs --phase=1   # build only portfolio-card & link-* blocks
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { wrapInPanelTile, rowTileGeom } from './lib/panel_tile.mjs';
import { buildDiamondHeaderSvg } from './lib/diamond_header.mjs';
import { matrixLayer, glowFilterDef, breathingGlowBorder, heartbeatFilterDef, heartbeatStrokeMarkup } from './lib/matrix.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'ui');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Design System Constants
// ---------------------------------------------------------------------------
const DS = {
  radius: { card: 16, pill: 999, well: 10 },
  space: [0, 8, 12, 16, 24, 32],
  dark: {
    pageBg: '#0d1117',
    surfTop: '#131a24',
    surfBot: '#0e131b',
    wellBg: '#192230',
    wellBorder: 'rgba(255,255,255,0.08)',
    borderTop: 'rgba(255,255,255,0.14)',
    borderBot: 'rgba(255,255,255,0.04)',
    topHighlight: 'rgba(255,255,255,0.07)',
    pillBorder: 'rgba(255,255,255,0.14)',
    hairline: 'rgba(255,255,255,0.10)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#6b7685',
    accent: '#58b6ff',
    green: '#3fb950',
    sweepColor: '#ffffff',
    sweepOpacity: 0.14,
    constellationOpacity: 0.06,
  },
  light: {
    pageBg: '#ffffff',
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    wellBg: '#eef2f6',
    wellBorder: 'rgba(31,35,40,0.08)',
    borderTop: 'rgba(31,35,40,0.14)',
    borderBot: 'rgba(31,35,40,0.05)',
    topHighlight: 'rgba(255,255,255,0.9)',
    pillBorder: 'rgba(31,35,40,0.14)',
    hairline: 'rgba(31,35,40,0.10)',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textTertiary: '#818b98',
    accent: '#0969da',
    green: '#1a7f37',
    sweepColor: '#0969da',
    sweepOpacity: 0.18,
    constellationOpacity: 0.06,
  },
};

// ---------------------------------------------------------------------------
// Load .woff fonts via opentype.js
// ---------------------------------------------------------------------------
function loadFont(absOrRelPath) {
  const full = path.isAbsolute(absOrRelPath) ? absOrRelPath : path.join(__dirname, 'node_modules', absOrRelPath);
  const buf = fs.readFileSync(full);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const FONTS = {
  inter400: loadFont('/System/Library/Fonts/Supplemental/Times New Roman.ttf'),
  inter500: loadFont('/System/Library/Fonts/Supplemental/Times New Roman.ttf'),
  inter600: loadFont('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf'),
  mono500: loadFont('/System/Library/Fonts/Supplemental/Times New Roman.ttf'),
};

/**
 * Converts text into a crisp SVG <path> using opentype.js.
 * Supports anchor: 'start' | 'middle' | 'end', letterSpacing (in em, e.g. 0.16), kerning: true.
 */
function measureText(font, text, size, { letterSpacing = 0, kerning = true } = {}) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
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

function textToPath(font, text, size, x, y, opts = {}) {
  const { anchor = 'start', letterSpacing = 0, kerning = true, fill = '#e6edf3', opacity = null } = opts;
  // For small UI text (<= 14px), native <text> gives razor-sharp OS sub-pixel hinting
  // instead of jagged/heavy unhinted vector outlines.
  if (size <= 14) {
    const ff = "'Times New Roman',Times,Georgia,serif";
    const fw = font === FONTS.inter600 ? 700 : font === FONTS.inter400 ? 400 : 500;
    const lsAttr = letterSpacing ? ` letter-spacing="${letterSpacing}em"` : '';
    const ancAttr = anchor !== 'start' ? ` text-anchor="${anchor}"` : '';
    const opAttr = opacity !== null ? ` opacity="${opacity}"` : '';
    return `<text x="${x}" y="${y}" font-family="${ff}" font-size="${size}" font-weight="${fw}" fill="${fill}"${ancAttr}${lsAttr}${opAttr}>${esc(text)}</text>`;
  }

  const totalW = measureText(font, text, size, { letterSpacing, kerning });
  let startX = x;
  if (anchor === 'middle') startX = x - totalW / 2;
  else if (anchor === 'end') startX = x - totalW;

  const p = font.getPath(text, startX, y, size, {
    kerning,
    letterSpacing: letterSpacing || 0,
  });
  const d = p.toPathData(1);
  if (!d) return '';
  const opAttr = opacity !== null ? ` opacity="${opacity}"` : '';
  return `<path d="${d}" fill="${fill}"${opAttr}/>`;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
export const CONFIG = {
  links: [
    { slug: 'linkedin', title: 'LinkedIn', sub: 'in/akash-s-778194275', icon: 'si:linkedin', brandColor: '#0A66C2', delay: 0.0 },
    { slug: 'resume', title: 'Resume', sub: 'View my CV', icon: 'lu:file-text', brandColor: '#10b981', delay: 0.6 },
    { slug: 'email', title: 'Email', sub: 'akash2612005@gmail.com', icon: 'si:gmail', brandColor: '#EA4335', delay: 1.2 },
    { slug: 'credly', title: 'Credly', sub: 'credly.com/users/akash-s', icon: 'si:credly', brandColor: '#FF6B00', delay: 1.8 },
  ],
  metrics: [
    { slug: 'projects', value: '30+', label: 'AIML Projects', sub: 'AI, RAG & Agentic systems', icon: 'lu:cpu', steps: ['0', '10', '20', '30+'] },
    { slug: 'papers', value: '4', label: 'Research Papers', sub: 'Springer & IEEE tracks', icon: 'lu:file-text', steps: ['0', '2', '4'] },
    { slug: 'cases', value: '20+', label: 'Case Studies', sub: 'Applied ML deep-dives', icon: 'lu:book-open', steps: ['0', '7', '14', '20+'] },
    { slug: 'reviews', value: '2', label: 'Literature Reviews', sub: 'Surveys & benchmarks', icon: 'lu:search', steps: ['0', '1', '2'] },
    { slug: 'internships', value: '4', label: 'Industry Internships', sub: 'Caterpillar · NETIX · Plasmid', icon: 'lu:briefcase', steps: ['0', '2', '4'] },
    { slug: 'certs', value: '20+', label: 'Certifications', sub: 'AI, Cloud & MLOps', icon: 'lu:award', steps: ['0', '7', '14', '20+'] },
    { slug: 'achievements', value: '3', label: 'Achievements', sub: 'Hackathons & honors', icon: 'lu:trophy', steps: ['0', '1', '3'] },
  ],
  focus: [
    'Machine Learning',
    'Deep Learning',
    'Generative AI',
    'Agentic AI',
    'RAG',
    'Multi-Agent Systems',
    'Computer Vision',
    'Data Science',
  ],
  openTo: ['Job Opportunities', 'Research', 'Collaborations'],
  headings: [
    { slug: 'about', eyebrow: '01 / ABOUT', title: 'About' },
    { slug: 'glance', eyebrow: '02 / AT A GLANCE', title: 'At a glance' },
    { slug: 'expertise', eyebrow: '03 / CORE EXPERTISE', title: 'Core expertise' },
    { slug: 'arsenal', eyebrow: '04 / TECH ARSENAL', title: 'Tech arsenal' },
    { slug: 'projects', eyebrow: '05 / FLAGSHIP PROJECTS', title: 'Flagship projects' },
    { slug: 'research', eyebrow: '06 / RESEARCH & PUBLICATIONS', title: 'Research & publications' },
    { slug: 'experience', eyebrow: '07 / EXPERIENCE', title: 'Experience timeline' },
    { slug: 'achievements', eyebrow: '08 / ACHIEVEMENTS', title: 'Achievements' },
    { slug: 'education', eyebrow: '09 / EDUCATION', title: 'Education' },
    { slug: 'telemetry', eyebrow: '10 / TELEMETRY', title: 'GitHub telemetry' },
    { slug: 'philosophy', eyebrow: '11 / PHILOSOPHY', title: 'Philosophy' },
    { slug: 'connect', eyebrow: '12 / CONNECT', title: 'Connect & contact' },
  ],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wrapSvg({ width, height, title, desc, defs = '', extraCss = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>${esc(title)}</title>
  <desc>${esc(desc)}</desc>
  <style>
    @keyframes cycle15 {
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
    .accent-cycle { animation: cycle15 24s linear infinite; }${extraCss ? `\n${extraCss}` : ''}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
${defs}
  </defs>
  <g class="accent-cycle">
${body}
  </g>
</svg>\n`;
}

function cardDefs(id, th, { cornerGlow = false, sweep = false, breathingGlow = false } = {}) {
  const isDark = th === DS.dark;
  const surfMid = isDark ? '#142033' : '#f0f5fc';
  let d = `    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="50%" stop-color="${surfMid}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.34"/>
      <stop offset="50%" stop-color="${th.borderTop}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0.16"/>
    </linearGradient>`;
  if (cornerGlow) {
    d += `\n    <radialGradient id="${id}-glow" cx="0.88" cy="0.18" r="0.55">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>`;
  }
  if (sweep) {
    d += `\n    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.sweepColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.sweepColor}" stop-opacity="${th.sweepOpacity}"/>
      <stop offset="100%" stop-color="${th.sweepColor}" stop-opacity="0"/>
    </linearGradient>`;
  }
  if (breathingGlow) {
    d += `\n    ${glowFilterDef(`${id}-bglow`)}`;
  }
  d += `\n    ${heartbeatFilterDef(`${id}-hbf`)}`;
  return d;
}

function cardSurface({ id, x, y, w, h, rx = DS.radius.card, th, cornerGlow = false, breathing = false, beginSec = 0 }) {
  let out = `  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`;
  if (cornerGlow) {
    out += `\n  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${id}-glow)"/>`;
  }
  if (breathing) {
    out += `\n  ${breathingGlowBorder(x, y, w, h, rx, th.accent, `${id}-bglow`, beginSec)}`;
  }
  // Inner top highlight (1px line inside top edge)
  out += `\n  <line x1="${x + rx}" y1="${y + 1}" x2="${x + w - rx}" y2="${y + 1}" stroke="${th.topHighlight}" stroke-width="1"/>`;
  return out;
}

function renderGlyph(spec, size, x, y, color, prefix) {
  if (spec.startsWith('si:')) {
    const data = getIconData(simpleIconsJson, spec.slice(3));
    const r = iconToSVG(data, { height: size });
    const body = replaceIDs(r.body, prefix).replace(/currentColor/g, color);
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${r.attributes.viewBox || '0 0 24 24'}" fill="${color}">${body}</svg>`;
  }
  const data = getIconData(lucideJson, spec.slice(3));
  const r = iconToSVG(data, { height: size });
  const body = replaceIDs(r.body, prefix)
    .replace(/stroke="currentColor"/g, `stroke="${color}"`)
    .replace(/stroke-width="2"/g, 'stroke-width="1.65"');
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function glowingBorderWave(W, H, rx, th, id) {
  if (!id) return '';
  return heartbeatStrokeMarkup(`x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${rx}"`, th.accent, `${id}-hbf`, { isRect: true });
}

// ---------------------------------------------------------------------------
// Component A: Portfolio Card (900x126, top banner only)
// ---------------------------------------------------------------------------
function buildPortfolioCard(themeName) {
  const th = DS[themeName];
  const id = `pf-${themeName}`;
  const W = 900;
  const H = 126;
  const defs = cardDefs(id, th, { cornerGlow: true });
  const surf = cardSurface({ id, x: 0.5, y: 0.5, w: W - 1, h: H - 1, th, cornerGlow: true });

  // Live AI/graph neural message-passing constellation on right-of-center
  const nodes = [
    [520, 28], [568, 50], [542, 88], [608, 32], [634, 70], [590, 96], [672, 44],
  ];
  const edges = [
    [0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 5], [4, 5], [3, 6], [4, 6],
  ];
  // Directed message-passing hops (source -> target, staggered begin times)
  const hops = [
    { a: 0, b: 1, begin: 0.0, dur: 3.2 },
    { a: 1, b: 4, begin: 0.8, dur: 3.2 },
    { a: 4, b: 6, begin: 1.6, dur: 3.2 },
    { a: 0, b: 3, begin: 0.4, dur: 3.2 },
    { a: 3, b: 6, begin: 1.3, dur: 3.2 },
    { a: 1, b: 2, begin: 1.1, dur: 3.2 },
    { a: 2, b: 5, begin: 1.9, dur: 3.2 },
    { a: 5, b: 4, begin: 2.5, dur: 3.2 },
  ];
  const msgPackets = hops.map(({ a, b, begin, dur }) => {
    const [x1, y1] = nodes[a];
    const [x2, y2] = nodes[b];
    const p = `M${x1} ${y1} L${x2} ${y2}`;
    return `<g opacity="0">
      <animateMotion path="${p}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.15;0.82;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <circle r="4.5" fill="${th.accent}" fill-opacity="0.24"/>
      <circle r="2" fill="${th.accent}"/>
    </g>`;
  }).join('\n    ');
  const nodeRipples = [
    { idx: 1, begin: 0.75 },
    { idx: 3, begin: 1.15 },
    { idx: 4, begin: 1.55 },
    { idx: 6, begin: 2.35 },
  ].map(({ idx, begin }) => {
    const [nx, ny] = nodes[idx];
    return `<circle cx="${nx}" cy="${ny}" r="2.8" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0">
      <animate attributeName="r" values="2.8;9;2.8" keyTimes="0;0.45;1" dur="3.2s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.75;0;0" keyTimes="0;0.45;1" dur="3.2s" begin="${begin}s" repeatCount="indefinite"/>
    </circle>`;
  }).join('\n    ');
  const constellation = `  <g>
    ${edges.map(([a, b]) => `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="${th.accent}" stroke-opacity="0.18" stroke-width="1"/>`).join('\n    ')}
    ${nodes.map(([nx, ny]) => `<circle cx="${nx}" cy="${ny}" r="2.6" fill="${th.accent}" fill-opacity="0.32"/>`).join('\n    ')}
    ${nodeRipples}
    ${msgPackets}
  </g>`;

  // Left block: PORTFOLIO eyebrow + LIVE pill
  const eyebrow = textToPath(FONTS.mono500, 'PORTFOLIO', 13.5, 32, 34, {
    letterSpacing: 0.14,
    fill: th.textSecondary,
  });
  const liveText = textToPath(FONTS.mono500, 'LIVE', 11.5, 168, 33.5, {
    letterSpacing: 0.12,
    fill: th.green,
  });
  const livePill = `  <rect x="148" y="19" width="64" height="22" rx="11" fill="${th.green}" fill-opacity="0.10" stroke="${th.green}" stroke-opacity="0.30" stroke-width="1"/>
  <circle cx="159" cy="30" r="3" fill="${th.green}"/>
  <circle cx="159" cy="30" r="3" fill="none" stroke="${th.green}" stroke-width="1.2">
    <animate attributeName="r" values="3;7;3" dur="3s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.7;0;0.7" dur="3s" repeatCount="indefinite"/>
  </circle>
  ${liveText}`;

  const headline = textToPath(FONTS.inter600, 'Explore my AI/ML projects & experience', 25, 32, 70, {
    fill: th.textPrimary,
  });
  const urlLine = textToPath(FONTS.mono500, 'akash-aiml-engineer.vercel.app', 14.5, 32, 101, {
    letterSpacing: 0.03,
    fill: th.textSecondary,
  });

  // Right block: pill CTA button
  const btnX = 708;
  const btnY = 44;
  const btnW = 160;
  const btnH = 38;
  const btnText = textToPath(FONTS.inter500, 'Visit website', 13.5, btnX + 22, btnY + 23.5, {
    fill: th.accent,
  });
  const btnArrow = `<g>
    <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
    <path d="M${btnX + 124} ${btnY + 19}h14m-5-5 5 5-5 5" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
  const cta = `  <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="19" fill="none" stroke="${th.accent}" stroke-opacity="0.75" stroke-width="1"/>
  ${btnText}
  ${btnArrow}`;

  const borderWave = glowingBorderWave(W, H, 16, th, id);

  return wrapSvg({
    width: W,
    height: H,
    title: 'Portfolio — Akash S',
    desc: 'Explore my AI/ML projects and experience at akash-aiml-engineer.vercel.app.',
    defs,
    body: `${surf}\n${borderWave}\n${constellation}\n  ${eyebrow}\n${livePill}\n  ${headline}\n  ${urlLine}\n${cta}`,
  });
}

// ---------------------------------------------------------------------------
// Component B: Link Blocks (220x74 compact 4-per-row cards)
// ---------------------------------------------------------------------------
function buildLinkBlock(item, themeName) {
  const th = DS[themeName];
  const id = `lk-${item.slug}-${themeName}`;
  const W = 220;
  const H = 74;
  const defs = cardDefs(id, th, { cornerGlow: false, sweep: false });
  const surf = cardSurface({ id, x: 3.5, y: 3.5, w: W - 7, h: H - 7, rx: 12, th });
  const borderWave = heartbeatStrokeMarkup(`x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="12"`, th.accent, `${id}-hbf`, { isRect: true });

  const bc = item.brandColor || th.accent;
  const well = `  <rect x="16" y="19" width="36" height="36" rx="9" fill="${bc}" fill-opacity="0.14" stroke="${bc}" stroke-opacity="0.35" stroke-width="1"/>
  ${renderGlyph(item.icon, 17, 25.5, 28.5, bc, id + '-ic')}`;

  // Diagonal arrow ↗ in top-right corner, nudges 2px every 5s (staggered)
  const ax = W - 22;
  const ay = 13;
  const arrow = `  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0;0 0" keyTimes="0;0.14;0.28;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="5s" begin="${item.delay}s" repeatCount="indefinite"/>
    <path d="M${ax} ${ay + 6}L${ax + 6} ${ay}m-4.5 0H${ax + 6}v4.5" fill="none" stroke="${th.textTertiary}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

  const title = textToPath(FONTS.inter600, item.title, 15.5, 62, 32, { fill: th.textPrimary });
  let subSize = 12;
  const subW = measureText(FONTS.inter500, item.sub, subSize);
  if (subW > 148) subSize = +(12 * (148 / subW)).toFixed(2);
  const sub = textToPath(FONTS.inter500, item.sub, subSize, 62, 52, { fill: th.textSecondary });

  return wrapSvg({
    width: W,
    height: H,
    title: item.title,
    desc: `${item.title}: ${item.sub}`,
    defs,
    body: `${surf}\n${borderWave}\n${well}\n${arrow}\n  ${title}\n  ${sub}`,
  });
}

// ---------------------------------------------------------------------------
// Component C: About Headline (900x46) & Focus/Open-To (900x112)
// ---------------------------------------------------------------------------
function buildAboutCard(themeName) {
  const th = DS[themeName];
  const id = `ac-${themeName}`;
  const W = 900;
  const H = 260;
  const hiW = Math.ceil(measureText(FONTS.inter600, 'Hi there!', 26));
  const portraitMatrix = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets', 'portrait_matrix.json'), 'utf8'));
  const px = 738;
  const py = 64;
  const pw = 136;
  const ph = 122;
  const defs = cardDefs(id, th, { cornerGlow: true, sweep: true }) + `
    <clipPath id="${id}-mclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>
    <clipPath id="${id}-pic-clip"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14"/></clipPath>
    ${glowFilterDef(`${id}-pbglow`)}
    <linearGradient id="${id}-pscan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-hi-clip"><rect x="28" y="14" width="${hiW + 4}" height="38">
      <animate attributeName="width" values="0;${hiW + 4};${hiW + 4};0" keyTimes="0;0.04;0.97;1" dur="12s" repeatCount="indefinite"/>
    </rect></clipPath>
    <clipPath id="${id}-l1-clip"><rect x="28" y="64" width="690" height="30">
      <animate attributeName="width" values="0;0;690;690;0" keyTimes="0;0.03;0.07;0.97;1" dur="12s" repeatCount="indefinite"/>
    </rect></clipPath>
    <clipPath id="${id}-l2-clip"><rect x="28" y="91" width="690" height="30">
      <animate attributeName="width" values="0;0;690;690;0" keyTimes="0;0.065;0.105;0.97;1" dur="12s" repeatCount="indefinite"/>
    </rect></clipPath>
    <clipPath id="${id}-l3-clip"><rect x="28" y="118" width="690" height="30">
      <animate attributeName="width" values="0;0;690;690;0" keyTimes="0;0.10;0.14;0.97;1" dur="12s" repeatCount="indefinite"/>
    </rect></clipPath>
    <clipPath id="${id}-l4-clip"><rect x="28" y="145" width="690" height="30">
      <animate attributeName="width" values="0;0;690;690;0" keyTimes="0;0.135;0.17;0.97;1" dur="12s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-shimmer" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textSecondary}"/>
      <stop offset="40%" stop-color="${th.textSecondary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textSecondary}"/>
      <stop offset="100%" stop-color="${th.textSecondary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-shimmer-bold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="40%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>`;

  const surf = cardSurface({ id, x: 0.5, y: 0.5, w: W - 1, h: H - 1, th, r: 16, cornerGlow: true, sweep: true });

  const hiText = textToPath(FONTS.inter600, 'Hi there!', 26, 28, 43, { fill: th.textPrimary });
  const hiGroup = `  <g clip-path="url(#${id}-hi-clip)">\n    ${hiText}\n  </g>`;

  // Typing cursor tracking "Hi there!"
  const cursorXEnd = 28 + hiW + 5;
  const cursor = `  <rect x="${cursorXEnd}" y="20" width="2.2" height="25" rx="1" fill="${th.accent}">
    <animate attributeName="x" values="28;${cursorXEnd};${cursorXEnd};28" keyTimes="0;0.04;0.97;1" dur="12s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="12s" repeatCount="indefinite"/>
  </rect>`;

  const pillColor = themeName === 'dark' ? '#a78bfa' : '#7c3aed';
  const pillTextCol = themeName === 'dark' ? '#ddd6fe' : '#5b21b6';
  const tagPill = `  <rect x="760" y="21" width="112" height="24" rx="12" fill="${pillColor}" fill-opacity="0.16" stroke="${pillColor}" stroke-opacity="0.65" stroke-width="1"/>
  <circle cx="774" cy="33" r="3" fill="${pillColor}"><animate attributeName="opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite"/></circle>
  ${textToPath(FONTS.mono500, 'ABOUT ME', 10.5, 823, 36.5, { anchor: 'middle', letterSpacing: 0.14, fill: pillTextCol })}`;

  const sep = `  <line x1="28" y1="58" x2="872" y2="58" stroke="${th.hairline}" stroke-width="1"/>`;

  // Helper to render a line of mixed normal + bold spans with shimmer fill + typing clip
  function renderMixedLine(spans, x, y, clipId) {
    const inner = spans
      .map(({ text, bold }) =>
        bold
          ? `<tspan font-weight="700" fill="url(#${id}-shimmer-bold)">${esc(text)}</tspan>`
          : esc(text)
      )
      .join('');
    return `  <g clip-path="url(#${clipId})">\n    <text x="${x}" y="${y}" font-family="'Times New Roman',Times,Georgia,serif" font-size="15.5" font-weight="400" fill="url(#${id}-shimmer)">${inner}</text>\n  </g>`;
  }

  const line1 = renderMixedLine([
    { text: "I'm an ", bold: false },
    { text: 'AI/ML Engineer', bold: true },
    { text: ' building intelligent systems with machine learning,', bold: false },
  ], 28, 86, `${id}-l1-clip`);

  const line2 = renderMixedLine([
    { text: 'deep learning, generative AI and agentic AI. I work on ', bold: false },
    { text: 'RAG, multi-agent systems,', bold: true },
  ], 28, 113, `${id}-l2-clip`);

  const line3 = renderMixedLine([
    { text: 'computer vision', bold: true },
    { text: ' and ', bold: false },
    { text: 'predictive analytics', bold: true },
    { text: ', exploring ', bold: false },
    { text: 'LLMs & autonomous agents', bold: true },
    { text: '.', bold: false },
  ], 28, 140, `${id}-l3-clip`);

  const line4 = renderMixedLine([
    { text: 'Open to job opportunities, research and collaborations that create meaningful real-world impact.', bold: false },
  ], 28, 167, `${id}-l4-clip`);

  // Right-side micro-pixel LED dot-matrix portrait (all pixels saturated so cycle15 hue-rotates in sync)
  const padInX = 4;
  const padInY = 3;
  const stepX = (pw - 2 * padInX) / portraitMatrix.cols;
  const stepY = (ph - 2 * padInY) / portraitMatrix.rows;
  const cw = +(stepX * 0.76).toFixed(2);
  const ch = +(stepY * 0.76).toFixed(2);
  const isDark = themeName === 'dark';
  const hiColor = isDark ? '#93d5ff' : '#0550ae';
  const ledCells = portraitMatrix.cells.map(([c, r, op, hi], idx) => {
    const x = +(px + padInX + c * stepX).toFixed(1);
    const y = +(py + padInY + r * stepY).toFixed(1);
    const fillCol = hi ? hiColor : th.accent;
    const baseOp = op;
    const anim = idx % 19 === 0
      ? `<animate attributeName="opacity" values="${baseOp};${Math.min(1, +(baseOp + 0.25).toFixed(2))};${baseOp}" dur="${(2.6 + (idx % 4) * 0.7).toFixed(1)}s" begin="${((idx * 0.13) % 2.4).toFixed(2)}s" repeatCount="indefinite"/>`
      : '';
    return `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="0.4" fill="${fillCol}" opacity="${baseOp}">${anim}</rect>`;
  }).join('');

  const portraitBox = `  <g>${ledCells}</g>`;

  const panelMat = matrixLayer(W, H, th.accent, { cols: 26, maxOpacity: themeName === 'dark' ? 0.14 : 0.08, clipId: `${id}-mclip` });

  // Bottom row inside Hi there! / About panel: NOW (left) | OPEN TO (right)
  const openSep = `  <line x1="28" y1="192" x2="872" y2="192" stroke="${th.hairline}" stroke-width="1"/>`;
  const nowDot = `  <circle cx="34" cy="223" r="3.5" fill="${th.green}"/>
  <circle cx="34" cy="223" r="3.5" fill="none" stroke="${th.green}" stroke-width="1.2">
    <animate attributeName="r" values="3.5;7.5;3.5" dur="3s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.7;0;0.7" dur="3s" repeatCount="indefinite"/>
  </circle>`;
  const nowEyebrow = textToPath(FONTS.mono500, 'NOW', 10, 46, 226.5, { letterSpacing: 0.14, fill: th.green });
  const nowText = textToPath(FONTS.inter500, 'Student & Graduate Intern · Caterpillar Inc.', 12, 82, 227, { fill: th.textPrimary });
  const rowDiv = `  <line x1="366" y1="208" x2="366" y2="238" stroke="${th.hairline}" stroke-width="1"/>`;

  const openLabel = textToPath(FONTS.mono500, 'OPEN TO', 10, 382, 226.5, {
    letterSpacing: 0.14,
    fill: th.textPrimary,
  });
  let curX = 452;
  const openPills = CONFIG.openTo
    .map((item, idx) => {
      const tw = measureText(FONTS.inter500, item, 12);
      const pw = Math.round(24 + tw + 14);
      const px = curX;
      const py = 209;
      curX += pw + 8;
      const dot = `<circle cx="${px + 12}" cy="${py + 14}" r="2.8" fill="${th.green}" opacity="0.90"><animate attributeName="opacity" values="0.60;1;0.60" dur="3.6s" begin="${(idx * 0.6).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
      const txt = textToPath(FONTS.inter500, item, 12, px + 21, py + 18, { fill: th.textPrimary });
      return `  <rect x="${px}" y="${py}" width="${pw}" height="28" rx="14" fill="${th.pillBg}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1"><animate attributeName="stroke-opacity" values="0.40;0.85;0.40" dur="3.6s" begin="${(idx * 0.6).toFixed(1)}s" repeatCount="indefinite"/></rect>\n  ${dot}${txt}`;
    })
    .join('\n');

  const borderWave = glowingBorderWave(W, H, 16, th, id);

  return wrapSvg({
    width: W,
    height: H,
    title: 'Hi there! — About Me',
    desc: "I'm an AI/ML Engineer building intelligent systems with machine learning, deep learning, generative AI and agentic AI. NOW: Student & Graduate Intern at Caterpillar Inc. Open to Job Opportunities, Research, Collaborations.",
    defs,
    body: `${surf}\n${panelMat}\n${hiGroup}\n${cursor}\n${tagPill}\n${sep}\n${line1}\n${line2}\n${line3}\n${line4}\n${portraitBox}\n${openSep}\n${nowDot}\n  ${nowEyebrow}\n  ${nowText}\n${rowDiv}\n  ${openLabel}\n${openPills}\n${borderWave}`,
  });
}

function buildAboutHeadline(themeName) {
  const th = DS[themeName];
  const path = textToPath(FONTS.inter600, 'Building intelligent systems that hold up in the real world.', 26, 0, 30, {
    fill: th.textPrimary,
  });
  return wrapSvg({
    width: 900,
    height: 44,
    title: 'Building intelligent systems that hold up in the real world.',
    desc: 'Editorial headline for About section',
    body: `  ${path}`,
  });
}

function buildFocusRowSvg(label, items, withGreenDot, themeName) {
  const th = DS[themeName];
  const isDark = themeName === 'dark';
  const isPanel = label === 'MY CORE DOMAIN' || label === 'EXPERT IN';
  const id = `fr-${label.toLowerCase().replace(/\s+/g, '-')}-${themeName}`;
  const W = 900;

  if (isPanel) {
    const titleSize = 24;
    const titleW = Math.ceil(measureText(FONTS.inter600, label, titleSize));
    const titleStartX = Math.round(450 - titleW / 2);
    const titleEndX = titleStartX + titleW + 4;

    const pillFontSize = 11.5;
    const pillGap = 6;
    const rowItems = items.map((item) => {
      const tw = measureText(FONTS.inter500, item, pillFontSize);
      const pw = Math.round((withGreenDot ? 22 : 11) + tw + 11);
      return { item, pw };
    });
    const rows = [rowItems];

    const pillColors = isDark
      ? ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#818cf8', '#2dd4bf', '#fb923c']
      : ['#0284c7', '#7c3aed', '#059669', '#d97706', '#e11d48', '#4f46e5', '#0d9488', '#ea580c'];

    const pillsStartY = 64;
    const rowStepY = 38;
    let globalIdx = 0;
    const pills = rows
      .map((row, rIdx) => {
        const totalRowW = row.reduce((s, p) => s + p.pw, 0) + (row.length - 1) * pillGap;
        let cx = Math.round((W - totalRowW) / 2);
        const py = pillsStartY + rIdx * rowStepY;
        return row
          .map((p) => {
            const idx = globalIdx++;
            const pCol = pillColors[idx % pillColors.length];
            const begin = (idx * 0.45).toFixed(2);
            const px = cx;
            cx += p.pw + pillGap;
            const dot = withGreenDot
              ? `<circle cx="${px + 12}" cy="${py + 14}" r="3" fill="${th.green}" opacity="0.55"><animate attributeName="opacity" values="0.45;1;0.45" dur="3.6s" begin="${begin}s" repeatCount="indefinite"/></circle>`
              : '';
            const tx = withGreenDot ? px + 21 : px + 11;
            const txt = textToPath(FONTS.inter500, p.item, pillFontSize, tx, py + 18.5, { fill: isDark ? '#f1f5f9' : '#1f2328' });
            return `  <g class="domain-pill">
    <rect x="${px - 1}" y="${py - 1}" width="${p.pw + 2}" height="30" rx="15" fill="none" stroke="${pCol}" stroke-width="1.5" stroke-opacity="0">
      <animate attributeName="stroke-opacity" values="0;0.55;0;0" keyTimes="0;0.15;0.35;1" dur="4.8s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
    <rect x="${px}" y="${py}" width="${p.pw}" height="28" rx="14" fill="${pCol}" fill-opacity="${isDark ? '0.12' : '0.09'}" stroke="${pCol}" stroke-opacity="0.55" stroke-width="1.1">
      <animate attributeName="fill-opacity" values="${isDark ? '0.10;0.24;0.10;0.10' : '0.08;0.18;0.08;0.08'}" keyTimes="0;0.15;0.35;1" dur="4.8s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="stroke-opacity" values="0.48;0.95;0.48;0.48" keyTimes="0;0.15;0.35;1" dur="4.8s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
    ${dot}${txt}
  </g>`;
          })
          .join('\n');
      })
      .join('\n');

    const totalH = pillsStartY + rows.length * rowStepY + 12;
    const defs = cardDefs(id, th, { cornerGlow: true, sweep: true }) + `
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${totalH - 2}" rx="16"/></clipPath>
    <clipPath id="${id}-clip"><rect x="${titleStartX - 2}" y="12" width="${titleW + 6}" height="34">
      <animate attributeName="width" values="0;${titleW + 6};${titleW + 6};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${titleStartX - 220} 0;${titleEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>`;
    const surf = cardSurface({ id, x: 0.5, y: 0.5, w: W - 1, h: totalH - 1, th, r: 16, cornerGlow: true, sweep: true });
    const matrixCells = [];
    const cellSize = 6;
    const stepX = 12;
    const stepY = 12;
    const cols = Math.floor((W - 24) / stepX);
    const rowsM = Math.floor((totalH - 12) / stepY);
    for (let r = 0; r < rowsM; r++) {
      for (let c = 0; c < cols; c++) {
        const h = (c * 17 + r * 31 + c * r * 7) % 11;
        if (h < 4) continue;
        const mx = 14 + c * stepX;
        const my = 7 + r * stepY;
        const dur = (3.8 + (h % 4) * 0.9).toFixed(1);
        const begin = (((c * 0.13 + r * 0.37) % 4.5)).toFixed(2);
        const hiOp = isDark ? (0.14 + (h % 3) * 0.05).toFixed(2) : (0.10 + (h % 3) * 0.04).toFixed(2);
        matrixCells.push(
          `    <rect x="${mx}" y="${my}" width="${cellSize}" height="${cellSize}" rx="1.5" fill="${th.accent}" opacity="0.03"><animate attributeName="opacity" values="0.03;${hiOp};0.03" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`
        );
      }
    }
    const bgWaves = `  <g clip-path="url(#${id}-outer-clip)">\n${matrixCells.join('\n')}\n  </g>`;
    const headTitle = textToPath(FONTS.inter600, label, titleSize, 450, 36, {
      anchor: 'middle',
      fill: `url(#${id}-shim)`,
    });
    const headGroup = `  <g clip-path="url(#${id}-clip)">\n    ${headTitle}\n  </g>`;
    const cursor = `  <rect x="${titleEndX}" y="17" width="2.2" height="21" rx="1" fill="${th.accent}">
    <animate attributeName="x" values="${titleStartX};${titleEndX};${titleEndX};${titleStartX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
  </rect>`;
    const headSep = `  <line x1="28" y1="50" x2="872" y2="50" stroke="${th.hairline}" stroke-width="1"/>`;
    const borderWave = glowingBorderWave(W, totalH, 16, th, id);

    return wrapSvg({
      width: W,
      height: totalH,
      title: `${label}: ${items.join(', ')}`,
      desc: `${label}: ${items.join(', ')}`,
      defs,
      extraCss: `    .domain-pill:hover rect { stroke-opacity: 1; fill-opacity: 0.28; }`,
      body: `${surf}\n${bgWaves}\n${headGroup}\n${cursor}\n${headSep}\n${pills}\n${borderWave}`,
    });
  }

  const startX = 96;
  const maxX = 900;
  let curX = startX;
  let curY = 2;
  const pills = items
    .map((item, idx) => {
      const tw = measureText(FONTS.inter500, item, 12.5);
      const pw = Math.round((withGreenDot ? 28 : 16) + tw + 16);
      if (curX + pw > maxX) {
        curX = startX;
        curY += 38;
      }
      const px = curX;
      const py = curY;
      curX += pw + 8;
      const dot = withGreenDot
        ? `<circle cx="${px + 14}" cy="${py + 15}" r="3" fill="${th.green}" opacity="0.55"><animate attributeName="opacity" values="0.45;1;0.45" dur="3.6s" begin="${(idx * 0.6).toFixed(1)}s" repeatCount="indefinite"/></circle>`
        : '';
      const tx = withGreenDot ? px + 24 : px + 14;
      const txt = textToPath(FONTS.inter500, item, 12.5, tx, py + 19.5, { fill: th.textSecondary });
      return `  <rect x="${px}" y="${py}" width="${pw}" height="30" rx="15" fill="none" stroke="${th.pillBorder}" stroke-width="1"/>
  ${dot}${txt}`;
    })
    .join('\n');
  const totalH = curY + 36;
  const eyebrow = textToPath(FONTS.mono500, label, 10.5, 0, 22, {
    letterSpacing: 0.16,
    fill: th.textTertiary,
  });

  return wrapSvg({
    width: W,
    height: totalH,
    title: label,
    desc: `${label}: ${items.join(', ')}`,
    body: `  ${eyebrow}\n${pills}`,
  });
}

// ---------------------------------------------------------------------------
// Component D: NOW Strip (900x56)
// ---------------------------------------------------------------------------
function buildNowStrip(themeName) {
  const th = DS[themeName];
  const id = `now-${themeName}`;
  const defs = cardDefs(id, th);
  const surf = cardSurface({ id, x: 0.5, y: 0.5, w: 899, h: 55, rx: 14, th });

  const dot = `  <circle cx="26" cy="28" r="3.5" fill="${th.green}"/>
  <circle cx="26" cy="28" r="3.5" fill="none" stroke="${th.green}" stroke-width="1.2">
    <animate attributeName="r" values="3.5;8;3.5" dur="3.2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.7;0;0.7" dur="3.2s" repeatCount="indefinite"/>
  </circle>`;
  const eyebrow = textToPath(FONTS.mono500, 'NOW', 10.5, 42, 32, {
    letterSpacing: 0.16,
    fill: th.textTertiary,
  });
  const sep = `  <line x1="88" y1="16" x2="88" y2="40" stroke="${th.hairline}" stroke-width="1"/>`;
  const text = textToPath(FONTS.inter500, 'Student & Graduate Intern at Caterpillar Inc., Bengaluru', 14, 106, 33, {
    fill: th.textPrimary,
  });

  return wrapSvg({
    width: 900,
    height: 56,
    title: 'Current Status',
    desc: 'NOW: Student & Graduate Intern at Caterpillar Inc., Bengaluru',
    defs,
    body: `${surf}\n${dot}\n  ${eyebrow}\n${sep}\n  ${text}`,
  });
}

// ---------------------------------------------------------------------------
// Component E: At a Glance Metrics Bar (900x140)
// ---------------------------------------------------------------------------
function buildGlance(themeName) {
  const th = DS[themeName];
  const id = `gl-${themeName}`;
  const W = 900;
  const H = 330;
  const ovW = Math.ceil(measureText(FONTS.inter600, 'Overview', 24));
  const ovStartX = Math.round(450 - ovW / 2);
  const ovEndX = ovStartX + ovW + 4;

  const defs = cardDefs(id, th, { cornerGlow: true }) + `
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>
    <clipPath id="${id}-ov-clip"><rect x="${ovStartX - 2}" y="12" width="${ovW + 6}" height="36">
      <animate attributeName="width" values="0;${ovW + 6};${ovW + 6};0" keyTimes="0;0.08;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-ov-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${ovStartX - 220} 0;${ovEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>`;

  const surf = cardSurface({ id, x: 0.5, y: 0.5, w: W - 1, h: H - 1, th, r: 18, cornerGlow: true });

  // Centered "Overview" title with typing + shimmer effects
  const headTitle = textToPath(FONTS.inter600, 'Overview', 24, 450, 39, {
    anchor: 'middle',
    fill: `url(#${id}-ov-shim)`,
  });
  const headGroup = `  <g clip-path="url(#${id}-ov-clip)">\n    ${headTitle}\n  </g>`;
  const cursor = `  <rect x="${ovEndX}" y="18" width="2.2" height="23" rx="1" fill="${th.accent}">
    <animate attributeName="x" values="${ovStartX};${ovEndX};${ovEndX};${ovStartX}" keyTimes="0;0.08;0.96;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
  </rect>`;
  const headSep = `  <line x1="28" y1="54" x2="872" y2="54" stroke="${th.hairline}" stroke-width="1"/>`;

  // Ambient wave inside the common background panel
  const bgWaves = `  <g clip-path="url(#${id}-outer-clip)">
    <path d="M-120 268 Q 120 233 360 268 T 840 268 T 1320 268" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.12">
      <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
    </path>
    <path d="M-120 286 Q 140 253 400 286 T 920 286 T 1440 286" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.08">
      <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
    </path>
  </g>`;

  const borderWave = glowingBorderWave(W, H, 18, th, id);

  const durSec = 10;
  const cssParts = [];
  const cardW = 202;
  const cardH = 110;
  const gap = 14;

  const subCards = CONFIG.metrics
    .map((m, idx) => {
      const isRow1 = idx < 4;
      const col = isRow1 ? idx : idx - 4;
      const rowCount = isRow1 ? 4 : 3;
      const rowW = rowCount * cardW + (rowCount - 1) * gap;
      const x = Math.round((W - rowW) / 2 + col * (cardW + gap));
      const y = isRow1 ? 70 : 196;
      const cid = `${id}-c${idx}`;

      const cardBox = `  <rect x="${x + 0.5}" y="${y + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="${th.surfTop}" fill-opacity="0.78" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="${x + 14}" y1="${y + 1.5}" x2="${x + cardW - 14}" y2="${y + 1.5}" stroke="${th.topHighlight}" stroke-width="1"/>`;

      const well = `  <rect x="${x + cardW - 44}" y="${y + 14}" width="30" height="30" rx="8" fill="${th.wellBg}" stroke="${th.wellBorder}" stroke-width="1"/>`;
      const icon = renderGlyph(m.icon, 16, x + cardW - 37, y + 21, th.accent, cid);

      const startSec = idx * 0.16;
      const stepSec = 0.24;
      const steps = m.steps || [m.value];
      const stepGroups = steps
        .map((val, sIdx) => {
          const isLast = sIdx === steps.length - 1;
          const animName = `${cid}-s${sIdx}`;
          const startPct = (((startSec + sIdx * stepSec) / durSec) * 100).toFixed(2);
          const endPct = (((startSec + (sIdx + 1) * stepSec) / durSec) * 100).toFixed(2);
          if (isLast) {
            cssParts.push(
              `    @keyframes ${animName} { 0% { opacity: 0; } ${startPct}% { opacity: 1; } 98% { opacity: 1; } 100% { opacity: 0; } }`,
              `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
            );
          } else if (sIdx === 0) {
            cssParts.push(
              `    @keyframes ${animName} { 0% { opacity: 1; } ${endPct}% { opacity: 0; } 100% { opacity: 0; } }`,
              `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
            );
          } else {
            cssParts.push(
              `    @keyframes ${animName} { 0% { opacity: 0; } ${startPct}% { opacity: 1; } ${endPct}% { opacity: 0; } 100% { opacity: 0; } }`,
              `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
            );
          }
          const numPath = textToPath(FONTS.inter600, val, 28, x + 16, y + 40, { fill: th.textPrimary });
          return `  <g class="${animName}" opacity="${isLast ? '1' : '0'}">${numPath}</g>`;
        })
        .join('\n');

      const title = textToPath(FONTS.inter600, m.label, 13.5, x + 16, y + 66, { fill: th.textPrimary });
      const sub = textToPath(FONTS.inter400, m.sub, 10.5, x + 16, y + 83, { fill: th.textSecondary });
      const bar = `  <rect x="${x + 16}" y="${y + 94}" width="24" height="2" rx="1" fill="${th.accent}" opacity="0.55">
    <animate attributeName="opacity" values="0.35;0.95;0.35" dur="3.6s" begin="${(idx * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
  </rect>`;
      const ax = x + cardW - 21;
      const ay = y + 90;
      const arrow = `  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0;0 0" keyTimes="0;0.12;0.24;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="5s" begin="${(idx * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
    <path d="M${ax} ${ay + 6}L${ax + 6} ${ay}m-4.5 0H${ax + 6}v4.5" fill="none" stroke="${th.textTertiary}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

      return `${cardBox}\n${well}\n  ${icon}\n${stepGroups}\n  ${title}\n  ${sub}\n${bar}\n${arrow}`;
    })
    .join('\n');

  return wrapSvg({
    width: W,
    height: H,
    title: 'Overview',
    desc: CONFIG.metrics.map((m) => `${m.value} ${m.label} — ${m.sub}`).join(', '),
    defs,
    extraCss: cssParts.join('\n'),
    body: `${surf}\n${bgWaves}\n${headGroup}\n${cursor}\n${headSep}\n${subCards}\n${borderWave}`,
  });
}

function buildGlanceSubPanel(m, idx, themeName) {
  const th = DS[themeName];
  const id = `gs-${m.slug}-${themeName}`;
  const defs = cardDefs(id, th, { sweep: false, breathingGlow: true });
  // 220x118 with 4px transparent margin -> card is 212x110
  const surf = cardSurface({ id, x: 4.5, y: 4.5, w: 211, h: 109, th, r: 14, sweep: false, breathing: true, beginSec: idx * 0.45 });

  // Icon well (top-right)
  const well = `  <rect x="168" y="18" width="32" height="32" rx="8" fill="${th.wellBg}" stroke="${th.wellBorder}" stroke-width="1"/>`;
  const icon = renderGlyph(m.icon, 18, 175, 25, th.accent, id);

  // Count-up number (top-left)
  const durSec = 10;
  const startSec = idx * 0.16;
  const stepSec = 0.22;
  const steps = m.steps || [m.value];
  const cssParts = [];
  const stepGroups = steps
    .map((val, sIdx) => {
      const isLast = sIdx === steps.length - 1;
      const animName = `${id}-s${sIdx}`;
      const startPct = (((startSec + sIdx * stepSec) / durSec) * 100).toFixed(2);
      const endPct = (((startSec + (sIdx + 1) * stepSec) / durSec) * 100).toFixed(2);
      if (isLast) {
        cssParts.push(
          `    @keyframes ${animName} { 0% { opacity: 0; } ${startPct}% { opacity: 1; } 98% { opacity: 1; } 100% { opacity: 0; } }`,
          `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
        );
      } else if (sIdx === 0) {
        cssParts.push(
          `    @keyframes ${animName} { 0% { opacity: 1; } ${endPct}% { opacity: 0; } 100% { opacity: 0; } }`,
          `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
        );
      } else {
        cssParts.push(
          `    @keyframes ${animName} { 0% { opacity: 0; } ${startPct}% { opacity: 1; } ${endPct}% { opacity: 0; } 100% { opacity: 0; } }`,
          `    .${animName} { animation: ${animName} ${durSec}s step-end infinite; }`
        );
      }
      const numPath = textToPath(FONTS.inter600, val, 30, 20, 44, { fill: th.textPrimary });
      return `  <g class="${animName}" opacity="${isLast ? '1' : '0'}">${numPath}</g>`;
    })
    .join('\n');

  const title = textToPath(FONTS.inter600, m.label, 14, 20, 69, { fill: th.textPrimary });
  const sub = textToPath(FONTS.inter400, m.sub, 10.5, 20, 87, { fill: th.textSecondary });
  const bar = `  <rect x="20" y="98" width="24" height="2" rx="1" fill="${th.accent}" opacity="0.55">
    <animate attributeName="opacity" values="0.35;0.95;0.35" dur="3.6s" begin="${(idx * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
  </rect>`;
  const ax = 195;
  const ay = 94;
  const arrow = `  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0;0 0" keyTimes="0;0.12;0.24;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="5s" begin="${(idx * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
    <path d="M${ax} ${ay + 6}L${ax + 6} ${ay}m-4.5 0H${ax + 6}v4.5" fill="none" stroke="${th.textTertiary}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
  const borderGlow = '';

  return wrapSvg({
    width: 220,
    height: 118,
    title: `${m.value} ${m.label}`,
    desc: `${m.value} ${m.label} — ${m.sub}`,
    defs,
    extraCss: cssParts.join('\n'),
    body: `${surf}\n${well}\n  ${icon}\n${stepGroups}\n  ${title}\n  ${sub}\n${bar}\n${arrow}\n${borderGlow}`,
  });
}

function buildGlanceHeader(themeName) {
  return buildDiamondHeaderSvg({
    titleText: 'OVERVIEW',
    font: FONTS.inter600,
    themeName,
    idPrefix: 'gh',
  });
}

// ---------------------------------------------------------------------------
// Component F: Section Headings (900x84) & Divider (900x16)
// ---------------------------------------------------------------------------
function buildHeading(h, themeName) {
  const th = DS[themeName];
  const id = `hd-${h.slug}-${themeName}`;
  const clipY = 54;
  const defs = `    <linearGradient id="${id}-base" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="18%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="82%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="40%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect x="120" y="${clipY}" width="660" height="3"/></clipPath>`;

  const title = textToPath(FONTS.inter600, h.title.toUpperCase(), 24, 450, 41, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
    letterSpacing: 0.12,
  });
  const line = `  <line x1="120" y1="55" x2="780" y2="55" stroke="url(#${id}-base)" stroke-width="1"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="-40" y="54.25" width="160" height="1.5" fill="url(#${id}-swp)">
      <animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/>
    </rect>
  </g>`;

  const svg = wrapSvg({
    width: 900,
    height: 68,
    title: h.title.toUpperCase(),
    desc: h.title.toUpperCase(),
    defs,
    body: `  ${title}\n${line}`,
  });

  return wrapInPanelTile(svg, themeName, {
    outW: 900, padL: 14, padR: 14, padT: 8, padB: 8, rounded: true, animType: 'matrix', seed: 9,
  });
}

function buildDivider(themeName) {
  const th = DS[themeName];
  const id = `div-${themeName}`;
  const W = 900;
  const H = 32;
  const cy = 16;
  const defs = `    <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
      <stop offset="0%" stop-color="${th.textSecondary}" stop-opacity="0.28"/>
      <stop offset="20%" stop-color="${th.textSecondary}" stop-opacity="0.52"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.72"/>
      <stop offset="80%" stop-color="${th.textSecondary}" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="${th.textSecondary}" stop-opacity="0.28"/>
    </linearGradient>
    <linearGradient id="${id}-pulse" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="55%" stop-color="${th.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${th.textPrimary}" stop-opacity="0.95"/>
    </linearGradient>`;

  const relayXs = [90, 270, 450, 630, 810];
  const relays = relayXs.map((rx) => {
    const tHit = (rx / W).toFixed(3);
    const tPre = Math.max(0, rx / W - 0.04).toFixed(3);
    const tPost = Math.min(1, rx / W + 0.06).toFixed(3);
    return `<circle cx="${rx}" cy="${cy}" r="2.3" fill="${th.surfTop}" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.45">` +
      `<animate attributeName="r" values="2.3;2.3;3.4;2.3;2.3" keyTimes="0;${tPre};${tHit};${tPost};1" dur="5.5s" repeatCount="indefinite"/>` +
      `<animate attributeName="stroke-opacity" values="0.4;0.4;1;0.4;0.4" keyTimes="0;${tPre};${tHit};${tPost};1" dur="5.5s" repeatCount="indefinite"/>` +
      `</circle>`;
  }).join('');

  const traveler1 = `<g><animateTransform attributeName="transform" type="translate" values="-140 0;${W + 20} 0" dur="5.5s" repeatCount="indefinite"/>` +
    `<rect x="0" y="${cy - 1}" width="140" height="2" rx="1" fill="url(#${id}-pulse)"/>` +
    `<circle cx="140" cy="${cy}" r="5" fill="${th.accent}" opacity="0.22"/>` +
    `<circle cx="140" cy="${cy}" r="2.6" fill="${th.accent}"/>` +
    `</g>`;

  const traveler2 = `<g><animateTransform attributeName="transform" type="translate" values="${W + 20} 0;-140 0" dur="7.5s" begin="1.5s" repeatCount="indefinite"/>` +
    `<circle cx="0" cy="${cy}" r="4.2" fill="${th.accent}" opacity="0.18"/>` +
    `<circle cx="0" cy="${cy}" r="2.1" fill="${th.textPrimary}" opacity="0.9"/>` +
    `</g>`;

  return wrapSvg({
    width: W,
    height: H,
    title: 'Section divider',
    desc: 'End-to-end neural signal category separator',
    defs,
    body: `  <rect x="0" y="${cy - 0.75}" width="${W}" height="1.5" fill="url(#${id})"/>\n  ${relays}\n  ${traveler1}\n  ${traveler2}`,
  });
}

// ---------------------------------------------------------------------------
// Execute
// ---------------------------------------------------------------------------
const phaseArg = process.argv.find((a) => a.startsWith('--phase='));
const phase1Only = phaseArg === '--phase=1';

const written = [];
function write(name, content) {
  const p = path.join(OUT_DIR, name);
  fs.writeFileSync(p, content, 'utf8');
  written.push({ name, bytes: fs.statSync(p).size });
}

for (const theme of ['dark', 'light']) {
  write(`portfolio-card-${theme}.svg`, buildPortfolioCard(theme));
  for (const lk of CONFIG.links) {
    write(`link-${lk.slug}-${theme}.svg`, buildLinkBlock(lk, theme));
  }
  if (!phase1Only) {
    write(`about-card-${theme}.svg`, buildAboutCard(theme));
    write(`about-headline-${theme}.svg`, buildAboutHeadline(theme));
    write(`about-focus-${theme}.svg`, buildFocusRowSvg('MY CORE DOMAIN', CONFIG.focus, false, theme));
    write(`about-opento-${theme}.svg`, buildFocusRowSvg('OPEN TO', CONFIG.openTo, true, theme));
    write(`now-strip-${theme}.svg`, buildNowStrip(theme));
    write(`glance-${theme}.svg`, buildGlance(theme));
    write(`glance-header-${theme}.svg`, buildGlanceHeader(theme));
    CONFIG.metrics.forEach((m, idx) => {
      const geom = idx < 4
        ? rowTileGeom(4, idx, { totalW: 900, outer: 14, gap: 10 })
        : rowTileGeom(3, idx - 4, { totalW: 900, outer: 15, gap: 12 });
      write(`glance-sub-${m.slug}-${theme}.svg`, wrapInPanelTile(buildGlanceSubPanel(m, idx, theme), theme, {
        ...geom, padT: 4, padB: 6, animType: 'constellation', seed: idx + 1,
      }));
    });
    write(`divider-${theme}.svg`, buildDivider(theme));
    for (const h of CONFIG.headings) {
      write(`h-${h.slug}-${theme}.svg`, buildHeading(h, theme));
    }
  }
}

console.log(`Generated ${written.length} SVGs in assets/ui/:`);
for (const w of written) {
  console.log(`  ${w.name.padEnd(32)} ${w.bytes} bytes`);
}
