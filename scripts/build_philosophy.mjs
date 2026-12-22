/**
 * build_philosophy.mjs — Editorial, data-driven Philosophy SVG suite.
 *
 * Generates (dark & light themes):
 *   assets/philosophy/philosophy-principles-{dark,light}.svg
 *   assets/philosophy/philosophy-collab-{dark,light}.svg
 *   assets/philosophy/philosophy-cta-{dark,light}.svg
 *   assets/philosophy/philosophy.alt.txt
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { wrapInPanelTile } from './lib/panel_tile.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'philosophy');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Single Source of Truth Config
// ---------------------------------------------------------------------------
const PHILOSOPHY = {
  principles: [
    {
      id: 'invention',
      eyebrow: '01 · INVENTION',
      quote: '“The best way to predict the future is to invent it.”',
      tag: '— Alan Kay',
      // <!-- VERIFY: project registry mapping -->
      evidence: 'In practice: Agentic CTI-Hybrid · NeuralJackal Optimizer (E-GJO)',
      diagram: 'invention',
    },
    {
      id: 'first-principles',
      eyebrow: '02 · FIRST PRINCIPLES',
      quote: '“What I cannot create, I do not understand.”',
      tag: '— Richard Feynman',
      // <!-- VERIFY: project registry mapping -->
      evidence: 'In practice: Graph of Thoughts · NeuralJackal Optimizer',
      diagram: 'first-principles',
    },
    {
      id: 'multi-agent',
      eyebrow: '03 · MULTI-AGENT COGNITION',
      quote: 'A single model answers. A system of agents thinks. I build AI that debates, critiques, revises — and explains every decision.',
      highlightWord: 'thinks.',
      tag: 'Systems Architecture Principle',
      // <!-- VERIFY: project registry mapping -->
      evidence: 'In practice: ArchitectAI (19 agents) · Agentic CTI-Hybrid',
      diagram: 'multi-agent',
    },
    {
      id: 'trust-clarity',
      eyebrow: '04 · TRUST & CLARITY',
      quote: 'Accuracy without interpretability is a liability. I build systems that are both.',
      tag: 'Applied AI Standard',
      // <!-- VERIFY: project registry mapping -->
      evidence: 'In practice: SENTINEX AI · CrediSense AI · Secure RAG Agent',
      diagram: 'trust',
    },
  ],
  clusters: [
    {
      id: 'agentic',
      label: 'AGENTIC & REASONING',
      topics: ['Agentic AI Systems', 'Multi-Agent Orchestration', 'RAG Systems'],
    },
    {
      id: 'learning',
      label: 'LEARNING METHODS',
      topics: ['Generative Vision', 'Graph Neural Networks', 'Neural ODE & LNNs', 'Bio-Inspired Optimizers'],
    },
    {
      id: 'industrial',
      label: 'INDUSTRIAL & CONNECTED SYSTEMS',
      topics: [
        'Industrial AI Systems',
        'Sensor Fusion & Anomaly Detection',
        'Physics-ML Hybrid Systems',
        'Predictive Maintenance',
        '6G SAGIN Digital Twins',
        'O-RAN DRL Slicing',
      ],
    },
    {
      id: 'trust',
      label: 'TRUST & DOMAINS',
      topics: ['Model Interpretability', 'Healthcare AI', 'Financial Intelligence'],
    },
  ],
  cta: {
    prefix: 'If you’re building something at the frontier of applied AI — ',
    accent: 'let’s talk.',
    button: 'Get in touch',
  },
};

// ---------------------------------------------------------------------------
// Design System Tokens (aligned with assets/ui)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    surfTop: '#131a24',
    surfBot: '#0e131b',
    wellBg: '#192230',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    topHi: 'rgba(255,255,255,0.07)',
    pillBdr: 'rgba(255,255,255,0.14)',
    hairline: 'rgba(255,255,255,0.10)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#6b7685',
    accent: '#58b6ff',
    accentSoft: 'rgba(88,182,255,0.12)',
    green: '#3fb950',
    neutralBar: '#475569',
  },
  light: {
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    wellBg: '#eef2f6',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    topHi: 'rgba(255,255,255,0.90)',
    pillBdr: 'rgba(31,35,40,0.14)',
    hairline: 'rgba(31,35,40,0.10)',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textTertiary: '#818b98',
    accent: '#0969da',
    accentSoft: 'rgba(9,105,218,0.09)',
    green: '#1a7f37',
    neutralBar: '#94a3b8',
  },
};

// ---------------------------------------------------------------------------
// Fonts (.woff from @fontsource via opentype.js)
// ---------------------------------------------------------------------------
function loadFont(relPath) {
  const full = path.isAbsolute(relPath) ? relPath : path.join(__dirname, 'node_modules', relPath);
  const buf = fs.readFileSync(full);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

function loadFontOptional(absPath, fallback) {
  try {
    if (fs.existsSync(absPath)) return loadFont(absPath);
  } catch { /* fallback on non-macOS */ }
  return fallback;
}

