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
    desc: 'Real-time visitor counter with one ENTRY/EXIT per visit via 2-step ArcFace re-ID.',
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
    desc: '19-agent architecture debate engine: proposals, critique, cost/carbon/ML scoring, cross-voting & PDF/DOCX.',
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
    desc: 'Diesel engine leak detection on 42-sensor telemetry using physics-informed features, XGBoost/RF/NN & SHAP.',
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
    desc: 'Longitudinal SEC-filing auditor with dual-lane prose/table embeddings, Cohere Rerank & divergence alerts.',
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
    desc: 'Multi-agent federated DRL on Near-RT RIC xApps for PRB/power allocation across eMBB, URLLC & mMTC.',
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
    desc: '6G LEO/HAP/ground digital twin uniting CNN-Transformer, GA-NAS, MAML, SAC slicing & PSO+JPTA.',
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
    desc: 'LLM reasoning as a live interactive DAG with scored thoughts, pruning & multi-parent merges.',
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
    desc: 'Neural ODE HVAC temperature forecasting 30 minutes ahead with 97.61% R² accuracy.',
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
      inner = inner.replace(/fill=["']#000(?:000)?["']/gi, `fill="${item.color}"`).replace(/currentColor/g, item.color);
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
  const th = THEMES[themeName];
  const id = `ph-${themeName}`;
  const W = 900;
  const H = 64;
  const titleText = 'FEATURED PROJECTS';
  const titleSize = 26;
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const startX = Math.round(450 - titleW / 2);
  const endX = startX + titleW + 4;
  const titlePath = fontBold.getPath(titleText, startX, 36, titleSize, { kerning: true }).toPathData(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>FEATURED PROJECTS</title>
  <desc>Featured Projects</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><rect x="${startX - 2}" y="8" width="${titleW + 6}" height="38">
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
      <stop offset="20%" stop-color="${th.accent}" stop-opacity="0.45"/>
      <stop offset="80%" stop-color="${th.accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <g clip-path="url(#${id}-clip)">
      <path d="${titlePath}" fill="url(#${id}-shim)"/>
    </g>
    <rect x="${endX}" y="14" width="2.4" height="24" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${startX};${endX};${endX};${startX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <line x1="120" y1="52" x2="780" y2="52" stroke="url(#${id}-line)" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildProjectCard(proj, themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `pj-${proj.slug}-${themeName}`;
  const W = 900;
  const H = 148;

  const numStr = `${proj.num} · `;
  const numW = Math.ceil(fontBold.getAdvanceWidth(numStr, 19, { kerning: true }));
  const nameW = Math.ceil(fontBold.getAdvanceWidth(proj.name, 19, { kerning: true }));
  const numPath = fontBold.getPath(numStr, 26, 38, 19, { kerning: true }).toPathData(2);
  const namePath = fontBold.getPath(proj.name, 26 + numW, 38, 19, { kerning: true }).toPathData(2);

  // Category pill next to title
  let tagX = 26 + numW + nameW + 14;
  const catTextW = Math.ceil(fontBold.getAdvanceWidth(proj.category, 11, { kerning: true }));
  const catPillW = catTextW + 20;
  const catPill = `    <rect x="${tagX}" y="21" width="${catPillW}" height="22" rx="11" fill="${th.badgeBg}" stroke="${th.badgeBdr}" stroke-width="1"/>
    <text x="${tagX + catPillW / 2}" y="35.5" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="${th.accent}">${esc(proj.category)}</text>`;
  tagX += catPillW + 8;

  let awardPill = '';
  if (proj.badge) {
    const isGold = proj.badge.tone === 'gold';
    const bFill = isGold ? th.goldBg : th.badgeBg;
    const bStroke = isGold ? th.goldBdr : th.badgeBdr;
    const bTxt = isGold ? th.gold : th.accent;
    const bW = Math.ceil(fontBold.getAdvanceWidth(proj.badge.text, 11, { kerning: true })) + 20;
    awardPill = `\n    <rect x="${tagX}" y="21" width="${bW}" height="22" rx="11" fill="${bFill}" stroke="${bStroke}" stroke-width="1"/>
    <text x="${tagX + bW / 2}" y="35.5" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="${bTxt}">${esc(proj.badge.text)}</text>`;
  }

  // Right CTA pill: View on GitHub ->
  const btnW = 148;
  const btnH = 32;
  const btnX = W - 24 - btnW;
  const btnY = 18;
  const cta = `    <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="16" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>
    <text x="${btnX + 16}" y="${btnY + 20}" font-family="${SANS}" font-size="12" font-weight="700" fill="${th.accent}">View on GitHub</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${btnX + 120} ${btnY + 16}h12m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;

  // Description line
  const descPath = fontReg.getPath(proj.desc, 26, 68, 13.5, { kerning: true }).toPathData(2);

  // Tech stack pills with individual logos
  let sx = 26;
  const sy = 90;
  const pillH = 36;
  const iconSize = 22;
  const stackMarkup = proj.stack
    .map((tech) => {
      const tw = Math.ceil(fontBold.getAdvanceWidth(tech.name, 12, { kerning: true }));
      const pw = 10 + iconSize + 8 + tw + 12;
      const px = sx;
      sx += pw + 10;
      const iconSvg = renderIcon(tech, iconSize, px + 10, sy + 7, id);
      return `  <rect x="${px}" y="${sy}" width="${pw}" height="${pillH}" rx="10" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
  ${iconSvg}
  <text x="${px + 10 + iconSize + 8}" y="${sy + 22}" font-family="${SANS}" font-size="12" font-weight="700" fill="${th.label}">${esc(tech.name)}</text>`;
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
    <radialGradient id="${id}-glow" cx="92%" cy="15%" r="40%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isDark ? '0.08' : '0.05'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-glow)"/>
    <line x1="16.5" y1="1.5" x2="${W - 16.5}" y2="1.5" stroke="${th.hi}" stroke-width="1"/>
    <path d="${numPath}" fill="${th.accent}"/>
    <path d="${namePath}" fill="${th.title}"/>
${catPill}${awardPill}
${cta}
    <path d="${descPath}" fill="${th.desc}"/>
    <line x1="26" y1="80" x2="${W - 26}" y2="80" stroke="${th.hairline}" stroke-width="1"/>
  </g>
${stackMarkup}
</svg>\n`;
}

const generated = [];
for (const theme of ['dark', 'light']) {
  const hdrName = `projects-header-${theme}.svg`;
  const hdrPath = path.join(OUT_DIR, hdrName);
  fs.writeFileSync(hdrPath, buildProjectsHeader(theme), 'utf8');
  generated.push({ file: hdrName, bytes: fs.statSync(hdrPath).size });

  for (const proj of FEATURED_PROJECTS) {
    const fileName = `project-${proj.slug}-${theme}.svg`;
    const filePath = path.join(OUT_DIR, fileName);
    fs.writeFileSync(filePath, buildProjectCard(proj, theme), 'utf8');
    generated.push({ file: fileName, bytes: fs.statSync(filePath).size });
  }
}

console.log(`Generated ${generated.length} project SVGs:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(36)} ${g.bytes} bytes`);
}
