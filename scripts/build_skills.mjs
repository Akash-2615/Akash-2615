/**
 * build_skills.mjs — Generates GitHub README skillicons-style animated SVGs (dark & light themes).
 *
 * HOW TO ADD A NEW TECHNOLOGY (1 line):
 *   Add an item to the target category in `SKILLS.categories` below:
 *     { name: 'Tool Name', icon: 'sk:slug' | 'lg:slug' | 'dv:slug' | 'si:slug' | 'lu:slug' | 'vendor:file' | 'lobe:Name' | 'composite:pyspark', accent: '#HEX', color: '#HEX' }
 *   Then run:
 *     node scripts/build_skills.mjs
 *
 * HOW TO BUMP CACHE VERSION:
 *   After regenerating SVGs, increment `?v=1` -> `?v=2` on the raw.githubusercontent.com URLs
 *   in README.md so GitHub's camo image proxy fetches the updated SVGs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as LobeIcons from '@lobehub/icons';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import skillIconsJson from '@iconify-json/skill-icons/icons.json' with { type: 'json' };
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import deviconJson from '@iconify-json/devicon/icons.json' with { type: 'json' };
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'skills');
const VENDOR_DIR = path.join(__dirname, 'vendor-icons');
const REPORT_OUT = path.join(__dirname, 'icon-report.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "'Times New Roman',Times,Georgia,serif";
const TILE_BG = '#242938';
const LUCIDE_COLOR = '#a5a0f8';

const THEMES = {
  dark: {
    pageBg: '#0d1117',
    cardBg: '#111827',
    cardBorder: '#1f2a3a',
    title: '#e6edf3',
    label: '#8b949e',
    lineBase: '#30363d',
    lineGlow: '#58a6ff',
  },
  light: {
    pageBg: '#ffffff',
    cardBg: '#f6f8fa',
    cardBorder: '#d0d7de',
    title: '#1f2328',
    label: '#59636e',
    lineBase: '#d0d7de',
    lineGlow: '#0969da',
  },
};

export const SKILLS = {
  categories: [
    {
      slug: 'languages',
      title: 'Languages',
      items: [
        { name: 'Python', icon: 'sk:python-dark', accent: '#3776AB' },
        { name: 'SQL', icon: 'lu:database', accent: '#a5a0f8' },
        { name: 'JavaScript', icon: 'sk:javascript', accent: '#F7DF1E' },
        { name: 'TypeScript', icon: 'sk:typescript', accent: '#3178C6' },
        { name: 'C', icon: 'sk:c', accent: '#A8B9CC' },
      ],
    },
    {
      slug: 'ml-dl',
      title: 'Machine Learning & Deep Learning',
      items: [
        { name: 'PyTorch', icon: 'sk:pytorch-dark', accent: '#EE4C2C' },
        { name: 'TensorFlow', icon: 'sk:tensorflow-dark', accent: '#FF6F00' },
        { name: 'scikit-learn', icon: 'si:scikitlearn', color: '#F7931E', accent: '#F7931E' },
        { name: 'XGBoost', icon: 'vendor:xgboost.svg', accent: '#1A74E8' },
        { name: 'Hugging Face', icon: 'si:huggingface', color: '#FFD21E', accent: '#FFD21E' },
        { name: 'SHAP', icon: 'lu:chart-pie', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'cv-speech',
      title: 'Computer Vision & Speech',
      items: [
        { name: 'OpenCV', icon: 'sk:opencv-dark', accent: '#5C3EE8' },
        { name: 'YOLO', icon: 'si:yolo', color: '#4C6FFF', accent: '#4C6FFF' },
        { name: 'InsightFace', icon: 'lu:scan-face', accent: '#a5a0f8' },
        { name: 'Whisper', icon: 'lu:audio-lines', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'genai',
      title: 'Generative AI & LLMs',
      items: [
        { name: 'Claude', icon: 'si:claude', color: '#D97757', accent: '#D97757' },
        { name: 'OpenAI', icon: 'lobe:OpenAI', color: '#F8FAFC', accent: '#F8FAFC' },
        { name: 'Gemini', icon: 'dv:gemini', accent: '#8E75B2' },
        { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036', lightenDark: true, accent: '#F55036' },
        { name: 'Ollama', icon: 'si:ollama', color: '#F4F4F5', accent: '#F4F4F5' },
      ],
    },
    {
      slug: 'agentic-rag',
      title: 'Agentic AI & RAG',
      items: [
        { name: 'LangChain', icon: 'si:langchain', color: '#7FC8FF', accent: '#7FC8FF' },
        { name: 'LangGraph', icon: 'si:langgraph', color: '#3DDC97', accent: '#3DDC97' },
        { name: 'CrewAI', icon: 'si:crewai', color: '#F4F4F5', accent: '#F4F4F5' },
        { name: 'MCP', icon: 'si:modelcontextprotocol', color: '#F4F4F5', accent: '#F4F4F5' },
        { name: 'Qdrant', icon: 'si:qdrant', color: '#DC244C', accent: '#DC244C' },
        { name: 'ChromaDB', icon: 'vendor:chroma.svg', accent: '#F59E0B' },
        { name: 'FAISS', icon: 'si:meta', color: '#0081FB', accent: '#0081FB' },
      ],
    },
    {
      slug: 'backend-data',
      title: 'Backend & Data',
      items: [
        { name: 'FastAPI', icon: 'sk:fastapi', accent: '#009688' },
        { name: 'React', icon: 'sk:react-dark', accent: '#61DAFB' },
        { name: 'Streamlit', icon: 'dv:streamlit', accent: '#FF4B4B' },
        { name: 'PostgreSQL', icon: 'sk:postgresql-dark', accent: '#4169E1' },
        { name: 'Redis', icon: 'sk:redis-dark', accent: '#FF4438' },
        { name: 'Supabase', icon: 'sk:supabase-dark', accent: '#3FCF8E' },
        { name: 'Pandas', icon: 'si:pandas', color: '#C4B5FD', accent: '#C4B5FD' },
      ],
    },
    {
      slug: 'cloud-mlops',
      title: 'Cloud & MLOps',
      items: [
        { name: 'AWS', icon: 'sk:aws-dark', accent: '#FF9900' },
        { name: 'Docker', icon: 'sk:docker', accent: '#2496ED' },
        { name: 'Kubernetes', icon: 'sk:kubernetes', accent: '#326CE5' },
        { name: 'Git', icon: 'sk:git', accent: '#F05032' },
        { name: 'GitHub Actions', icon: 'sk:githubactions-dark', accent: '#2088FF' },
        { name: 'MLflow', icon: 'si:mlflow', color: '#0194E2', accent: '#0194E2' },
      ],
    },
  ],
};

const iconReport = [];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function hashSlug(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function namespaceIds(svgBody, prefix) {
  const ids = new Set();
  svgBody.replace(/\bid=["']([^"']+)["']/g, (_, id) => {
    ids.add(id);
    return '';
  });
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

function lightenDarkSvg(inner, targetHex = '#e2e8f0') {
  return inner
    .replace(/fill=["']#000(?:000)?["']/gi, `fill="${targetHex}"`)
    .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${targetHex}"`)
    .replace(/fill=["']#231F20["']/gi, `fill="${targetHex}"`)
    .replace(/stroke=["']#000(?:000)?["']/gi, `stroke="${targetHex}"`)
    .replace(/fill:\s*#000(?:000)?/gi, `fill:${targetHex}`)
    .replace(/currentColor/g, targetHex);
}

/**
 * Renders a 64x64 (or `tileSize`) rounded-square tile at (x, y).
 * - skill-icons: uses ready-made tile SVG scaled to tileSize.
 * - others: draws #242938 rounded square (rx = 0.234 * tileSize) + centered logo at 60% size.
 */