const inter600Font = loadFont('@fontsource/inter/files/inter-latin-600-normal.woff');
const FONTS = {
  inter500: loadFont('@fontsource/inter/files/inter-latin-500-normal.woff'),
  inter600: inter600Font,
  timesBold: loadFontOptional(path.join(__dirname, 'fonts/Times New Roman Bold.ttf'), loadFontOptional('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf', inter600Font)),
  mono500: loadFont('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
  serifIt: loadFont('@fontsource/newsreader/files/newsreader-latin-400-italic.woff'),
};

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

function createTextRenderer(fonts, prefix) {
  const glyphMap = new Map();
  let nextId = 0;

  function renderSegments(segments, x, y, size, { anchor = 'start', letterSpacing = 0, kerning = true, opacity = 1 } = {}) {
    // segments: [{ fontKey, text, fill }]
    let totalW = 0;
    for (const seg of segments) {
      totalW += measureText(fonts[seg.fontKey], seg.text, size, { letterSpacing, kerning });
    }
    let curX = x;
    if (anchor === 'middle') curX = x - totalW / 2;
    else if (anchor === 'end') curX = x - totalW;

    const normScale = +(size / 100).toFixed(4);
    const invScale = 100 / size;
    const out = [];

    for (const seg of segments) {
      const font = fonts[seg.fontKey];
      const scale = size / font.unitsPerEm;
      const glyphs = font.stringToGlyphs(seg.text);
      const uses = [];
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        if (g.index !== undefined) {
          const key = `${seg.fontKey}:${g.index}`;
          let entry = glyphMap.get(key);
          if (!entry) {
            const d = g.getPath(0, 0, 100).toPathData(1);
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
      out.push(`<g fill="${seg.fill}"${opAttr} transform="scale(${normScale})">${uses.join('')}</g>`);
    }
    return out.join('');
  }

  function render(fontKey, text, x, y, size, opts = {}) {
    return renderSegments([{ fontKey, text, fill: opts.fill || '#000' }], x, y, size, opts);
  }

  function defsMarkup() {
    const items = [];
    for (const entry of glyphMap.values()) {
      if (entry.id) items.push(`<path id="${entry.id}" d="${entry.d}"/>`);
    }
    return items.join('');
  }

  return { render, renderSegments, defsMarkup };
}

function wrapLines(font, text, size, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const cand = line ? `${line} ${w}` : w;
    if (measureText(font, cand, size) <= maxW) {
      line = cand;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------------------------------------------------------------------------
// Mini Diagrams (114 x 84, accent + neutral only, continuous 6-8s loops)
// ---------------------------------------------------------------------------
function buildDiagram(type, dx, dy, th, id, offsetSec) {
  const b = offsetSec.toFixed(1);
  if (type === 'invention') {
    // Past trend -> extrapolated dashed prediction vs bright invented fork + spark
    return `<g transform="translate(${dx},${dy})">
      <rect x="0" y="0" width="114" height="84" rx="10" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
      <line x1="14" y1="60" x2="54" y2="44" stroke="${th.textTertiary}" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="54" y1="44" x2="100" y2="26" stroke="${th.textTertiary}" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="3 3"/>
      <circle cx="54" cy="44" r="3" fill="${th.textSecondary}"/>
      <path d="M54 44 Q74 44 98 18" fill="none" stroke="${th.accent}" stroke-width="2" stroke-linecap="round" stroke-dasharray="64" stroke-dashoffset="64">
        <animate attributeName="stroke-dashoffset" values="64;0;0;64" keyTimes="0;0.35;0.82;1" dur="6s" begin="${b}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.2;1;1;0.2" keyTimes="0;0.35;0.82;1" dur="6s" begin="${b}s" repeatCount="indefinite"/>
      </path>
      <circle cx="98" cy="18" r="3.5" fill="${th.accent}">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.32;0.4;0.82;1" dur="6s" begin="${b}s" repeatCount="indefinite"/>
      </circle>
    </g>`;
  }

  if (type === 'first-principles') {
    // Three primitives (circle, square, triangle) slide together and snap into composed structure
    return `<g transform="translate(${dx},${dy})">
      <rect x="0" y="0" width="114" height="84" rx="10" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
      <rect x="37" y="20" width="40" height="44" rx="6" fill="none" stroke="${th.hairline}" stroke-width="1" stroke-dasharray="3 3"/>
      <circle cx="57" cy="49" r="9" fill="${th.accentSoft}" stroke="${th.accent}" stroke-width="1.5">
        <animateTransform attributeName="transform" type="translate" values="-22 10;0 0;0 0;-22 10" keyTimes="0;0.3;0.75;1" dur="7s" begin="${b}s" repeatCount="indefinite"/>
      </circle>
      <rect x="48" y="34" width="18" height="14" rx="3" fill="${th.accentSoft}" stroke="${th.accent}" stroke-width="1.5">
        <animateTransform attributeName="transform" type="translate" values="24 6;0 0;0 0;24 6" keyTimes="0;0.3;0.75;1" dur="7s" begin="${b}s" repeatCount="indefinite"/>
      </rect>
      <polygon points="57,22 47,35 67,35" fill="${th.accent}" fill-opacity="0.25" stroke="${th.accent}" stroke-width="1.5" stroke-linejoin="round">
        <animateTransform attributeName="transform" type="translate" values="0 -14;0 0;0 0;0 -14" keyTimes="0;0.3;0.75;1" dur="7s" begin="${b}s" repeatCount="indefinite"/>
      </polygon>
    </g>`;
  }

  if (type === 'multi-agent') {
    // Five agent nodes on a ring + circulating token + tiny document glyph on explain node
    const cx = 57;
    const cy = 42;
    const r = 25;
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return { x: +(cx + r * Math.cos(a)).toFixed(1), y: +(cy + r * Math.sin(a)).toFixed(1) };
    });
    const pathId = `${id}-ringpath`;
    const ringD = `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y} L ${pts[2].x} ${pts[2].y} L ${pts[3].x} ${pts[3].y} L ${pts[4].x} ${pts[4].y} Z`;
    const nodes = pts.map((p, i) => {
      const nodeCol = i === 4 ? th.accent : th.textSecondary;
      return `<circle cx="${p.x}" cy="${p.y}" r="6" fill="${th.surfTop}" stroke="${nodeCol}" stroke-width="1.4"/>`;
    }).join('');
    // Tiny document glyph next to explain node (pts[4])
    const doc = `<rect x="${pts[4].x - 16}" y="${pts[4].y - 5}" width="7" height="9" rx="1.5" fill="none" stroke="${th.accent}" stroke-width="1.2"/>`;
    return `<g transform="translate(${dx},${dy})">
      <rect x="0" y="0" width="114" height="84" rx="10" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
      <path id="${pathId}" d="${ringD}" fill="none" stroke="${th.hairline}" stroke-width="1.2"/>
      ${nodes}
      ${doc}
      <circle r="3.2" fill="${th.accent}">
        <animateMotion dur="6.5s" begin="${b}s" repeatCount="indefinite"><mpath href="#${pathId}"/></animateMotion>
      </circle>
    </g>`;
  }

  // Trust & clarity: SHAP-style sorted horizontal bars + shield-check glyph
  const bars = [
    { y: 20, w: 54, pos: true },
    { y: 31, w: 42, pos: true },
    { y: 42, w: 30, pos: false },
    { y: 53, w: 22, pos: true },
    { y: 64, w: 14, pos: false },
  ];
  const barsMarkup = bars.map((bar, idx) => {
    const col = bar.pos ? th.accent : th.neutralBar;
    const bx = bar.pos ? 44 : 44 - bar.w;
    const begin = (offsetSec + idx * 0.35).toFixed(2);
    return `<rect x="${bx}" y="${bar.y}" width="${bar.w}" height="6" rx="3" fill="${col}" opacity="0.85">
      <animate attributeName="opacity" values="0.35;0.95;0.95;0.35" keyTimes="0;0.25;0.75;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>`;
  }).join('');
  return `<g transform="translate(${dx},${dy})">
    <rect x="0" y="0" width="114" height="84" rx="10" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
    <line x1="44" y1="15" x2="44" y2="73" stroke="${th.hairline}" stroke-width="1"/>
    ${barsMarkup}
    ${lucideGlyph('shield-check', 16, 92, 6, th.accent, `${id}-sh`)}
  </g>`;
}

// ---------------------------------------------------------------------------
// A. philosophy-principles (900 x 404)
// ---------------------------------------------------------------------------
function buildPrinciplesSvg(themeName) {
  const th = THEMES[themeName];
  const id = `pp-${themeName}`;
  const W = 900;
  const H = 404;
  const cardW = 442;
  const cardH = 194;
  const gap = 16;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'p' : 'q');
  const parts = [];

  PHILOSOPHY.principles.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = col * (cardW + gap);
    const cy = row * (cardH + gap);

    parts.push(`<rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
    parts.push(`<line x1="${cx + 16}" y1="${cy + 1.5}" x2="${cx + cardW - 16}" y2="${cy + 1.5}" stroke="${th.topHi}" stroke-width="1"/>`);
    parts.push(`<rect x="${cx + 20}" y="${cy + 1}" width="28" height="2" rx="1" fill="${th.accent}"/>`);

    // Eyebrow pill (measured width so zero overflow)
    const eyeW = Math.ceil(measureText(FONTS.mono500, p.eyebrow, 10, { letterSpacing: 0.10 })) + 20;
    parts.push(`<rect x="${cx + 20}" y="${cy + 16}" width="${eyeW}" height="21" rx="10.5" fill="${th.accentSoft}" stroke="${th.accent}" stroke-opacity="0.32" stroke-width="1"/>`);
    parts.push(tr.render('mono500', p.eyebrow, cx + 30, cy + 30, 10, { letterSpacing: 0.10, fill: th.accent }));

    // Quote (Newsreader Italic, bolded + glowing shimmer, horizontally & vertically centered in left 280px zone)
    const qSize = p.quote.length > 90 ? 17.5 : 20.5;
    const qLineH = p.quote.length > 90 ? 23.5 : 27;
    const qLines = wrapLines(FONTS.serifIt, p.quote, qSize, 280);
    const qCenterX = cx + 160;
    const qStartY = cy + 102 - ((qLines.length - 1) * qLineH) / 2 + qSize * 0.32;
    const quoteParts = [];
    const glowParts = [];
    qLines.forEach((line, lIdx) => {
      const ly = +(qStartY + lIdx * qLineH).toFixed(1);
      glowParts.push(tr.render('serifIt', line, qCenterX, ly, qSize, { anchor: 'middle', fill: th.accent }));
      if (p.highlightWord && line.includes(p.highlightWord)) {
        const [before, after] = line.split(p.highlightWord);
        const lineW = measureText(FONTS.serifIt, line, qSize);
        quoteParts.push(
          tr.renderSegments(
            [
              { fontKey: 'serifIt', text: before, fill: `url(#${id}-shim)` },
              { fontKey: 'serifIt', text: p.highlightWord, fill: th.accent },
              { fontKey: 'serifIt', text: after, fill: `url(#${id}-shim)` },
            ],
            +(qCenterX - lineW / 2).toFixed(1),
            ly,
            qSize
          )
        );
      } else {
        quoteParts.push(tr.render('serifIt', line, qCenterX, ly, qSize, { anchor: 'middle', fill: `url(#${id}-shim)` }));
      }
    });
    parts.push(`<g opacity="0.22" stroke="${th.accent}" stroke-width="2.4" stroke-linejoin="round">${glowParts.join('')}</g>`);
    parts.push(`<g stroke="${th.textPrimary}" stroke-width="0.45" stroke-linejoin="round" paint-order="stroke">${quoteParts.join('')}</g>`);

    // Mini diagram on right (114 x 84)
    parts.push(buildDiagram(p.diagram, cx + cardW - 130, cy + 44, th, `${id}-${p.id}`, idx * 1.3));

    // Attribution tag only (In practice line removed)
    parts.push(tr.render('inter500', p.tag, cx + 20, cy + cardH - 18, 12.5, { fill: th.textSecondary }));
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Philosophy Principles — Akash S</title>
  <desc>Four engineering principles: Invention, First Principles, Multi-Agent Cognition, and Trust &amp; Clarity</desc>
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
    .accent-cycle { animation: cycle15 24s linear infinite; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    <linearGradient id="${id}-hbase" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="18%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="82%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-hswp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-hclip"><rect x="120" y="55" width="660" height="3"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="40%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  ${parts.join('')}
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// B. philosophy-collab (900 x 352)
// ---------------------------------------------------------------------------
function buildCollabSvg(themeName) {
  const th = THEMES[themeName];
  const id = `pc-${themeName}`;
  const W = 900;
  const H = 402;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'c' : 'd');
  const parts = [];

  parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
  parts.push(`<line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>`);

  // Pulsing rounded-square matrix background (matching MY CORE DOMAIN)
  const isDark = themeName === 'dark';
  const matrixCells = [];
  const cellSize = 6;
  const stepX = 16;
  const stepY = 16;
  const colsM = Math.floor((W - 24) / stepX);
  const rowsM = Math.floor((H - 12) / stepY);
  for (let r = 0; r < rowsM; r++) {
    for (let c = 0; c < colsM; c++) {
      const h = (c * 17 + r * 31 + c * r * 7) % 11;
      if (h < 4) continue;
      const mx = 14 + c * stepX;
      const my = 8 + r * stepY;
      const dur = (3.8 + (h % 4) * 0.9).toFixed(1);
      const begin = (((c * 0.13 + r * 0.37) % 4.5)).toFixed(2);
      const hiOp = isDark ? (0.14 + (h % 3) * 0.05).toFixed(2) : (0.10 + (h % 3) * 0.04).toFixed(2);
      matrixCells.push(`<rect x="${mx}" y="${my}" width="${cellSize}" height="${cellSize}" rx="1.5" fill="${th.accent}" opacity="0.03"><animate attributeName="opacity" values="0.03;${hiOp};0.03" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`);
    }
  }
  parts.push(`<g clip-path="url(#${id}-outer-clip)">${matrixCells.join('')}</g>`);

  // Header: "OPEN TO COLLABORATE ON" aligned with all section headings (26px, centered, sweeping underline)
  const hdrText = 'OPEN TO COLLABORATE ON';
  parts.push(tr.render('timesBold', hdrText, W / 2, 42, 26, { anchor: 'middle', letterSpacing: 0.02, fill: `url(#${id}-shim)` }));

  // Full-width centered hairline under header with 6s traveling highlight (matching EDUCATION / EXPERIENCE)
  parts.push(`<line x1="120" y1="56" x2="780" y2="56" stroke="url(#${id}-hbase)" stroke-width="1"/>`);
  parts.push(
    `<g clip-path="url(#${id}-hclip)">` +
      `<rect x="-40" y="55" width="160" height="2" fill="url(#${id}-hswp)">` +
        `<animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/>` +
      `</rect>` +
    `</g>`
  );

  // 2 x 2 Clusters with 12s spotlight tour (3s each) inside crisp opaque sub-panels
  const colW = 414;
  const colGap = 24;
  const startX = 24;
  const rowYs = [80, 198];
  const rowHeights = [104, 178];
  const tourDur = 12;

  PHILOSOPHY.clusters.forEach((cl, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = startX + col * (colW + colGap);
    const cy = rowYs[row];
    const t0 = ((idx * 3) / tourDur).toFixed(3);
    const t1 = ((idx * 3 + 0.3) / tourDur).toFixed(3);
    const t2 = ((idx * 3 + 2.7) / tourDur).toFixed(3);
    const t3 = ((idx * 3 + 3) / tourDur).toFixed(3);

    const cardX = cx - 8;
    const cardY = cy - 10;
    const cardW = colW + 16;
    const cardH = rowHeights[row];

    const clParts = [];
    clParts.push(`<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
    clParts.push(
      `<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="14" fill="none" stroke="${th.accent}" stroke-width="1.2" stroke-opacity="0">` +
        `<animate attributeName="stroke-opacity" values="0;0;0.55;0.55;0;0" keyTimes="0;${t0};${t1};${t2};${t3};1" dur="${tourDur}s" repeatCount="indefinite"/>` +
      `</rect>`
    );
    clParts.push(`<line x1="${cardX + 14}" y1="${cardY + 1}" x2="${cardX + cardW - 14}" y2="${cardY + 1}" stroke="${th.topHi}" stroke-width="1"/>`);
    clParts.push(tr.render('inter600', cl.label, cx + 6, cy + 12, 12.5, { letterSpacing: 0.10, fill: th.accent }));

    let px = cx + 6;
    let py = cy + 26;
    const pillH = 28;
    const pillGapX = 8;
    const pillGapY = 8;

    cl.topics.forEach((topic, tIdx) => {
      const pw = Math.ceil(measureText(FONTS.inter600, topic, 12.5)) + 34;
      if (px + pw > cx + colW && px > cx + 6) {
        px = cx + 6;
        py += pillH + pillGapY;
      }
      const dotBegin = (idx * 3 + tIdx * 0.25).toFixed(2);
      clParts.push(`<rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="14" fill="${th.wellBg}" stroke="${th.accent}" stroke-opacity="0.32" stroke-width="1"/>`);
      clParts.push(
        `<circle cx="${px + 13}" cy="${py + pillH / 2}" r="3" fill="${th.accent}">` +
          `<animate attributeName="opacity" values="0.45;1;0.45" dur="3s" begin="${dotBegin}s" repeatCount="indefinite"/>` +
        `</circle>`
      );
      clParts.push(tr.render('inter600', topic, px + 23, py + 18, 12.5, { fill: th.textPrimary }));
      px += pw + pillGapX;
    });

    parts.push(`<g>${clParts.join('')}</g>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Open to Collaborate On — Akash S</title>
  <desc>16 applied AI collaboration domains across Agentic &amp; Reasoning, Learning Methods, Industrial &amp; Connected Systems, and Trust &amp; Domains</desc>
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
    .accent-cycle { animation: cycle15 24s linear infinite; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    <linearGradient id="${id}-hbase" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="18%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="82%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-hswp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-hclip"><rect x="120" y="55" width="660" height="3"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="40%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  ${parts.join('')}
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// C. philosophy-cta (900 x 88)
// ---------------------------------------------------------------------------
function buildCtaSvg(themeName) {
  const th = THEMES[themeName];
  const id = `pcta-${themeName}`;
  const W = 900;
  const H = 88;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 't' : 'u');
  const parts = [];

  parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
  parts.push(`<line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>`);

  // Pulsing rounded-square matrix background (matching MY CORE DOMAIN)
  const isDark = themeName === 'dark';
  const matrixCells = [];
  const cellSize = 6;
  const stepX = 16;
  const stepY = 16;
  const colsM = Math.floor((W - 24) / stepX);
  const rowsM = Math.floor((H - 12) / stepY);
  for (let r = 0; r < rowsM; r++) {
    for (let c = 0; c < colsM; c++) {
      const h = (c * 17 + r * 31 + c * r * 7) % 11;
      if (h < 4) continue;
      const mx = 14 + c * stepX;
      const my = 8 + r * stepY;
      const dur = (3.8 + (h % 4) * 0.9).toFixed(1);
      const begin = (((c * 0.13 + r * 0.37) % 4.5)).toFixed(2);
      const hiOp = isDark ? (0.14 + (h % 3) * 0.05).toFixed(2) : (0.10 + (h % 3) * 0.04).toFixed(2);
      matrixCells.push(`<rect x="${mx}" y="${my}" width="${cellSize}" height="${cellSize}" rx="1.5" fill="${th.accent}" opacity="0.03"><animate attributeName="opacity" values="0.03;${hiOp};0.03" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`);
    }
  }
  parts.push(`<g clip-path="url(#${id}-outer-clip)">${matrixCells.join('')}</g>`);
  // Top hairline soft highlight (8s)
  parts.push(
    `<line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.accent}" stroke-width="1.5" stroke-dasharray="90 1000" opacity="0.65">` +
      `<animate attributeName="stroke-dashoffset" values="90;-868" dur="8s" repeatCount="indefinite"/>` +
    `</line>`
  );

  // Pulsing green status dot (3s)
  parts.push(
    `<circle cx="34" cy="44" r="4.5" fill="${th.green}">` +
      `<animate attributeName="opacity" values="0.45;1;0.45" dur="3s" repeatCount="indefinite"/>` +
    `</circle>`
  );

  // Closing sentence in Newsreader Italic 19px with "let's talk." in accent
  parts.push(
    tr.renderSegments(
      [
        { fontKey: 'serifIt', text: PHILOSOPHY.cta.prefix, fill: th.textPrimary },
        { fontKey: 'serifIt', text: PHILOSOPHY.cta.accent, fill: th.accent },
      ],
      54,
      50,
      19
    )
  );

  // Right pill "Get in touch" + animated arrow (4s)
  const btnW = Math.ceil(measureText(FONTS.inter600, PHILOSOPHY.cta.button, 13)) + 44;
  const btnX = W - 24 - btnW;
  const btnY = 26;
  parts.push(`<rect x="${btnX}" y="${btnY}" width="${btnW}" height="36" rx="18" fill="${th.accentSoft}" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1"/>`);
  parts.push(tr.render('inter600', PHILOSOPHY.cta.button, btnX + 16, btnY + 22.5, 13, { fill: th.textPrimary }));
  parts.push(
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.2;0.4;1" dur="4s" repeatCount="indefinite"/>` +
      `<path d="M${btnX + btnW - 22} ${btnY + 18}h9m-3.5-3.5L${btnX + btnW - 13} ${btnY + 18}l-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>`
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Get in touch — Akash S</title>
  <desc>If you are building something at the frontier of applied AI — let us talk.</desc>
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
    .accent-cycle { animation: cycle15 24s linear infinite; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    <linearGradient id="${id}-hbase" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="18%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="82%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-hswp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-hclip"><rect x="120" y="55" width="660" height="3"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="40%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="60%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-340 0;960 0" dur="4.5s" repeatCount="indefinite"/>
    </linearGradient>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  ${parts.join('')}
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// 0. philosophy-header (872 x 58)
// ---------------------------------------------------------------------------
function buildHeaderSvg(themeName) {
  const th = THEMES[themeName];
  const id = `ph-${themeName}`;
  const W = 872;
  const H = 58;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'h' : 'i');
  const title = tr.render('timesBold', 'PHILOSOPHY', W / 2, 34, 26, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
    letterSpacing: 0.02,
  });
  const line = `<line x1="106" y1="48" x2="${W - 106}" y2="48" stroke="url(#${id}-base)" stroke-width="1"/>` +
    `<g clip-path="url(#${id}-clip)"><rect x="-40" y="47.25" width="160" height="1.5" fill="url(#${id}-swp)">` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/></rect></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>PHILOSOPHY</title>
  <desc>PHILOSOPHY</desc>
  <style>
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-base" x1="0" y1="0" x2="1" y2="0">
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
    <clipPath id="${id}-clip"><rect x="106" y="47" width="${W - 212}" height="3"/></clipPath>
    ${tr.defsMarkup()}
  </defs>
  <g>${title}${line}</g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Generate all assets
// ---------------------------------------------------------------------------
for (const theme of ['dark', 'light']) {
  const files = [
    [`philosophy-header-${theme}.svg`, wrapInPanelTile(buildHeaderSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 4, padB: 4, edgeL: true, edgeR: true, animType: 'horizon', seed: 3,
    })],
    [`philosophy-principles-${theme}.svg`, wrapInPanelTile(buildPrinciplesSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 6, padB: 6, edgeL: true, edgeR: true, animType: 'horizon', seed: 0,
    })],
    [`philosophy-collab-${theme}.svg`, wrapInPanelTile(buildCollabSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, rounded: true, animType: 'horizon', seed: 1,
    })],
    [`philosophy-cta-${theme}.svg`, wrapInPanelTile(buildCtaSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 4, padB: 6, edgeL: true, edgeR: true, animType: 'horizon', seed: 2,
    })],
  ];
  for (const [name, content] of files) {
    const outPath = path.join(OUT_DIR, name);
    fs.writeFileSync(outPath, content, 'utf8');
    console.log(`${name}: ${fs.statSync(outPath).size} bytes`);
  }
}

const altSummary = [
  'principles: Four engineering principles — Invention (Alan Kay), First Principles (Richard Feynman), Multi-Agent Cognition, and Trust & Clarity.',
  'collab: Open to collaborate on 16 applied AI domains across Agentic & Reasoning, Learning Methods, Industrial & Connected Systems, and Trust & Domains.',
  'cta: If you are building something at the frontier of applied AI — let us talk. Get in touch via email.',
].join('\n');
fs.writeFileSync(path.join(OUT_DIR, 'philosophy.alt.txt'), altSummary + '\n', 'utf8');
