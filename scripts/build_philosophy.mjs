/**
 * build_philosophy.mjs — Generates a unique Neural Synaptic Philosophy & Collaboration SVG (dark & light themes).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'philosophy');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "'Times New Roman',Times,Georgia,serif";
const MONO = "ui-monospace,'SFMono-Regular',Menlo,Monaco,Consolas,monospace";

const fontBoldBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const fontBold = opentype.parse(fontBoldBuf.buffer.slice(fontBoldBuf.byteOffset, fontBoldBuf.byteOffset + fontBoldBuf.byteLength));

const THEMES = {
  dark: {
    bgTop: '#0b101d',
    bgBot: '#070a12',
    cardTop: '#121a2d',
    cardBot: '#0c1220',
    bdr: 'rgba(139,92,246,0.34)',
    cardBdr: 'rgba(255,255,255,0.10)',
    synapse: 'rgba(56,189,248,0.14)',
    title: '#f8fafc',
    body: '#e2e8f0',
    muted: '#94a3b8',
    accent: '#38bdf8',
    accent2: '#a78bfa',
    accent3: '#34d399',
    accent4: '#fb7185',
    hairline: 'rgba(255,255,255,0.09)',
    pillBgAlpha: 0.14,
    pillBdrAlpha: 0.55,
  },
  light: {
    bgTop: '#ffffff',
    bgBot: '#f8fafc',
    cardTop: '#ffffff',
    cardBot: '#f1f5f9',
    bdr: 'rgba(124,58,237,0.28)',
    cardBdr: 'rgba(15,23,42,0.10)',
    synapse: 'rgba(2,132,199,0.12)',
    title: '#0f172a',
    body: '#1e293b',
    muted: '#475569',
    accent: '#0284c7',
    accent2: '#7c3aed',
    accent3: '#059669',
    accent4: '#e11d48',
    hairline: 'rgba(15,23,42,0.09)',
    pillBgAlpha: 0.10,
    pillBdrAlpha: 0.50,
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

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

const QUOTES = [
  {
    tag: '01 // INVENTION',
    icon: 'lightbulb',
    lines: ['"The best way to predict the future is', 'to invent it."'],
    author: '— Alan Kay',
    colorKey: 'accent',
  },
  {
    tag: '02 // FIRST PRINCIPLES',
    icon: 'atom',
    lines: ['"What I cannot create, I do not', 'understand."'],
    author: '— Richard Feynman',
    colorKey: 'accent2',
  },
  {
    tag: '03 // MULTI-AGENT COGNITION',
    icon: 'network',
    lines: [
      'A single model answers. A system of agents thinks.',
      'I build AI that debates, critiques, revises —',
      'and explains every decision.',
    ],
    author: 'Systems Architecture Principle',
    colorKey: 'accent3',
  },
  {
    tag: '04 // TRUST & CLARITY',
    icon: 'shield-check',
    lines: [
      'Accuracy without interpretability is a liability.',
      'I build systems that are both.',
    ],
    author: 'Applied AI Standard',
    colorKey: 'accent4',
  },
];

const TOPICS = [
  { label: 'Agentic AI Systems', dark: '#f472b6', light: '#db2777' },
  { label: 'Multi-Agent Orchestration', dark: '#2dd4bf', light: '#0d9488' },
  { label: 'Healthcare AI', dark: '#4ade80', light: '#16a34a' },
  { label: 'Model Interpretability', dark: '#818cf8', light: '#4f46e5' },
  { label: 'Generative Vision', dark: '#fb923c', light: '#ea580c' },
  { label: 'Financial Intelligence', dark: '#facc15', light: '#ca8a04' },
  { label: 'RAG Systems', dark: '#f87171', light: '#dc2626' },
  { label: 'Graph Neural Networks', dark: '#60a5fa', light: '#2563eb' },
  { label: '6G SAGIN Digital Twins', dark: '#38bdf8', light: '#0284c7' },
  { label: 'O-RAN DRL Slicing', dark: '#fb7185', light: '#e11d48' },
  { label: 'Neural ODE & LNNs', dark: '#a78bfa', light: '#7c3aed' },
  { label: 'Bio-Inspired Optimizers', dark: '#fb923c', light: '#ea580c' },
  { label: 'Industrial AI Systems', dark: '#e879f9', light: '#c026d3' },
  { label: 'Sensor Fusion & Anomaly Detection', dark: '#34d399', light: '#059669' },
  { label: 'Physics-ML Hybrid Systems', dark: '#818cf8', light: '#4f46e5' },
  { label: 'Predictive Maintenance', dark: '#4ade80', light: '#16a34a' },
];

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildPhilosophy(themeName) {
  const th = THEMES[themeName];
  const id = `phil-${themeName}`;
  const W = 900;
  const H = 568;

  const titleText = 'PHILOSOPHY';
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, 22, { kerning: true }));
  const titleX = Math.round((W - titleW) / 2);
  const titlePath = fontBold.getPath(titleText, titleX, 46, 22, { kerning: true }).toPathData(2);

  // Synaptic constellation background paths + moving pulse packets
  const synapsePaths = [
    'M 40,95 C 220,65 340,145 450,120 C 560,95 690,155 860,105',
    'M 60,240 C 210,270 320,210 450,245 C 590,280 710,215 845,250',
    'M 80,350 C 260,330 410,375 560,340 C 700,310 780,360 850,345',
    'M 180,80 L 450,245 L 720,90',
  ];
  const synapsesMarkup = synapsePaths.map((d, i) => {
    const dur = (6 + i * 1.4).toFixed(1);
    const col = [th.accent, th.accent2, th.accent3, th.accent4][i];
    return `  <path id="${id}-syn-${i}" d="${d}" fill="none" stroke="${th.synapse}" stroke-width="1.2" stroke-dasharray="4 6"/>
  <circle r="2.6" fill="${col}" opacity="0.85">
    <animateMotion dur="${dur}s" repeatCount="indefinite"><mpath href="#${id}-syn-${i}"/></animateMotion>
  </circle>`;
  }).join('\n');

  // 2x2 Quote Cards
  const cardW = 418;
  const cardH = 112;
  const gapX = 16;
  const gapY = 14;
  const startX = 24;
  const startY = 82;

  const cardsMarkup = QUOTES.map((q, idx) => {
    const colIdx = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const cx = startX + colIdx * (cardW + gapX);
    const cy = startY + rowIdx * (cardH + gapY);
    const cColor = th[q.colorKey];
    const begin = (idx * 0.8).toFixed(2);

    const linesMarkup = q.lines.map((line, lIdx) => {
      const ly = cy + 48 + lIdx * 18;
      const escaped = escapeXml(line);
      if (escaped.includes('thinks.')) {
        const [before, after] = escaped.split('thinks.');
        return `    <text x="${cx + 18}" y="${ly}" font-family="${SANS}" font-size="13.5" font-style="italic" fill="${th.body}">${before}<tspan font-weight="700" fill="${cColor}">thinks.</tspan>${after}</text>`;
      }
      return `    <text x="${cx + 18}" y="${ly}" font-family="${SANS}" font-size="13.5" font-style="italic" fill="${th.body}">${escaped}</text>`;
    }).join('\n');

    return `  <g>
    <rect x="${cx}" y="${cy}" width="${cardW}" height="${cardH}" rx="12" fill="url(#${id}-card)" stroke="${th.cardBdr}" stroke-width="1"/>
    <rect x="${cx}" y="${cy + 14}" width="3" height="${cardH - 28}" rx="1.5" fill="${cColor}">
      <animate attributeName="opacity" values="0.45;1;0.45" dur="3.2s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
    <rect x="${cx + 16}" y="${cy + 11}" width="166" height="19" rx="9.5" fill="${hexToRgba(cColor, 0.14)}" stroke="${hexToRgba(cColor, 0.40)}" stroke-width="0.8"/>
    <text x="${cx + 26}" y="${cy + 23.5}" font-family="${MONO}" font-size="9" font-weight="700" letter-spacing="0.5" fill="${cColor}">${escapeXml(q.tag)}</text>
    ${lucideGlyph(q.icon, 16, cx + cardW - 30, cy + 12, cColor, `${id}-q${idx}`)}
${linesMarkup}
    <text x="${cx + cardW - 16}" y="${cy + cardH - 12}" text-anchor="end" font-family="${MONO}" font-size="10" font-weight="600" fill="${th.muted}">${escapeXml(q.author)}</text>
  </g>`;
  }).join('\n');

  // Collaboration Header
  const collabY = 342;
  const collabLabel = 'OPEN TO COLLABORATE ON';
  const collabW = Math.ceil(fontBold.getAdvanceWidth(collabLabel, 15, { kerning: true }));
  const collabX = Math.round((W - collabW) / 2);
  const collabPath = fontBold.getPath(collabLabel, collabX + 12, collabY, 15, { kerning: true }).toPathData(2);

  // Layout 16 pills across balanced centered rows
  const charW = 6.6;
  const padX = 24;
  const pillH = 26;
  const pillGapX = 8;
  const pillGapY = 10;
  const maxRowW = W - 64;

  const pillItems = TOPICS.map((t) => ({
    ...t,
    w: Math.round(t.label.length * charW + padX),
    color: themeName === 'dark' ? t.dark : t.light,
  }));

  const rows = [];
  let currentRow = [];
  let currentW = 0;
  for (const item of pillItems) {
    const nextW = currentRow.length === 0 ? item.w : currentW + pillGapX + item.w;
    if (nextW > maxRowW && currentRow.length > 0) {
      rows.push({ items: currentRow, width: currentW });
      currentRow = [item];
      currentW = item.w;
    } else {
      currentRow.push(item);
      currentW = nextW;
    }
  }
  if (currentRow.length > 0) rows.push({ items: currentRow, width: currentW });

  const pillsStartY = 364;
  let pillIdx = 0;
  const pillsMarkup = rows.map((row, rIdx) => {
    let px = Math.round((W - row.width) / 2);
    const py = pillsStartY + rIdx * (pillH + pillGapY);
    return row.items.map((item) => {
      const begin = ((pillIdx++ * 0.22) % 3.6).toFixed(2);
      const bg = hexToRgba(item.color, th.pillBgAlpha);
      const bdr = hexToRgba(item.color, th.pillBdrAlpha);
      const el = `  <g>
    <rect x="${px}" y="${py}" width="${item.w}" height="${pillH}" rx="13" fill="${bg}" stroke="${bdr}" stroke-width="1">
      <animate attributeName="stroke-opacity" values="0.45;1;0.45" dur="3.6s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
    <circle cx="${px + 11}" cy="${py + pillH / 2}" r="2.6" fill="${item.color}">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="3.6s" begin="${begin}s" repeatCount="indefinite"/>
    </circle>
    <text x="${px + 19}" y="${py + 16.5}" font-family="${MONO}" font-size="10.5" font-weight="600" fill="${th.title}">${escapeXml(item.label)}</text>
  </g>`;
      px += item.w + pillGapX;
      return el;
    }).join('\n');
  }).join('\n');

  // Closing CTA Bar
  const ctaY = 502;
  const ctaH = 44;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Philosophy &amp; Open to Collaborate On — Akash S</title>
  <desc>Engineering philosophy quotes and 16 frontier AI collaboration domains</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bgTop}"/>
      <stop offset="100%" stop-color="${th.bgBot}"/>
    </linearGradient>
    <linearGradient id="${id}-card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.cardTop}"/>
      <stop offset="100%" stop-color="${th.cardBot}"/>
    </linearGradient>
    <linearGradient id="${id}-shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.title}" stop-opacity="1"/>
      <stop offset="45%" stop-color="${th.accent}" stop-opacity="1"/>
      <stop offset="55%" stop-color="${th.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${th.title}" stop-opacity="1"/>
      <animate attributeName="x1" values="-100%;100%" dur="4.2s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="0%;200%" dur="4.2s" repeatCount="indefinite"/>
    </linearGradient>
  </defs>

  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="url(#${id}-bg)"/>
  <g class="accent-cycle">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="none" stroke="${th.bdr}" stroke-width="1.3"/>
    <path d="M 16,1 L 1,1 L 1,16 M ${W - 16},1 L ${W - 1},1 L ${W - 1},16 M 1,${H - 16} L 1,${H - 1} L 16,${H - 1} M ${W - 1},${H - 16} L ${W - 1},${H - 1} L ${W - 16},${H - 1}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- Synaptic constellation layer -->
${synapsesMarkup}

  <!-- Header -->
  <g class="accent-cycle">
    ${lucideGlyph('sparkles', 20, titleX - 28, 28, th.accent, `${id}-hdr`)}
  </g>
  <path d="${titlePath}" fill="url(#${id}-shimmer)"/>
  <rect x="${titleX + titleW + 6}" y="28" width="2.5" height="20" rx="1.2" fill="${th.accent}" class="accent-cycle">
    <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
  <line x1="24" y1="64" x2="${W - 24}" y2="64" stroke="${th.hairline}" stroke-width="1"/>

  <!-- 2x2 Philosophy Cards -->
${cardsMarkup}

  <!-- Bridge Divider -->
  <line x1="24" y1="322" x2="${W - 24}" y2="322" stroke="${th.hairline}" stroke-width="1"/>
  <g class="accent-cycle">
    ${lucideGlyph('flame', 16, collabX - 14, collabY - 13, th.accent, `${id}-flame`)}
  </g>
  <path d="${collabPath}" fill="${th.title}"/>

  <!-- 16 Collaboration Domain Pills -->
${pillsMarkup}

  <!-- Closing CTA Banner -->
  <rect x="24" y="${ctaY}" width="${W - 48}" height="${ctaH}" rx="12" fill="url(#${id}-card)" stroke="${th.cardBdr}" stroke-width="1"/>
  <circle cx="46" cy="${ctaY + ctaH / 2}" r="4" fill="${th.accent3}">
    <animate attributeName="opacity" values="0.35;1;0.35" dur="1.8s" repeatCount="indefinite"/>
  </circle>
  <text x="${W / 2}" y="${ctaY + 26.5}" text-anchor="middle" font-family="${SANS}" font-size="14.5" font-style="italic" fill="${th.body}">
    If you're building something at the frontier of applied AI — <tspan font-weight="700" font-style="normal" fill="${th.accent}" class="accent-cycle">let's talk.</tspan>
  </text>
</svg>\n`;
}

for (const theme of ['dark', 'light']) {
  const outPath = path.join(OUT_DIR, `philosophy-${theme}.svg`);
  fs.writeFileSync(outPath, buildPhilosophy(theme), 'utf8');
  console.log(`philosophy-${theme}.svg: ${fs.statSync(outPath).size} bytes`);
}