function renderTileInner(item, tileSize, x, y, prefixSlug) {
  const spec = item.icon;
  const slug = `${prefixSlug}-${slugify(item.name)}`;
  const rx = Math.round(tileSize * 0.234); // 15 for 64, 10 for 44
  const logoSize = Math.round(tileSize * 0.72);
  const lx = x + Math.round((tileSize - logoSize) / 2);
  const ly = y + Math.round((tileSize - logoSize) / 2);

  // 1. skill-icons ready-made tile
  if (spec.startsWith('sk:')) {
    const iconName = spec.slice(3);
    const data = getIconData(skillIconsJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: tileSize });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/<rect[^>]*fill="#242938"[^>]*\/?>/gi, '');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 256} ${data.height || 256}`;
      iconReport.push({ name: item.name, source: `skill-icons:${iconName}`, fallback: false });
      return `<svg x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" viewBox="${vb}">${body}</svg>`;
    }
  }

  const baseRect = '';

  // 2a. @iconify-json/logos
  if (spec.startsWith('lg:')) {
    const iconName = spec.slice(3);
    const data = getIconData(logosJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/<rect[^>]*fill="#242938"[^>]*\/?>/gi, '');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 256} ${data.height || 256}`;
      iconReport.push({ name: item.name, source: `logos:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
    }
  }

  // 2b. @iconify-json/devicon
  if (spec.startsWith('dv:')) {
    const iconName = spec.slice(3);
    const data = getIconData(deviconJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/(\d+\.\d)\d+/g, '$1')
        .replace(/<rect[^>]*fill="#242938"[^>]*\/?>/gi, '');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 128} ${data.height || 128}`;
      iconReport.push({ name: item.name, source: `devicon:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
    }
  }

  // 2c. @iconify-json/simple-icons (brand colored)
  if (spec.startsWith('si:')) {
    const iconName = spec.slice(3);
    const data = getIconData(simpleIconsJson, iconName);
    if (data) {
      const fill = item.color || '#f1f5f9';
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`).replace(/currentColor/g, fill);
      const vb = rendered.attributes.viewBox || '0 0 24 24';
      iconReport.push({ name: item.name, source: `simple-icons:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" fill="${fill}">${body}</svg>`;
    }
  }

  // 3. @iconify-json/lucide (concept glyphs)
  if (spec.startsWith('lu:')) {
    const iconName = spec.slice(3);
    const data = getIconData(lucideJson, iconName);
    if (data) {
      const stroke = item.color || LUCIDE_COLOR;
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/stroke="currentColor"/g, `stroke="${stroke}"`)
        .replace(/stroke-width="2"/g, 'stroke-width="1.6"');
      const vb = rendered.attributes.viewBox || '0 0 24 24';
      iconReport.push({ name: item.name, source: `lucide:${iconName}`, fallback: true });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    }
  }

  // 4a. @lobehub/icons (portfolio match)
  if (spec.startsWith('lobe:')) {
    const lobeName = spec.slice(5);
    const mod = LobeIcons[lobeName];
    const Comp = mod?.Color || mod;
    if (Comp) {
      let markup = renderToStaticMarkup(React.createElement(Comp, { size: logoSize }));
      if (item.color) {
        markup = markup
          .replace(/fill=["']currentColor["']/g, `fill="${item.color}"`)
          .replace(/fill=["']#000(?:000)?["']/gi, `fill="${item.color}"`)
          .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${item.color}"`);
      }
      const { viewBox, inner } = extractSvgParts(markup);
      const fillAttr = item.color ? ` fill="${item.color}"` : '';
      iconReport.push({ name: item.name, source: `portfolio:@lobehub/icons:${lobeName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${viewBox}"${fillAttr}>${namespaceIds(inner, slug)}</svg>`;
    }
  }

  // 4b. Portfolio vendor SVGs
  if (spec.startsWith('vendor:')) {
    const file = spec.slice(7);
    const fullPath = path.join(VENDOR_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    let { viewBox, inner } = extractSvgParts(raw);
    if (item.lightenDark) inner = lightenDarkSvg(inner, item.color || '#e2e8f0');
    const fillAttr = item.lightenDark ? ` fill="${item.color || '#e2e8f0'}"` : '';
    iconReport.push({ name: item.name, source: `portfolio:vendor-svg:${file}`, fallback: false });
    return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${viewBox}"${fillAttr} preserveAspectRatio="xMidYMid meet">${namespaceIds(inner, slug)}</svg>`;
  }

  // 4c. PySpark composite (Spark + Python corner badge)
  if (spec === 'composite:pyspark') {
    const spData = getIconData(logosJson, 'spark');
    const pyData = getIconData(logosJson, 'python');
    const spR = iconToSVG(spData, { height: logoSize });
    const pyR = iconToSVG(pyData, { height: Math.round(logoSize * 0.42) });
    const pySize = Math.round(logoSize * 0.42);
    iconReport.push({ name: item.name, source: 'composite:logos:spark+python', fallback: false });
    return [
      baseRect,
      `<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${spR.attributes.viewBox}">${replaceIDs(spR.body, slug + '-sp')}</svg>`,
      `<rect x="${lx + logoSize - pySize - 1}" y="${ly + logoSize - pySize - 1}" width="${pySize + 2}" height="${pySize + 2}" rx="4" fill="${TILE_BG}"/>`,
      `<svg x="${lx + logoSize - pySize}" y="${ly + logoSize - pySize}" width="${pySize}" height="${pySize}" viewBox="${pyR.attributes.viewBox}">${replaceIDs(pyR.body, slug + '-py')}</svg>`,
    ].join('');
  }

  // Final fallback
  const fb = getIconData(lucideJson, 'code-2');
  const rendered = iconToSVG(fb, { height: logoSize });
  iconReport.push({ name: item.name, source: 'fallback:lucide:code-2', fallback: true });
  return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="0 0 24 24" fill="none" stroke="${LUCIDE_COLOR}" stroke-width="1.6">${replaceIDs(rendered.body, slug + '-')}</svg>`;
}

function wrapLabel(text, maxChars = 12) {
  if (text.length <= maxChars) return [text];
  if (text.includes(' ')) {
    const parts = text.split(' ');
    if (parts.length === 2) return parts;
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  }
  if (text === 'scikit-learn') return ['scikit-', 'learn'];
  return [text];
}

function splitLines(items) {
  if (items.length <= 8) return [items];
  const firstLen = Math.ceil(items.length / 2);
  return [items.slice(0, firstLen), items.slice(firstLen)];
}

function buildCategorySvg(category, themeName) {
  const th = THEMES[themeName];
  const width = 900;
  const count = category.items.length;
  const tileSize = 72;
  const gap = 28;
  const rx = Math.round(tileSize * 0.234);

  const cardPadTop = 12;
  const headerH = 30;
  const floatHeadroom = 6;
  const labelH = 30;
  const cardPadBot = 8;
  const cardH = cardPadTop + headerH + floatHeadroom + tileSize + labelH + cardPadBot; // 158
  const height = cardH + 16; // 16px vertical gap between panels

  const catOffset = (hashSlug(category.slug) % 30) * 0.1;
  const lineId = `line-${category.slug}-${themeName}`;

  const cardMarkup = '';

  const headerMarkup = `  <defs>
    <linearGradient id="${lineId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.lineGlow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.lineGlow}" stop-opacity="0.95">
        <animate attributeName="offset" values="-0.2;1.2" dur="5s" begin="${catOffset.toFixed(2)}s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${th.lineGlow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <text x="450" y="27" text-anchor="middle" font-family="${SANS}" font-size="17" font-weight="700" fill="${th.title}">${esc(category.title)}</text>
  <line x1="380" y1="36" x2="520" y2="36" stroke="${th.lineBase}" stroke-width="1.4" stroke-linecap="round"/>
  <line x1="380" y1="36" x2="520" y2="36" stroke="url(#${lineId})" stroke-width="1.8" stroke-linecap="round"/>`;

  const rowW = count * tileSize + (count - 1) * gap;
  const startX = Math.round((width - rowW) / 2);
  const tileY = cardPadTop + headerH + floatHeadroom;
  const fontSize = 12.5;

  const tilesMarkup = category.items
    .map((item, idx) => {
      const x = startX + idx * (tileSize + gap);
      const begin = (catOffset + idx * 0.12).toFixed(2);
      const accent = item.accent || '#58a6ff';
      const tileInner = renderTileInner(item, tileSize, x, tileY, `${category.slug}-${themeName}`);
      const labelLines = wrapLabel(item.name, 13);
      const labelY = tileY + tileSize + 17;
      const labelSvg =
        labelLines.length === 1
          ? `<text x="${x + tileSize / 2}" y="${labelY}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize}" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[0])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`
          : `<text x="${x + tileSize / 2}" y="${labelY - 2}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[0])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>` +
            `<text x="${x + tileSize / 2}" y="${labelY + 11}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[1])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`;

      return `  <g>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0;0 0" keyTimes="0;0.1;0.2;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="6s" begin="${begin}s" repeatCount="indefinite"/>
      ${tileInner}
    </g>
    ${labelSvg}
  </g>`;
    })
    .join('\n');

  const desc = `${category.title}: ${category.items.map((i) => i.name).join(', ')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>${esc(category.title)}</title>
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
    .accent-cycle { animation: cycle15 24s linear infinite; }
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
    }
  </style>
  <g class="accent-cycle">
${headerMarkup}
  </g>
${tilesMarkup}
</svg>\n`;
}

function buildHeroSvg(themeName, catCount, totalTechs) {
  const th = THEMES[themeName];
  const lineId = `hero-line-${themeName}`;
  const sub = `${catCount} categories · ${totalTechs} core technologies`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="104" viewBox="0 0 900 104" role="img">
  <title>Skills &amp; Tools</title>
  <desc>${esc(sub)}</desc>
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
    <linearGradient id="${lineId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.lineGlow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.lineGlow}" stop-opacity="0.95">
        <animate attributeName="offset" values="-0.2;1.2" dur="5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${th.lineGlow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
  <text x="450" y="34" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="700" fill="${th.title}">Skills &amp; Tools</text>
  <text x="450" y="58" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="500" fill="${th.label}">${esc(sub)}</text>
  <line x1="330" y1="74" x2="570" y2="74" stroke="${th.lineBase}" stroke-width="1.5" stroke-linecap="round"/>
  <line x1="330" y1="74" x2="570" y2="74" stroke="url(#${lineId})" stroke-width="2" stroke-linecap="round"/>
  <circle cx="434" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0s" repeatCount="indefinite"/>
  </circle>
  <circle cx="450" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0.4s" repeatCount="indefinite"/>
  </circle>
  <circle cx="466" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0.8s" repeatCount="indefinite"/>
  </circle>
  </g>
</svg>\n`;
}

const inter600Buf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const inter600 = opentype.parse(inter600Buf.buffer.slice(inter600Buf.byteOffset, inter600Buf.byteOffset + inter600Buf.byteLength));

function buildSkillsMoreSvg(themeName) {
  const isDark = themeName === 'dark';
  const surfTop = isDark ? '#131a24' : '#ffffff';
  const surfBot = isDark ? '#0e131b' : '#f6f8fa';
  const bdrTop = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(31,35,40,0.14)';
  const bdrBot = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(31,35,40,0.05)';
  const hi = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.9)';
  const txtPri = isDark ? '#e6edf3' : '#1f2328';
  const txtSec = isDark ? '#9aa4b2' : '#59636e';
  const accent = isDark ? '#58b6ff' : '#0969da';
  const id = `more-${themeName}`;

  const headlineD = inter600.getPath('See the complete stack', 28, 42, 18, { kerning: true }).toPathData(2);
  const btnX = 716;
  const btnY = 28;
  const btnW = 156;
  const btnH = 40;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="96" viewBox="0 0 900 96" role="img">
  <title>See the complete stack on my portfolio</title>
  <desc>All tools, soft skills and certifications on my portfolio — View all skills</desc>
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
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${surfTop}"/>
      <stop offset="100%" stop-color="${surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bdrTop}"/>
      <stop offset="100%" stop-color="${bdrBot}"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
  <rect x="0.5" y="0.5" width="899" height="95" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="16.5" y1="1.5" x2="883.5" y2="1.5" stroke="${hi}" stroke-width="1"/>
  <path d="${headlineD}" fill="${txtPri}"/>
  <text x="28" y="66" font-family="${SANS}" font-size="13" font-weight="400" fill="${txtSec}">All tools, soft skills and certifications on my portfolio</text>
  <rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH}" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.75" stroke-width="1"/>
  <text x="${btnX + 20}" y="${btnY + 24.5}" font-family="${SANS}" font-size="13.5" font-weight="500" fill="${accent}">View all skills</text>
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
    <path d="M${btnX + 122} ${btnY + 20}h14m-5-5 5 5-5 5" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  </g>
</svg>\n`;
}

function buildTechArsenalSvg(themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const width = 900;
  const surfTop = isDark ? '#131a24' : '#ffffff';
  const surfBot = isDark ? '#0e131b' : '#f6f8fa';
  const bdrTop = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(31,35,40,0.14)';
  const bdrBot = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(31,35,40,0.05)';
  const hi = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.9)';
  const accent = isDark ? '#58b6ff' : '#0969da';
  const id = `ta-${themeName}`;

  const totalTechs = SKILLS.categories.reduce((s, c) => s + c.items.length, 0);
  const catCount = SKILLS.categories.length;
  const subText = 'Tools & Technologies';

  const titleText = 'TECH ARSENAL';
  const titleSize = 24;
  const titleW = Math.ceil(inter600.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const titleStartX = Math.round(450 - titleW / 2);
  const titleEndX = titleStartX + titleW + 4;
  const titlePathD = inter600.getPath(titleText, titleStartX, 40, titleSize, { kerning: true }).toPathData(2);

  const headerH = 82;
  const cardW = 423;
  const cardH = 128;
  const colGap = 14;
  const rowGap = 12;
  const rowsCount = Math.ceil(catCount / 2);
  const botPad = 16;
  const height = headerH + rowsCount * cardH + (rowsCount - 1) * rowGap + botPad;
  const labelColor = isDark ? '#eef2f6' : '#1f2328';

  const lineDefs = [];
  const catBlocks = SKILLS.categories
    .map((category, cIdx) => {
      const row = Math.floor(cIdx / 2);
      const col = cIdx % 2;
      const cx = 20 + col * (cardW + colGap);
      const cy = headerH + row * (cardH + rowGap);
      const cardCenterX = Math.round(cx + cardW / 2);

      const count = category.items.length;
      const tileSize = 44;
      const gap = count >= 7 ? 12 : count === 6 ? 16 : count === 5 ? 20 : 24;
      const catOffset = (hashSlug(category.slug) % 30) * 0.1;
      const lineId = `${id}-line-${category.slug}`;

      lineDefs.push(`    <linearGradient id="${lineId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.lineGlow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.lineGlow}" stop-opacity="0.95">
        <animate attributeName="offset" values="-0.2;1.2" dur="5s" begin="${catOffset.toFixed(2)}s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${th.lineGlow}" stop-opacity="0"/>
    </linearGradient>`);

      const subCardBox = `    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="${surfTop}" fill-opacity="0.78" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <line x1="${cx + 14}" y1="${cy + 1.5}" x2="${cx + cardW - 14}" y2="${cy + 1.5}" stroke="${hi}" stroke-width="1"/>`;

      const catTitleSize = 12.5;
      const catTitleW = Math.ceil(inter600.getAdvanceWidth(category.title, catTitleSize, { kerning: true }));
      const pillW = catTitleW + 26;
      const pillH = 23;
      const pillX = Math.round(cardCenterX - pillW / 2);
      const pillY = cy + 11;
      const catTitleX = Math.round(cardCenterX - catTitleW / 2);
      const catTitlePath = inter600.getPath(category.title, catTitleX, pillY + 15.5, catTitleSize, { kerning: true }).toPathData(2);
      const catHeader = `    <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="11.5" fill="${accent}" fill-opacity="${isDark ? '0.14' : '0.10'}" stroke="${accent}" stroke-opacity="0.48" stroke-width="1"/>
    <path d="${catTitlePath}" fill="${th.title}"/>`;

      const rowW = count * tileSize + (count - 1) * gap;
      const startX = Math.round(cx + (cardW - rowW) / 2);
      const tileY = cy + 43;
      const fontSize = count >= 7 ? 10.8 : 11.5;

      const tilesMarkup = category.items
        .map((item, idx) => {
          const x = startX + idx * (tileSize + gap);
          const begin = (catOffset + idx * 0.12).toFixed(2);
          const tileInner = renderTileInner(item, tileSize, x, tileY, `${id}-${category.slug}`);
          const labelLines = wrapLabel(item.name, 11);
          const labelY = tileY + tileSize + 15;
          const labelSvg =
            labelLines.length === 1
              ? `<text x="${x + tileSize / 2}" y="${labelY}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize}" font-weight="700" fill="${labelColor}" opacity="0.92">${esc(labelLines[0])}<animate attributeName="opacity" values="0.92;1;0.92;0.92" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`
              : `<text x="${x + tileSize / 2}" y="${labelY - 2}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize - 0.5}" font-weight="700" fill="${labelColor}" opacity="0.92">${esc(labelLines[0])}<animate attributeName="opacity" values="0.92;1;0.92;0.92" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>` +
                `<text x="${x + tileSize / 2}" y="${labelY + 10}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize - 0.5}" font-weight="700" fill="${labelColor}" opacity="0.92">${esc(labelLines[1])}<animate attributeName="opacity" values="0.92;1;0.92;0.92" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`;

          return `    <g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0;0 0" keyTimes="0;0.1;0.2;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="6s" begin="${begin}s" repeatCount="indefinite"/>
        ${tileInner}
      </g>
      ${labelSvg}
    </g>`;
        })
        .join('\n');

      return `  <g class="accent-cycle">\n${subCardBox}\n${catHeader}\n  </g>\n${tilesMarkup}`;
    })
    .join('\n');

  // 8th slot (Row 4, Right column): "See the complete stack" sub-panel
  const moreCx = 20 + (cardW + colGap);
  const moreCy = headerH + (rowsCount - 1) * (cardH + rowGap);
  const moreCenterX = Math.round(moreCx + cardW / 2);
  const morePillTitle = 'Portfolio · Full Stack';
  const morePillW = Math.ceil(inter600.getAdvanceWidth(morePillTitle, 11.5, { kerning: true })) + 24;
  const morePillX = Math.round(moreCenterX - morePillW / 2);
  const morePillPath = inter600.getPath(morePillTitle, Math.round(moreCenterX - (morePillW - 24) / 2), moreCy + 26, 11.5, { kerning: true }).toPathData(2);
  const moreHeadW = Math.ceil(inter600.getAdvanceWidth('See the complete stack', 16.5, { kerning: true }));
  const moreHeadPath = inter600.getPath('See the complete stack', Math.round(moreCenterX - moreHeadW / 2), moreCy + 58, 16.5, { kerning: true }).toPathData(2);
  const moreBtnW = 148;
  const moreBtnH = 30;
  const moreBtnX = Math.round(moreCenterX - moreBtnW / 2);
  const moreBtnY = moreCy + 86;

  const moreBlock = `  <g class="accent-cycle">
    <rect x="${moreCx + 0.5}" y="${moreCy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="${surfTop}" fill-opacity="0.78" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <line x1="${moreCx + 14}" y1="${moreCy + 1.5}" x2="${moreCx + cardW - 14}" y2="${moreCy + 1.5}" stroke="${hi}" stroke-width="1"/>
    <rect x="${morePillX}" y="${moreCy + 11}" width="${morePillW}" height="22" rx="11" fill="${accent}" fill-opacity="${isDark ? '0.14' : '0.10'}" stroke="${accent}" stroke-opacity="0.48" stroke-width="1"/>
    <path d="${morePillPath}" fill="${th.title}"/>
    <path d="${moreHeadPath}" fill="${th.title}"/>
    <text x="${moreCenterX}" y="${moreCy + 76}" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="500" fill="${th.label}">All tools, soft skills &amp; certifications on my portfolio</text>
    <rect x="${moreBtnX}" y="${moreBtnY}" width="${moreBtnW}" height="${moreBtnH}" rx="15" fill="none" stroke="${accent}" stroke-opacity="0.75" stroke-width="1"/>
    <text x="${moreBtnX + 18}" y="${moreBtnY + 19}" font-family="${SANS}" font-size="12" font-weight="700" fill="${accent}">View all skills</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M${moreBtnX + 114} ${moreBtnY + 15}h13m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>`;

  const desc = `TECH ARSENAL — ${subText}: ${SKILLS.categories.map((c) => `${c.title} (${c.items.map((i) => i.name).join(', ')})`).join('; ')}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>TECH ARSENAL — Tools &amp; Technologies</title>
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
    .accent-cycle { animation: cycle15 24s linear infinite; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${surfTop}"/>
      <stop offset="100%" stop-color="${surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bdrTop}"/>
      <stop offset="100%" stop-color="${bdrBot}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="88%" cy="8%" r="45%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="${isDark ? '0.09' : '0.05'}"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}-outer-clip"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18"/></clipPath>
    <clipPath id="${id}-title-clip"><rect x="${titleStartX - 2}" y="14" width="${titleW + 6}" height="36">
      <animate attributeName="width" values="0;${titleW + 6};${titleW + 6};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${titleStartX - 220} 0;${titleEndX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
${lineDefs.join('\n')}
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="18" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="18" fill="url(#${id}-glow)"/>
    <line x1="18.5" y1="1.5" x2="${width - 18.5}" y2="1.5" stroke="${hi}" stroke-width="1"/>
    <g clip-path="url(#${id}-outer-clip)">
      <path d="M-120 ${height - 52} Q 120 ${height - 87} 360 ${height - 52} T 840 ${height - 52} T 1320 ${height - 52}" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.12">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 ${height - 34} Q 140 ${height - 67} 400 ${height - 34} T 920 ${height - 34} T 1440 ${height - 34}" fill="none" stroke="${accent}" stroke-width="1" stroke-opacity="0.08">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>
    <g clip-path="url(#${id}-title-clip)">
      <path d="${titlePathD}" fill="url(#${id}-shim)"/>
    </g>
    <rect x="${titleEndX}" y="19" width="2.2" height="23" rx="1" fill="${accent}">
      <animate attributeName="x" values="${titleStartX};${titleEndX};${titleEndX};${titleStartX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <text x="450" y="61" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="500" fill="${th.label}">${esc(subText)}</text>
    <line x1="28" y1="76" x2="872" y2="76" stroke="${th.lineBase}" stroke-width="1" stroke-opacity="0.65"/>
  </g>
${catBlocks}
${moreBlock}
</svg>\n`;
}

// CLI execution
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlySlug = onlyArg ? onlyArg.split('=')[1] : null;

const totalMainTechs = SKILLS.categories.reduce((s, c) => s + c.items.length, 0);
const totalAllTechs = totalMainTechs;

const generated = [];

if (!onlySlug) {
  for (const theme of ['dark', 'light']) {
    const unifiedPath = path.join(OUT_DIR, `tech-arsenal-${theme}.svg`);
    fs.writeFileSync(unifiedPath, buildTechArsenalSvg(theme), 'utf8');
    generated.push({ file: `tech-arsenal-${theme}.svg`, bytes: fs.statSync(unifiedPath).size });

    const heroPath = path.join(OUT_DIR, `skills-hero-${theme}.svg`);
    fs.writeFileSync(heroPath, buildHeroSvg(theme, SKILLS.categories.length, totalMainTechs), 'utf8');
    generated.push({ file: `skills-hero-${theme}.svg`, bytes: fs.statSync(heroPath).size });

    const morePath = path.join(OUT_DIR, `skills-more-${theme}.svg`);
    fs.writeFileSync(morePath, buildSkillsMoreSvg(theme), 'utf8');
    generated.push({ file: `skills-more-${theme}.svg`, bytes: fs.statSync(morePath).size });
  }
}

for (const cat of SKILLS.categories) {
  if (onlySlug && cat.slug !== onlySlug) continue;
  for (const theme of ['dark', 'light']) {
    const outName = `${cat.slug}-${theme}.svg`;
    const outPath = path.join(OUT_DIR, outName);
    fs.writeFileSync(outPath, buildCategorySvg(cat, theme), 'utf8');
    generated.push({ file: outName, bytes: fs.statSync(outPath).size });
  }
}

// Deduplicate iconReport
const uniqueReport = [];
const seen = new Set();
for (const entry of iconReport) {
  if (!seen.has(entry.name)) {
    seen.add(entry.name);
    uniqueReport.push(entry);
  }
}
fs.writeFileSync(REPORT_OUT, JSON.stringify({ totalMainTechs, totalAllTechs, uniqueRendered: uniqueReport.length, items: uniqueReport }, null, 2));

console.log(`Generated ${generated.length} SVG files:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(32)} ${g.bytes} bytes`);
}
