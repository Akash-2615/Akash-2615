/**
 * build_projects.mjs — Generates 8 individual Featured Project card SVGs (dark & light themes)
 * plus the CAPS typing+shimmer FEATURED PROJECTS header SVG.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import skillIconsJson from '@iconify-json/skill-icons/icons.json' with { type: 'json' };
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import deviconJson from '@iconify-json/devicon/icons.json' with { type: 'json' };
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { heartbeatFilterDef, heartbeatStrokeMarkup } from './lib/matrix.mjs';
import { buildDiamondHeaderSvg } from './lib/diamond_header.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'projects');
const VENDOR_DIR = path.join(__dirname, 'vendor-icons');

fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "'Times New Roman',Times,Georgia,serif";
const LUCIDE_COLOR = '#a5a0f8';

const fontBoldBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const fontBold = opentype.parse(fontBoldBuf.buffer.slice(fontBoldBuf.byteOffset, fontBoldBuf.byteOffset + fontBoldBuf.byteLength));
const fontRegBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman.ttf');
const fontReg = opentype.parse(fontRegBuf.buffer.slice(fontRegBuf.byteOffset, fontRegBuf.byteOffset + fontRegBuf.byteLength));

const THEMES = {
  dark: {
    surfTop: '#131a24',
    surfBot: '#0e131b',
    panelBg: '#101620',
    panelBdr: 'rgba(255,255,255,0.12)',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    hi: 'rgba(255,255,255,0.07)',
    title: '#e6edf3',
    desc: '#9aa4b2',
    label: '#e2e8f0',
    accent: '#58b6ff',
    badgeBg: 'rgba(88,182,255,0.12)',
    badgeBdr: 'rgba(88,182,255,0.42)',
    gold: '#f59e0b',
    goldBg: 'rgba(245,158,11,0.14)',
    goldBdr: 'rgba(245,158,11,0.45)',
    pillBg: 'rgba(255,255,255,0.04)',
    pillBdr: 'rgba(255,255,255,0.12)',
    hairline: 'rgba(255,255,255,0.10)',
  },
  light: {
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    panelBg: '#f8fafc',
    panelBdr: 'rgba(31,35,40,0.12)',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    hi: 'rgba(255,255,255,0.9)',
    title: '#1f2328',
    desc: '#59636e',
    label: '#1f2328',
    accent: '#0969da',
    badgeBg: 'rgba(9,105,218,0.08)',
    badgeBdr: 'rgba(9,105,218,0.35)',
    gold: '#b45309',
    goldBg: 'rgba(245,158,11,0.12)',
    goldBdr: 'rgba(180,83,9,0.35)',
    pillBg: 'rgba(31,35,40,0.03)',
    pillBdr: 'rgba(31,35,40,0.12)',
    hairline: 'rgba(31,35,40,0.10)',
  },
};

export const FEATURED_PROJECTS = [
  {
    num: '01',
    slug: 'vyron',
    name: 'VYRON: Intelligent Face Tracker',
    category: 'Computer Vision',
    badge: null,
    desc: 'Real-time visitor counter, one ENTRY/EXIT per visit via 2-step ArcFace re-ID.',
    repo: 'https://github.com/Akash-2615/VYRON',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'React', icon: 'sk:react-dark' },
      { name: 'YOLOv8', icon: 'si:yolo', color: '#4C6FFF' },
      { name: 'OpenCV', icon: 'sk:opencv-dark' },
      { name: 'PostgreSQL', icon: 'sk:postgresql-dark' },
    ],
  },
  {
    num: '02',
    slug: 'architectai',
    name: 'ArchitectAI',
    category: 'Agentic AI',
    badge: null,
    desc: '19-agent architecture debate engine: architects propose, devil\'s advocate critiques, analysts score cost/carbon/ML-readiness, agents cross-vote, final PDF/DOCX.',
    repo: 'https://github.com/Akash-2615/Architect-AI',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'React', icon: 'sk:react-dark' },
      { name: 'TypeScript', icon: 'sk:typescript' },
      { name: 'Claude', icon: 'si:claude', color: '#D97757' },
      { name: 'PostgreSQL', icon: 'sk:postgresql-dark' },
      { name: 'Docker', icon: 'sk:docker' },
    ],
  },
  {
    num: '03',
    slug: 'sentinex',
    name: 'SENTINEX AI',
    category: 'Industrial / Physics-ML',
    badge: { text: 'Caterpillar Top 10', tone: 'gold' },
    desc: 'Diesel engine leak detection, 42-sensor telemetry, physics-informed features, XGBoost/RF/NN, SHAP, digital twin.',
    repo: 'https://github.com/Akash-2615/SENTINEX-DIESEL-ENGINE-LEAK-DETECTION-SYSTEM',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'React', icon: 'sk:react-dark' },
      { name: 'XGBoost', icon: 'vendor:xgboost.svg' },
      { name: 'SHAP', icon: 'lu:chart-pie' },
      { name: 'AWS', icon: 'sk:aws-dark' },
      { name: 'Supabase', icon: 'sk:supabase-dark' },
    ],
  },
  {
    num: '04',
    slug: 'finsuite',
    name: 'Forensic Financial Suite',
    category: 'RAG & FinTech',
    badge: null,
    desc: 'Longitudinal SEC-filing auditor, dual-lane prose/table embeddings, Cohere Rerank, promise-vs-delivery divergence.',
    repo: 'https://github.com/Akash-2615/Forensic_Financial_Suite',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'LangChain', icon: 'si:langchain', color: '#7FC8FF' },
      { name: 'Qdrant', icon: 'si:qdrant', color: '#DC244C' },
      { name: 'Redis', icon: 'sk:redis-dark' },
      { name: 'Celery', icon: 'si:celery', color: '#37B24D' },
      { name: 'PostgreSQL', icon: 'sk:postgresql-dark' },
    ],
  },
  {
    num: '05',
    slug: 'oran-5g',
    name: '5G O-RAN Federated DRL',
    category: 'Autonomous Networks & RL',
    badge: { text: 'Research', tone: 'accent' },
    desc: 'Multi-agent federated DRL on Near-RT RIC xApps, PRB/power allocation across eMBB/URLLC/mMTC, 10 ms TTI.',
    repo: 'https://github.com/Akash-2615/O-RAN_ARCHITECTURE',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'Three.js', icon: 'si:threedotjs', color: '#94A3B8' },
      { name: 'SHAP', icon: 'lu:chart-pie' },
    ],
  },
  {
    num: '06',
    slug: 'sagin-6g',
    name: '6G SAGIN AI Command Center',
    category: 'Autonomous Networks & RL',
    badge: { text: 'Research', tone: 'accent' },
    desc: '6G digital twin (LEO/HAP/ground), CNN-Transformer, GA-NAS, MAML, SAC slicing, PSO+JPTA.',
    repo: 'https://github.com/Akash-2615/6G-SAGIN-AI-Synergistic-optimisation-',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'WebGL', icon: 'si:webgl', color: '#990000' },
    ],
  },
  {
    num: '07',
    slug: 'got',
    name: 'Graph of Thoughts',
    category: 'Agentic AI',
    badge: null,
    desc: 'LLM reasoning as a live DAG, scored thoughts, multi-parent merges.',
    repo: 'https://github.com/Akash-2615/Graph-of-Thoughts',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'React 19', icon: 'sk:react-dark' },
      { name: 'React Flow', icon: 'lu:git-branch' },
      { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036' },
    ],
  },
  {
    num: '08',
    slug: 'liquid-nn',
    name: 'Liquid Neural Networks',
    category: 'Deep Learning & Time-Series',
    badge: null,
    desc: 'Neural ODE HVAC temperature forecasting 30 min ahead, 97.61% R².',
    repo: 'https://github.com/Akash-2615/Liquid_Neural_Networks-Temperature_Forecasting',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'torchdiffeq', icon: 'lu:activity' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'React', icon: 'sk:react-dark' },
    ],
  },
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function namespaceIds(svgBody, prefix) {
  const ids = new Set();
  for (const m of svgBody.matchAll(/\bid=["']([^"']+)["']/g)) ids.add(m[1]);
  let out = svgBody;
  for (const id of ids) {
    const safe = `${prefix}-${id}`;
    out = out.replace(new RegExp(`\\bid=(["'])${escapeRegExp(id)}\\1`, 'g'), `id="${safe}"`);
    out = out.replace(new RegExp(`url\\(#${escapeRegExp(id)}\\)`, 'g'), `url(#${safe})`);
    out = out.replace(new RegExp(`href=(["'])#${escapeRegExp(id)}\\1`, 'g'), `href="#${safe}"`);
  }
  return out;
}

function extractSvgParts(rawSvg) {
  const vbMatch = rawSvg.match(/viewBox=["']([^"']+)["']/i);
  const wMatch = rawSvg.match(/\bwidth=["']([0-9.]+)/i);
  const hMatch = rawSvg.match(/\bheight=["']([0-9.]+)/i);
  const viewBox = vbMatch ? vbMatch[1] : `0 0 ${wMatch ? wMatch[1] : 24} ${hMatch ? hMatch[1] : 24}`;
  let inner = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/\sxmlns(?::xlink)?=["'][^"']*["']/gi, '')
    .replace(/\bxlink:href=/gi, 'href=')
    .replace(/(\d+\.\d)\d+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return { viewBox, inner };
}

function renderIcon(item, size, x, y, prefix) {
  const spec = item.icon;
  const slug = `${prefix}-${slugify(item.name)}`;

  if (spec.startsWith('sk:')) {
    const data = getIconData(skillIconsJson, spec.slice(3));
    if (data) {
      const rendered = iconToSVG(data, { height: size });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/<rect[^>]*fill="#242938"[^>]*\/?>/gi, '');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 256} ${data.height || 256}`;
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}">${body}</svg>`;
    }
  }

  if (spec.startsWith('si:')) {
    const data = getIconData(simpleIconsJson, spec.slice(3));
    if (data) {
      const col = item.color || '#e2e8f0';
      const rendered = iconToSVG(data, { height: size });
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 24} ${data.height || 24}`;
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/currentColor/g, col);
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}" fill="${col}">${body}</svg>`;
    }
  }

  if (spec.startsWith('lu:')) {
    const data = getIconData(lucideJson, spec.slice(3));
    if (data) {
      const rendered = iconToSVG(data, { height: size });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/currentColor/g, LUCIDE_COLOR);
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${LUCIDE_COLOR}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    }
  }

  if (spec.startsWith('vendor:')) {
    const raw = fs.readFileSync(path.join(VENDOR_DIR, spec.slice(7)), 'utf8');
    let { viewBox, inner } = extractSvgParts(raw);
    if (item.color) {
      inner = inner
        .replace(/fill=["']#000(?:000)?["']/gi, `fill="${item.color}"`)
        .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${item.color}"`)
        .replace(/fill=["']#231F20["']/gi, `fill="${item.color}"`)
        .replace(/currentColor/g, item.color);
    }
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet">${namespaceIds(inner, slug)}</svg>`;
  }

  const fb = getIconData(lucideJson, 'code-2');
  const rendered = iconToSVG(fb, { height: size });
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${LUCIDE_COLOR}" stroke-width="1.8">${replaceIDs(rendered.body, slug)}</svg>`;
}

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

function buildProjectsHeader(themeName) {
  return buildDiamondHeaderSvg({
    titleText: 'FEATURED PROJECTS',
    font: fontBold,
    themeName,
    idPrefix: 'prh',
    W: 900,
    H: 78,
    outerPanelTop: true,
  });
}

function buildProjectsFooter(themeName) {
  const th = THEMES[themeName];
  const id = `pf-${themeName}`;
  const W = 900;
  const H = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Featured Projects Panel Footer</title>
  <desc>Ambient wave footer for Featured Projects panel</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 0 L 1 26 A 17 17 0 0 0 18 43 L ${W - 18} 43 A 17 17 0 0 0 ${W - 1} 26 L ${W - 1} 0 Z"/></clipPath>
    ${heartbeatFilterDef(`${id}-hbf`)}
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 0 L 0.5 26 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 26 L ${W - 0.5} 0 Z" fill="${th.panelBg}"/>
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 22 Q 120 2 360 22 T 840 22 T 1320 22" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 30 Q 140 12 400 30 T 920 30 T 1440 30" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.10">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>
    <path d="M 0.5 0 L 0.5 26 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 26 L ${W - 0.5} 0" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
    ${heartbeatStrokeMarkup(`M 1 0 L 1 26 A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} 26 L ${W - 1} 0`, th.accent, `${id}-hbf`)}
  </g>
</svg>\n`;
}

function wrapWords(font, text, size, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (font.getAdvanceWidth(cand, size, { kerning: true }) <= maxW) {
      cur = cand;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function buildProjectCard(proj, idx, themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `pj-${proj.slug}-${themeName}`;
  const W = 450;
  const H = 276;
  const col = idx % 2;
  const cardW = 423;
  const cardH = 264;
  const cx = col === 0 ? 20 : 7;
  const cy = 6;
  const padX = 16;
  const innerW = cardW - padX * 2;

  const numStr = `${proj.num} · `;
  const titleText = proj.name.toUpperCase();
  const titleSize = 15;
  const numW = Math.ceil(fontBold.getAdvanceWidth(numStr, titleSize, { kerning: true }));
  const nameW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const totalTitleW = numW + nameW;
  const titleEndX = cx + padX + totalTitleW + 3;
  const numPath = fontBold.getPath(numStr, cx + padX, cy + 31, titleSize, { kerning: true }).toPathData(2);
  const namePath = fontBold.getPath(titleText, cx + padX + numW, cy + 31, titleSize, { kerning: true }).toPathData(2);

  let tagX = cx + padX;
  const catTextW = Math.ceil(fontBold.getAdvanceWidth(proj.category, 10, { kerning: true }));
  const catPillW = catTextW + 16;
  const catPill = `    <rect x="${tagX}" y="${cy + 42}" width="${catPillW}" height="20" rx="10" fill="${th.badgeBg}" stroke="${th.badgeBdr}" stroke-width="1"/>
    <text x="${tagX + catPillW / 2}" y="${cy + 55}" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" fill="${th.accent}">${esc(proj.category)}</text>`;
  tagX += catPillW + 6;

  let awardPill = '';
  if (proj.badge) {
    const isGold = proj.badge.tone === 'gold';
    const bFill = isGold ? th.goldBg : th.badgeBg;
    const bStroke = isGold ? th.goldBdr : th.badgeBdr;
    const bTxt = isGold ? th.gold : th.accent;
    const bW = Math.ceil(fontBold.getAdvanceWidth(proj.badge.text, 10, { kerning: true })) + 16;
    awardPill = `\n    <rect x="${tagX}" y="${cy + 42}" width="${bW}" height="20" rx="10" fill="${bFill}" stroke="${bStroke}" stroke-width="1"/>
    <text x="${tagX + bW / 2}" y="${cy + 55}" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" fill="${bTxt}">${esc(proj.badge.text)}</text>`;
  }

  const btnW = 78;
  const btnH = 21;
  const btnX = cx + cardW - padX - btnW;
  const btnY = cy + 41.5;
  const cta = `    <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="10.5" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>
    <text x="${btnX + 10}" y="${btnY + 14}" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.accent}">GitHub</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${btnX + 54} ${btnY + 10.5}h10m-3.5-3.5 3.5 3.5-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;

  const descSize = 14.5;
  const descLineH = 19.5;
  const descLines = wrapWords(fontBold, proj.desc, descSize, innerW).slice(0, 4);
  const blockSpan = (descLines.length - 1) * descLineH;
  const descBaseY = Math.round(cy + 114 - blockSpan / 2);
  const descPaths = descLines
    .map((ln, lIdx) => {
      const lw = Math.ceil(fontBold.getAdvanceWidth(ln, descSize, { kerning: true }));
      const lx = Math.round(cx + (cardW - lw) / 2);
      return fontBold.getPath(ln, lx, descBaseY + lIdx * descLineH, descSize, { kerning: true }).toPathData(2);
    })
    .map((d) => `    <path d="${d}" fill="${th.label}"/>`)
    .join('\n');

  const pillH = 27;
  const iconSize = 16;
  const gapX = 6;
  const gapY = 6;
  const stackRows = [[]];
  let curRowW = 0;
  for (const tech of proj.stack) {
    const tw = Math.ceil(fontBold.getAdvanceWidth(tech.name, 10.5, { kerning: true }));
    const pw = 7 + iconSize + 5 + tw + 9;
    const addW = stackRows[stackRows.length - 1].length === 0 ? pw : pw + gapX;
    if (curRowW + addW > innerW && stackRows[stackRows.length - 1].length > 0) {
      stackRows.push([{ tech, pw }]);
      curRowW = pw;
    } else {
      stackRows[stackRows.length - 1].push({ tech, pw });
      curRowW += addW;
    }
  }

  const stackStartY = cy + 174;
  const stackMarkup = stackRows
    .map((row, rIdx) => {
      const totalRowW = row.reduce((s, item) => s + item.pw, 0) + (row.length - 1) * gapX;
      let sx = Math.round(cx + (cardW - totalRowW) / 2);
      const py = stackStartY + rIdx * (pillH + gapY);
      return row
        .map(({ tech, pw }) => {
          const px = sx;
          sx += pw + gapX;
          const iconSvg = renderIcon(tech, iconSize, px + 7, py + 5.5, id);
          return `  <rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="8" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
  ${iconSvg}
  <text x="${px + 7 + iconSize + 5}" y="${py + 17}" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.label}">${esc(tech.name)}</text>`;
        })
        .join('\n');
    })
    .join('\n');

  const outerEdge =
    col === 0
      ? `    <line x1="0.5" y1="0" x2="0.5" y2="${H}" stroke="${th.panelBdr}" stroke-width="1"/>\n    ${heartbeatStrokeMarkup(`x1="1" y1="0" x2="1" y2="${H}"`, th.accent, `${id}-bglow`, { isLine: true })}`
      : `    <line x1="${W - 0.5}" y1="0" x2="${W - 0.5}" y2="${H}" stroke="${th.panelBdr}" stroke-width="1"/>\n    ${heartbeatStrokeMarkup(`x1="${W - 1}" y1="0" x2="${W - 1}" y2="${H}"`, th.accent, `${id}-bglow`, { isLine: true })}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(proj.num)} · ${esc(proj.name)}</title>
  <desc>${esc(proj.desc)} — Stack: ${esc(proj.stack.map((t) => t.name).join(', '))}</desc>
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
    <radialGradient id="${id}-glow" cx="92%" cy="15%" r="45%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.08' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-bglow" x="-4%" y="-6%" width="108%" height="112%">
      <feGaussianBlur stdDeviation="2.5"/>
    </filter>
    <clipPath id="${id}-tclip"><rect x="${cx + padX - 1}" y="${cy + 12}" width="${totalTitleW + 4}" height="26">
      <animate attributeName="width" values="0;${totalTitleW + 4};${totalTitleW + 4};0" keyTimes="0;0.12;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-tshim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${cx + padX - 160} 0;${titleEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${th.panelBg}"/>
${outerEdge}
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="url(#${id}-glow)"/>
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="none" stroke="${th.accent}" stroke-width="4" filter="url(#${id}-bglow)" opacity="0.14">
      <animate attributeName="opacity" values="0.14;0.72;0.20;0.58;0.14;0.14" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s" begin="${(idx * 0.45).toFixed(2)}s" repeatCount="indefinite"/>
    </rect>
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="none" stroke="${th.accent}" stroke-width="2" opacity="0.28">
      <animate attributeName="opacity" values="0.28;0.94;0.36;0.84;0.28;0.28" keyTimes="0;0.10;0.20;0.30;0.45;1" dur="3.2s" begin="${(idx * 0.45).toFixed(2)}s" repeatCount="indefinite"/>
    </rect>
    <line x1="${cx + 14}" y1="${cy + 1.5}" x2="${cx + cardW - 14}" y2="${cy + 1.5}" stroke="${th.hi}" stroke-width="1"/>
    <g clip-path="url(#${id}-tclip)">
      <path d="${numPath}" fill="${th.accent}"/>
      <path d="${namePath}" fill="url(#${id}-tshim)"/>
    </g>
    <rect x="${titleEndX}" y="${cy + 17}" width="1.8" height="16" rx="0.9" fill="${th.accent}">
      <animate attributeName="x" values="${cx + padX};${titleEndX};${titleEndX};${cx + padX}" keyTimes="0;0.12;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
${catPill}${awardPill}
${cta}
${descPaths}
    <line x1="${cx + padX}" y1="${cy + 160}" x2="${cx + cardW - padX}" y2="${cy + 160}" stroke="${th.hairline}" stroke-width="1"/>
  </g>
${stackMarkup}
</svg>\n`;
}

export const MORE_PROJECTS = [
  {
    num: '09',
    slug: 'nebula-mail',
    name: 'Nebula Mail',
    category: 'Agentic AI',
    badge: null,
    desc: 'Local-first AI Gmail client with tool-calling assistant, human confirmation before send & voice input.',
    repo: 'https://github.com/Akash-2615/nebula-mail',
    stack: [
      { name: 'TypeScript', icon: 'sk:typescript' },
      { name: 'Next.js', icon: 'sk:nextjs-dark' },
      { name: 'Prisma', icon: 'sk:prisma' },
      { name: 'SQLite', icon: 'sk:sqlite' },
      { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036' },
    ],
  },
  {
    num: '10',
    slug: 'secure-rag',
    name: 'Secure RAG Agent',
    category: 'RAG & AI Security',
    badge: { text: 'Research', tone: 'accent' },
    desc: 'Indirect prompt-injection defense using XML escaping, deterministic tool-call policy & audit logs.',
    repo: 'https://github.com/Akash-2615/SECURE-RAG-AGENT',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'ChromaDB', icon: 'vendor:chroma.svg' },
      { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036' },
    ],
  },
  {
    num: '11',
    slug: 'cineguard',
    name: 'CineGuard AI',
    category: 'Computer Vision',
    badge: null,
    desc: 'In-theatre phone-recording detection via YOLOv8 Pose, temporal heuristics, MJPEG & WebSocket alerts.',
    repo: 'https://github.com/Akash-2615/cineguard-ai',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'YOLOv8', icon: 'si:yolo', color: '#4C6FFF' },
      { name: 'OpenCV', icon: 'sk:opencv-dark' },
      { name: 'Docker', icon: 'sk:docker' },
    ],
  },
  {
    num: '12',
    slug: 'diffpool',
    name: 'DiffPool-3D-Lens',
    category: 'Graph Neural Networks',
    badge: null,
    desc: 'Differentiable pooling for hierarchical graph classification with interactive 3D graph visualization.',
    repo: 'https://github.com/Akash-2615/DiffPool-3D-Lens',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'PyG', icon: 'lu:network' },
      { name: 'NetworkX', icon: 'lu:share-2' },
    ],
  },
  {
    num: '13',
    slug: 'credisense',
    name: 'CrediSense AI',
    category: 'Explainable ML & FinTech',
    badge: { text: 'HackRush 1st', tone: 'gold' },
    desc: 'Credit risk scoring with SHAP/LIME explainability & GenAI financial advisory (HackRush 2025 winner).',
    repo: 'https://github.com/Akash-2615/CREDIT_RISK_PREDICTION',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'scikit-learn', icon: 'si:scikitlearn', color: '#F7931E' },
      { name: 'FastAPI', icon: 'sk:fastapi' },
      { name: 'Streamlit', icon: 'si:streamlit', color: '#FF4B4B' },
      { name: 'OpenAI', icon: 'si:openai', color: '#F8FAFC' },
    ],
  },
  {
    num: '14',
    slug: 'deepfake',
    name: 'Deepfake Detector',
    category: 'Computer Vision',
    badge: null,
    desc: '3D CNN + ResNet + BiLSTM video forensics pipeline with Gemini-powered forensic explanations.',
    repo: 'https://github.com/Akash-2615/Deep_Fake_Detector',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'OpenCV', icon: 'sk:opencv-dark' },
      { name: 'Streamlit', icon: 'si:streamlit', color: '#FF4B4B' },
      { name: 'Gemini', icon: 'si:googlegemini', color: '#8E75B2' },
    ],
  },
  {
    num: '15',
    slug: 'stepwise',
    name: 'Stepwise AI',
    category: 'Agentic AI',
    badge: null,
    desc: 'Goal decomposition and sequential execution autonomous agent planner.',
    repo: 'https://github.com/Akash-2615/Stepwise-AI-Agent-Planner-',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'LLM Agents', icon: 'lu:bot' },
    ],
  },
  {
    num: '16',
    slug: 'colorization',
    name: 'Image Colorization GAN',
    category: 'Generative Vision',
    badge: null,
    desc: 'CIE LAB colorization using ResNet34 Attention U-Net, PatchGAN & VGG16 perceptual loss.',
    repo: 'https://github.com/Akash-2615/Automatic_Image_Colourization',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'PyTorch', icon: 'sk:pytorch-dark' },
      { name: 'OpenCV', icon: 'sk:opencv-dark' },
      { name: 'Streamlit', icon: 'si:streamlit', color: '#FF4B4B' },
    ],
  },
  {
    num: '17',
    slug: 'parkinsons',
    name: "Parkinson's Speech AI",
    category: 'Healthcare AI',
    badge: null,
    desc: '40 MFCC + 66 telemetry features with CNN-LSTM across 5 Hoehn & Yahr stages + Gemini summaries.',
    repo: 'https://github.com/Akash-2615/Parkinson_Disease_prediction',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'TensorFlow', icon: 'sk:tensorflow-dark' },
      { name: 'Keras', icon: 'si:keras', color: '#D00000' },
      { name: 'Streamlit', icon: 'si:streamlit', color: '#FF4B4B' },
      { name: 'Gemini', icon: 'si:googlegemini', color: '#8E75B2' },
    ],
  },
  {
    num: '18',
    slug: 'gjo',
    name: 'Neural-Jackal-Optimizer (GJO)',
    category: 'Metaheuristics & ML',
    badge: null,
    desc: 'Golden Jackal Optimization for high-dimensional feature selection benchmarked against PSO & GA.',
    repo: 'https://github.com/Akash-2615/Neural-Jackal-Optimizer',
    stack: [
      { name: 'Python', icon: 'sk:python-dark' },
      { name: 'NumPy', icon: 'si:numpy', color: '#4DABCF' },
      { name: 'ML Pipelines', icon: 'lu:workflow' },
    ],
  },
];

function buildMoreProjectRow(proj, themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `mp-${proj.slug}-${themeName}`;
  const W = 290;
  const H = 228;
  const padX = 14;
  const innerW = W - padX * 2;

  const numStr = `${proj.num} · `;
  const titleText = proj.name.toUpperCase();
  const titleSize = 13.5;
  const numW = Math.ceil(fontBold.getAdvanceWidth(numStr, titleSize, { kerning: true }));
  const numPath = fontBold.getPath(numStr, padX, 27, titleSize, { kerning: true }).toPathData(2);
  const namePath = fontBold.getPath(titleText, padX + numW, 27, titleSize, { kerning: true }).toPathData(2);

  let tagX = padX;
  const catTextW = Math.ceil(fontBold.getAdvanceWidth(proj.category, 8.8, { kerning: true }));
  const catPillW = catTextW + 12;
  const catPill = `    <rect x="${tagX}" y="37" width="${catPillW}" height="19" rx="9.5" fill="${th.badgeBg}" stroke="${th.badgeBdr}" stroke-width="1"/>
    <text x="${tagX + catPillW / 2}" y="49.5" text-anchor="middle" font-family="${SANS}" font-size="8.8" font-weight="700" fill="${th.accent}">${esc(proj.category)}</text>`;
  tagX += catPillW + 4;

  let awardPill = '';
  if (proj.badge) {
    const isGold = proj.badge.tone === 'gold';
    const bFill = isGold ? th.goldBg : th.badgeBg;
    const bStroke = isGold ? th.goldBdr : th.badgeBdr;
    const bTxt = isGold ? th.gold : th.accent;
    const bW = Math.ceil(fontBold.getAdvanceWidth(proj.badge.text, 8.8, { kerning: true })) + 10;
    awardPill = `\n    <rect x="${tagX}" y="37" width="${bW}" height="19" rx="9.5" fill="${bFill}" stroke="${bStroke}" stroke-width="1"/>
    <text x="${tagX + bW / 2}" y="49.5" text-anchor="middle" font-family="${SANS}" font-size="8.8" font-weight="700" fill="${bTxt}">${esc(proj.badge.text)}</text>`;
  }

  // Compact right CTA pill
  const btnW = 58;
  const btnH = 19;
  const btnX = W - padX - btnW;
  const btnY = 37;
  const cta = `    <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="9.5" fill="none" stroke="${th.accent}" stroke-opacity="0.6" stroke-width="1"/>
    <text x="${btnX + 7}" y="${btnY + 12.5}" font-family="${SANS}" font-size="9" font-weight="700" fill="${th.accent}">GitHub</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${btnX + 41} ${btnY + 9.5}h8m-2.8-2.8 2.8 2.8-2.8 2.8" fill="none" stroke="${th.accent}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;

  // Centered bold description (up to 3 lines) between y=62 and y=136
  const descSize = 11.5;
  const descLineH = 16.5;
  const descLines = wrapWords(fontBold, proj.desc, descSize, innerW).slice(0, 3);
  const blockSpan = (descLines.length - 1) * descLineH;
  const descBaseY = Math.round(101 - blockSpan / 2);
  const descPaths = descLines
    .map((ln, idx) => {
      const lw = Math.ceil(fontBold.getAdvanceWidth(ln, descSize, { kerning: true }));
      const lx = Math.round((W - lw) / 2);
      return fontBold.getPath(ln, lx, descBaseY + idx * descLineH, descSize, { kerning: true }).toPathData(2);
    })
    .map((d) => `    <path d="${d}" fill="${th.label}"/>`)
    .join('\n');

  // Centered tech stack pills (up to 2 rows)
  const pillH = 24;
  const iconSize = 14;
  const gapX = 5;
  const gapY = 6;
  const stackRows = [[]];
  let curRowW = 0;
  for (const tech of proj.stack) {
    const tw = Math.ceil(fontBold.getAdvanceWidth(tech.name, 9.8, { kerning: true }));
    const pw = 6 + iconSize + 4 + tw + 7;
    const addW = stackRows[stackRows.length - 1].length === 0 ? pw : pw + gapX;
    if (curRowW + addW > innerW && stackRows[stackRows.length - 1].length > 0) {
      stackRows.push([{ tech, pw }]);
      curRowW = pw;
    } else {
      stackRows[stackRows.length - 1].push({ tech, pw });
      curRowW += addW;
    }
  }

  const stackStartY = 152;
  const stackMarkup = stackRows
    .map((row, rIdx) => {
      const totalRowW = row.reduce((s, item) => s + item.pw, 0) + (row.length - 1) * gapX;
      let sx = Math.round((W - totalRowW) / 2);
      const py = stackStartY + rIdx * (pillH + gapY);
      return row
        .map(({ tech, pw }) => {
          const px = sx;
          sx += pw + gapX;
          const iconSvg = renderIcon(tech, iconSize, px + 6, py + 5, id);
          return `  <rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="7" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
  ${iconSvg}
  <text x="${px + 6 + iconSize + 4}" y="${py + 15}" font-family="${SANS}" font-size="9.8" font-weight="700" fill="${th.label}">${esc(tech.name)}</text>`;
        })
        .join('\n');
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(proj.num)} · ${esc(proj.name)}</title>
  <desc>${esc(proj.desc)} — Stack: ${esc(proj.stack.map((t) => t.name).join(', '))}</desc>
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
    <radialGradient id="${id}-glow" cx="92%" cy="15%" r="45%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.08' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-bglow" x="-4%" y="-6%" width="108%" height="112%">
      <feGaussianBlur stdDeviation="2.5"/>
    </filter>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#${id}-glow)"/>
    <line x1="14" y1="1.5" x2="${W - 14}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <path d="${numPath}" fill="${th.accent}"/>
    <path d="${namePath}" fill="${th.title}"/>
${catPill}${awardPill}
${cta}
${descPaths}
    <line x1="${padX}" y1="140" x2="${W - padX}" y2="140" stroke="${th.hairline}" stroke-width="1"/>
  </g>
${stackMarkup}
</svg>\n`;
}

function buildFeaturedProjectsUnified(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `fp-${themeName}`;
  const W = 900;
  const headerH = 68;
  const cardW = 423;
  const cardH = 264;
  const colGap = 14;
  const rowGap = 12;
  const rowsCount = Math.ceil(FEATURED_PROJECTS.length / 2);
  const botPad = 20;
  const H = headerH + rowsCount * cardH + (rowsCount - 1) * rowGap + botPad;

  const titleText = 'FEATURED PROJECTS';
  const titleSize = 24;
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const titleStartX = Math.round(450 - titleW / 2);
  const titleEndX = titleStartX + titleW + 4;
  const titlePath = fontBold.getPath(titleText, titleStartX, 38, titleSize, { kerning: true }).toPathData(2);

  const subDefs = [];
  const cardsMarkup = FEATURED_PROJECTS.map((proj, pIdx) => {
    const row = Math.floor(pIdx / 2);
    const col = pIdx % 2;
    const cx = 20 + col * (cardW + colGap);
    const cy = headerH + row * (cardH + rowGap);
    const padX = 16;
    const innerW = cardW - padX * 2;
    const cid = `${id}-${proj.slug}`;

    const numStr = `${proj.num} · `;
    const cTitleText = proj.name.toUpperCase();
    const cTitleSize = 15;
    const numW = Math.ceil(fontBold.getAdvanceWidth(numStr, cTitleSize, { kerning: true }));
    const nameW = Math.ceil(fontBold.getAdvanceWidth(cTitleText, cTitleSize, { kerning: true }));
    const totalTitleW = numW + nameW;
    const cTitleEndX = cx + padX + totalTitleW + 3;
    const numPath = fontBold.getPath(numStr, cx + padX, cy + 31, cTitleSize, { kerning: true }).toPathData(2);
    const namePath = fontBold.getPath(cTitleText, cx + padX + numW, cy + 31, cTitleSize, { kerning: true }).toPathData(2);

    subDefs.push(`    <clipPath id="${cid}-tclip"><rect x="${cx + padX - 1}" y="${cy + 12}" width="${totalTitleW + 4}" height="26">
      <animate attributeName="width" values="0;${totalTitleW + 4};${totalTitleW + 4};0" keyTimes="0;0.12;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${cid}-tshim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${cx + padX - 160} 0;${cTitleEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>`);

    let tagX = cx + padX;
    const catTextW = Math.ceil(fontBold.getAdvanceWidth(proj.category, 10, { kerning: true }));
    const catPillW = catTextW + 16;
    const catPill = `    <rect x="${tagX}" y="${cy + 42}" width="${catPillW}" height="20" rx="10" fill="${th.badgeBg}" stroke="${th.badgeBdr}" stroke-width="1"/>
    <text x="${tagX + catPillW / 2}" y="${cy + 55}" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" fill="${th.accent}">${esc(proj.category)}</text>`;
    tagX += catPillW + 6;

    let awardPill = '';
    if (proj.badge) {
      const isGold = proj.badge.tone === 'gold';
      const bFill = isGold ? th.goldBg : th.badgeBg;
      const bStroke = isGold ? th.goldBdr : th.badgeBdr;
      const bTxt = isGold ? th.gold : th.accent;
      const bW = Math.ceil(fontBold.getAdvanceWidth(proj.badge.text, 10, { kerning: true })) + 16;
      awardPill = `\n    <rect x="${tagX}" y="${cy + 42}" width="${bW}" height="20" rx="10" fill="${bFill}" stroke="${bStroke}" stroke-width="1"/>
    <text x="${tagX + bW / 2}" y="${cy + 55}" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" fill="${bTxt}">${esc(proj.badge.text)}</text>`;
    }

    const btnW = 78;
    const btnH = 21;
    const btnX = cx + cardW - padX - btnW;
    const btnY = cy + 41.5;
    const cta = `    <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="10.5" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>
    <text x="${btnX + 10}" y="${btnY + 14}" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.accent}">GitHub</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${btnX + 54} ${btnY + 10.5}h10m-3.5-3.5 3.5 3.5-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;

    const descSize = 14.5;
    const descLineH = 19.5;
    const descLines = wrapWords(fontBold, proj.desc, descSize, innerW).slice(0, 4);
    const blockSpan = (descLines.length - 1) * descLineH;
    const descBaseY = Math.round(cy + 114 - blockSpan / 2);
    const descPaths = descLines
      .map((ln, idx) => {
        const lw = Math.ceil(fontBold.getAdvanceWidth(ln, descSize, { kerning: true }));
        const lx = Math.round(cx + (cardW - lw) / 2);
        return fontBold.getPath(ln, lx, descBaseY + idx * descLineH, descSize, { kerning: true }).toPathData(2);
      })
      .map((d) => `    <path d="${d}" fill="${th.label}"/>`)
      .join('\n');

    const pillH = 27;
    const iconSize = 16;
    const gapX = 6;
    const gapY = 6;
    const stackRows = [[]];
    let curRowW = 0;
    for (const tech of proj.stack) {
      const tw = Math.ceil(fontBold.getAdvanceWidth(tech.name, 10.5, { kerning: true }));
      const pw = 7 + iconSize + 5 + tw + 9;
      const addW = stackRows[stackRows.length - 1].length === 0 ? pw : pw + gapX;
      if (curRowW + addW > innerW && stackRows[stackRows.length - 1].length > 0) {
        stackRows.push([{ tech, pw }]);
        curRowW = pw;
      } else {
        stackRows[stackRows.length - 1].push({ tech, pw });
        curRowW += addW;
      }
    }

    const stackStartY = cy + 174;
    const stackMarkup = stackRows
      .map((r, rIdx) => {
        const totalRowW = r.reduce((s, item) => s + item.pw, 0) + (r.length - 1) * gapX;
        let sx = Math.round(cx + (cardW - totalRowW) / 2);
        const py = stackStartY + rIdx * (pillH + gapY);
        return r
          .map(({ tech, pw }) => {
            const px = sx;
            sx += pw + gapX;
            const iconSvg = renderIcon(tech, iconSize, px + 7, py + 5.5, cid);
            return `  <rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="8" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
  ${iconSvg}
  <text x="${px + 7 + iconSize + 5}" y="${py + 17}" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.label}">${esc(tech.name)}</text>`;
          })
          .join('\n');
      })
      .join('\n');

    return `  <g class="accent-cycle">
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="${th.surfTop}" fill-opacity="0.78" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <line x1="${cx + 14}" y1="${cy + 1.5}" x2="${cx + cardW - 14}" y2="${cy + 1.5}" stroke="${th.hi}" stroke-width="1"/>
    <g clip-path="url(#${cid}-tclip)">
      <path d="${numPath}" fill="${th.accent}"/>
      <path d="${namePath}" fill="url(#${cid}-tshim)"/>
    </g>
    <rect x="${cTitleEndX}" y="${cy + 17}" width="1.8" height="16" rx="0.9" fill="${th.accent}">
      <animate attributeName="x" values="${cx + padX};${cTitleEndX};${cTitleEndX};${cx + padX}" keyTimes="0;0.12;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
${catPill}${awardPill}
${cta}
${descPaths}
    <line x1="${cx + padX}" y1="${cy + 160}" x2="${cx + cardW - padX}" y2="${cy + 160}" stroke="${th.hairline}" stroke-width="1"/>
  </g>
${stackMarkup}`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>FEATURED PROJECTS</title>
  <desc>8 Featured AI/ML Projects: ${esc(FEATURED_PROJECTS.map((p) => p.name).join(', '))}</desc>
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
    <radialGradient id="${id}-glow" cx="88%" cy="8%" r="45%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.09' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>
    <clipPath id="${id}-hclip"><rect x="${titleStartX - 2}" y="12" width="${titleW + 6}" height="34">
      <animate attributeName="width" values="0;${titleW + 6};${titleW + 6};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-hshim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="240" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${titleStartX - 240} 0;${titleEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
${subDefs.join('\n')}
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="url(#${id}-glow)"/>
    <line x1="18.5" y1="1.5" x2="${W - 18.5}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <g clip-path="url(#${id}-outer-clip)">
      <path d="M-120 ${H - 52} Q 120 ${H - 87} 360 ${H - 52} T 840 ${H - 52} T 1320 ${H - 52}" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.14">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 ${H - 34} Q 140 ${H - 67} 400 ${H - 34} T 920 ${H - 34} T 1440 ${H - 34}" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.09">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>
    <g clip-path="url(#${id}-hclip)">
      <path d="${titlePath}" fill="url(#${id}-hshim)"/>
    </g>
    <rect x="${titleEndX}" y="18" width="2.2" height="22" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${titleStartX};${titleEndX};${titleEndX};${titleStartX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <line x1="28" y1="54" x2="872" y2="54" stroke="${th.hairline}" stroke-width="1"/>
  </g>
${cardsMarkup}
</svg>\n`;
}

function buildMoreProjectsPill(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `mpp-${themeName}`;
  const W = 900;
  const H = 74;
  const pillW = 304;
  const pillH = 38;
  const pillX = Math.round((W - pillW) / 2);
  const pillY = 12;
  const perim = Math.round(2 * (pillW + pillH));
  const label = 'More Projects on Portfolio';
  const labelW = fontBold.getAdvanceWidth(label, 14, { kerning: true });
  const labelX = Math.round(pillX + 36 + (pillW - 72 - labelW) / 2);
  const labelPath = fontBold.getPath(label, labelX, pillY + 24, 14, { kerning: true }).toPathData(2);
  const botD = `M 1 0 L 1 ${H - 18} A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} ${H - 18} L ${W - 1} 0`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>More Projects on Portfolio</title>
  <desc>View all featured projects on portfolio</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <clipPath id="${id}-clip"><path d="${botD} Z"/></clipPath>
    ${heartbeatFilterDef(`${id}-hbf`)}
    ${heartbeatFilterDef(`${id}-pglow`)}
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 0 L 0.5 ${H - 18} A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} ${H - 18} L ${W - 0.5} 0 Z" fill="${th.panelBg}"/>
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 38 Q 120 18 360 38 T 840 38 T 1320 38" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 48 Q 140 30 400 48 T 920 48 T 1440 48" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.10">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>
    <path d="M 0.5 0 L 0.5 ${H - 18} A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} ${H - 18} L ${W - 0.5} 0" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
    ${heartbeatStrokeMarkup(botD, th.accent, `${id}-hbf`)}
    ${heartbeatStrokeMarkup(`x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19"`, th.accent, `${id}-pglow`, { isRect: true })}
    <rect x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19" fill="url(#${id}-bg)" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1"/>
    <rect x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-dasharray="110 ${perim}" opacity="0.80">
      <animate attributeName="stroke-dashoffset" values="110;-${perim}" dur="4.5s" repeatCount="indefinite"/>
    </rect>
    <circle cx="${pillX + 22}" cy="${pillY + 19}" r="3.2" fill="${th.accent}">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <path d="${labelPath}" fill="${isDark ? '#f1f5f9' : '#1f2328'}"/>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0;0 0" keyTimes="0;0.18;0.36;1" dur="3.5s" repeatCount="indefinite"/>
      <path d="M${pillX + pillW - 28} ${pillY + 19}h9m-3.5-3.5L${pillX + pillW - 19} ${pillY + 19}l-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>\n`;
}

function buildPortfolioProjectsPill(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `ppp-${themeName}`;
  const W = 204;
  const H = 36;
  const label = 'View in Portfolio';
  const labelPath = fontBold.getPath(label, 34, 22.5, 13, { kerning: true }).toPathData(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>View in Portfolio</title>
  <desc>Open all projects in interactive portfolio</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="url(#${id}-bg)" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1"/>
    <circle cx="20" cy="18" r="3.2" fill="${th.accent}">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" begin="0.6s" repeatCount="indefinite"/>
    </circle>
    <path d="${labelPath}" fill="${isDark ? '#f1f5f9' : '#1f2328'}"/>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0;0 0" keyTimes="0;0.18;0.36;1" dur="3.5s" repeatCount="indefinite"/>
      <path d="M${W - 26} 18h9m-3.5-3.5L${W - 17} 18l-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>\n`;
}

const generated = [];
for (const theme of ['dark', 'light']) {
  const unifiedName = `featured-projects-${theme}.svg`;
  const unifiedPath = path.join(OUT_DIR, unifiedName);
  fs.writeFileSync(unifiedPath, buildFeaturedProjectsUnified(theme), 'utf8');
  generated.push({ file: unifiedName, bytes: fs.statSync(unifiedPath).size });

  const pillName = `more-projects-pill-${theme}.svg`;
  const pillPath = path.join(OUT_DIR, pillName);
  fs.writeFileSync(pillPath, buildMoreProjectsPill(theme), 'utf8');
  generated.push({ file: pillName, bytes: fs.statSync(pillPath).size });

  const pPillName = `portfolio-projects-pill-${theme}.svg`;
  const pPillPath = path.join(OUT_DIR, pPillName);
  fs.writeFileSync(pPillPath, buildPortfolioProjectsPill(theme), 'utf8');
  generated.push({ file: pPillName, bytes: fs.statSync(pPillPath).size });

  const hdrName = `projects-header-${theme}.svg`;
  const hdrPath = path.join(OUT_DIR, hdrName);
  fs.writeFileSync(hdrPath, buildProjectsHeader(theme), 'utf8');
  generated.push({ file: hdrName, bytes: fs.statSync(hdrPath).size });

  const ftrName = `projects-footer-${theme}.svg`;
  const ftrPath = path.join(OUT_DIR, ftrName);
  fs.writeFileSync(ftrPath, buildProjectsFooter(theme), 'utf8');
  generated.push({ file: ftrName, bytes: fs.statSync(ftrPath).size });

  for (let i = 0; i < FEATURED_PROJECTS.length; i++) {
    const proj = FEATURED_PROJECTS[i];
    const fileName = `project-${proj.slug}-${theme}.svg`;
    const filePath = path.join(OUT_DIR, fileName);
    fs.writeFileSync(filePath, buildProjectCard(proj, i, theme), 'utf8');
    generated.push({ file: fileName, bytes: fs.statSync(filePath).size });
  }

  for (const proj of MORE_PROJECTS) {
    const fileName = `more-${proj.slug}-${theme}.svg`;
    const filePath = path.join(OUT_DIR, fileName);
    fs.writeFileSync(filePath, buildMoreProjectRow(proj, theme), 'utf8');
    generated.push({ file: fileName, bytes: fs.statSync(filePath).size });
  }
}

console.log(`Generated ${generated.length} project SVGs:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(36)} ${g.bytes} bytes`);
}
