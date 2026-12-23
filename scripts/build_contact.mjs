/**
 * build_contact.mjs — Editorial, data-driven Connect & Contact SVG suite.
 *
 * Generates (dark & light themes) into assets/contact/:
 *   contact-group-{career,writing,social}-{dark,light}.svg
 *   contact-{portfolio,resume,github,linkedin,credly,medium,substack,orcid,x,instagram,email,whatsapp}-{dark,light}.svg
 *   contact-footer-{dark,light}.svg
 * Also writes scripts/icon-report.json.
 *
 * Usage:
 *   node scripts/build_contact.mjs                # build all
 *   node scripts/build_contact.mjs --only=linkedin # build only LinkedIn block
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import deviconJson from '@iconify-json/devicon/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { wrapInPanelTile, rowTileGeom } from './lib/panel_tile.mjs';
import { CYCLE_CSS } from './lib/matrix.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'contact');
fs.mkdirSync(OUT_DIR, { recursive: true });

const LINKS = JSON.parse(fs.readFileSync(path.join(__dirname, 'contact.links.json'), 'utf8'));
const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1] || null;

// ---------------------------------------------------------------------------
// Single Source of Truth Config
// ---------------------------------------------------------------------------
const CONTACT = {
  groups: [
    {
      slug: 'career',
      title: 'CAREER & CODE',
      items: [
        { key: 'portfolio', label: 'Portfolio', sub: 'Projects & research', icon: { lucide: 'globe' } },
        { key: 'resume', label: 'Resume', sub: 'Experience & skills', icon: { lucide: 'file-text' } },
        { key: 'linkedin', label: 'LinkedIn', sub: 'Professional profile', icon: { si: 'linkedin', logos: 'linkedin-icon', devicon: 'linkedin-plain', lucide: 'linkedin' } },
        { key: 'credly', label: 'Credly', sub: 'Verified badges', icon: { si: 'credly', lucide: 'award' } },
      ],
    },
    {
      slug: 'writing',
      title: 'WRITING & PUBLICATIONS',
      items: [
        { key: 'medium', label: 'Medium', sub: 'Articles', icon: { custom: 'medium' } },
        { key: 'substack', label: 'Substack', sub: '@akash369129', icon: { si: 'substack', lucide: 'newspaper' } },
        { key: 'orcid', label: 'ORCID', sub: '0009-0006-8048-0498', icon: { si: 'orcid', lucide: 'graduation-cap' }, optional: true },
      ],
    },
    {
      slug: 'social',
      title: 'SOCIAL & DIRECT',
      items: [
        { key: 'x', label: 'X', sub: 'Updates & ideas', icon: { si: 'x' } },
        { key: 'instagram', label: 'Instagram', sub: '@__akash._.___', icon: { si: 'instagram' } },
        { key: 'email', label: 'Email', sub: 'Best way to reach me', icon: { lucide: 'mail' } },
        { key: 'whatsapp', label: 'WhatsApp', sub: 'Message me', icon: { si: 'whatsapp' } },
      ],
    },
  ],
  footer: 'Thanks for visiting · Let’s build something intelligent',
};

// ---------------------------------------------------------------------------
// Design System Tokens (synced with assets/ui & 24s cycle15)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    panelBg: '#0a0e14',
    panelBdr: 'rgba(88,182,255,0.22)',
    surfTop: '#131a24',
    surfBot: '#0e131b',
    wellBg: '#192230',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    topHi: 'rgba(255,255,255,0.07)',
    hairline: 'rgba(255,255,255,0.10)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#6b7685',
    glyph: 'rgba(230,237,243,0.90)',
    accent: '#58b6ff',
  },
  light: {
    panelBg: '#f0f4f8',
    panelBdr: 'rgba(9,105,218,0.22)',
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    wellBg: '#eef2f6',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    topHi: 'rgba(255,255,255,0.90)',
    hairline: 'rgba(31,35,40,0.10)',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textTertiary: '#818b98',
    glyph: 'rgba(31,35,40,0.90)',
    accent: '#0969da',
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
  inter400: loadFont('@fontsource/inter/files/inter-latin-400-normal.woff'),
  inter500: loadFont('@fontsource/inter/files/inter-latin-500-normal.woff'),
  inter600: inter600Font,
  timesBold: loadFontOptional(path.join(__dirname, 'fonts/Times New Roman Bold.ttf'), loadFontOptional('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf', inter600Font)),
  serifBoldItalic: loadFontOptional(path.join(__dirname, 'fonts/Times New Roman Bold Italic.ttf'), loadFontOptional('/System/Library/Fonts/Supplemental/Times New Roman Bold Italic.ttf', inter600Font)),
  cursiveBold: loadFontOptional('/System/Library/Fonts/Supplemental/Brush Script.ttf', loadFontOptional(path.join(__dirname, 'fonts/Times New Roman Bold Italic.ttf'), inter600Font)),
  mono500: loadFont('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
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

  function render(fontKey, text, x, y, size, { anchor = 'start', letterSpacing = 0, kerning = true, fill = '#000' } = {}) {
    const font = fonts[fontKey];
    const totalW = measureText(font, text, size, { letterSpacing, kerning });
    let curX = x;
    if (anchor === 'middle') curX = x - totalW / 2;
    else if (anchor === 'end') curX = x - totalW;

    const scale = size / font.unitsPerEm;
    const normScale = +(size / 100).toFixed(4);
    const invScale = 100 / size;
    const glyphs = font.stringToGlyphs(text);
    const uses = [];
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      if (g.index !== undefined) {
        const key = `${fontKey}:${g.index}`;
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
    return `<g fill="${fill}" transform="scale(${normScale})">${uses.join('')}</g>`;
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

// ---------------------------------------------------------------------------
// Single-tone Vector Icon Resolver (simple-icons -> logos -> devicon -> lucide)
// ---------------------------------------------------------------------------
const iconReport = {};

function resolveIcon(itemKey, iconSpec, size, x, y, color, prefix) {
  if (iconSpec.custom === 'medium') {
    iconReport[itemKey] = 'custom:medium';
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><circle cx="6.2" cy="12" r="4.6"/><ellipse cx="14.6" cy="12" rx="2.3" ry="4.3"/><ellipse cx="19.6" cy="12" rx="1.05" ry="3.9"/></svg>`;
  }
  const candidates = [];
  if (iconSpec.si) candidates.push({ set: 'simple-icons', json: simpleIconsJson, name: iconSpec.si, stroke: false });
  if (iconSpec.logos) candidates.push({ set: 'logos', json: logosJson, name: iconSpec.logos, stroke: false });
  if (iconSpec.devicon) candidates.push({ set: 'devicon', json: deviconJson, name: iconSpec.devicon, stroke: false });
  if (iconSpec.lucide) candidates.push({ set: 'lucide', json: lucideJson, name: iconSpec.lucide, stroke: true });

  for (const c of candidates) {
    const data = getIconData(c.json, c.name);
    if (data) {
      iconReport[itemKey] = `${c.set}:${c.name}`;
      const rendered = iconToSVG(data, { height: size });
      const vb = rendered.attributes.viewBox || '0 0 24 24';
      let body = replaceIDs(rendered.body, prefix);
      if (c.stroke) {
        body = body.replace(/currentColor/g, color);
        return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
      }
      // Force single-tone monochrome fill for brand glyphs
      body = body
        .replace(/fill="[^"]*"/g, `fill="${color}"`)
        .replace(/currentColor/g, color);
      if (!/fill=/.test(body)) {
        body = `<g fill="${color}">${body}</g>`;
      }
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" fill="${color}">${body}</svg>`;
    }
  }
  iconReport[itemKey] = 'MISSING';
  return '';
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------------------------------------------------------------------------
// Component Builders
// ---------------------------------------------------------------------------
function buildGroupLabelSvg(group, themeName) {
  const th = THEMES[themeName];
  const W = 900;
  const H = 44;
  const tr = createTextRenderer(FONTS, `g${group.slug[0]}${themeName[0]}`);
  const tw = measureText(FONTS.inter600, group.title, 14, { letterSpacing: 0.16 });
  const halfGap = Math.ceil(tw / 2) + 18;
  const titleSvg = tr.render('inter600', group.title, 450, 29, 14, { anchor: 'middle', letterSpacing: 0.16, fill: th.textSecondary });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${escapeXml(group.title)}</title>
  <desc>Contact section group heading: ${escapeXml(group.title)}</desc>
  <defs>${tr.defsMarkup()}</defs>
  <line x1="28" y1="24" x2="${450 - halfGap}" y2="24" stroke="${th.hairline}" stroke-width="1"/>
  ${titleSvg}
  <line x1="${450 + halfGap}" y1="24" x2="${W - 28}" y2="24" stroke="${th.hairline}" stroke-width="1"/>
</svg>\n`;
}

function buildLinkBlockSvg(item, globalIndex, themeName) {
  const th = THEMES[themeName];
  const id = `cb-${item.key}-${themeName}`;
  const W = 204;
  const H = 92;
  const tr = createTextRenderer(FONTS, `${item.key.slice(0, 2)}${themeName[0]}`);

  let subText = item.sub;
  if (measureText(FONTS.inter500, subText, 13.5) > 172 && item.subShort) {
    subText = item.subShort;
  }
  let subSize = 13.5;
  const subW = measureText(FONTS.inter500, subText, subSize);
  if (subW > 172) subSize = +(13.5 * (172 / subW)).toFixed(2);

  const iconMarkup = resolveIcon(item.key, item.icon, 20, 23, 22, th.glyph, `${id}-ic`);
  const waveBegin = (globalIndex * 0.5).toFixed(1);
  const fadeDelay = (globalIndex * 0.08).toFixed(2);

  // App name in Times New Roman Bold to the right of the icon box; subtitle cleanly below
  const labelSvg = tr.render('timesBold', item.label, 60, 38, 17.5, { fill: th.textPrimary });
  const subSvg = tr.render('inter500', subText, 16, 73, subSize, { fill: th.textSecondary });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${escapeXml(item.label)}: ${escapeXml(subText)}</title>
  <desc>${escapeXml(item.label)} link card</desc>
  <style>
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .card-fade {
      opacity: 0;
      animation: cardIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${fadeDelay}s forwards;
    }
    @media (prefers-reduced-motion: reduce) {
      .card-fade { opacity: 1; transform: none; animation: none !important; }
      * { animation: none !important; }
    }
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
    ${tr.defsMarkup()}
  </defs>
  <g class="card-fade">
    <rect x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="14" fill="none" stroke="${th.accent}" stroke-width="1.2" opacity="0.16">
      <animate attributeName="opacity" values="0.14;0.52;0.14" dur="6s" begin="${waveBegin}s" repeatCount="indefinite"/>
    </rect>
    <line x1="16" y1="4.5" x2="${W - 16}" y2="4.5" stroke="${th.topHi}" stroke-width="1"/>
    <rect x="16" y="15" width="34" height="34" rx="9" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
    ${iconMarkup}
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0;0 0" keyTimes="0;0.15;0.30;1" dur="5s" begin="${waveBegin}s" repeatCount="indefinite"/>
      <path d="M${W - 22} 21l6-6m-4 0h4v4" fill="none" stroke="${th.textSecondary}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${labelSvg}
    ${subSvg}
  </g>
</svg>\n`;
}

function buildFooterSvg(themeName) {
  const th = THEMES[themeName];
  const id = `cf-${themeName}`;
  const W = 1200;
  const H = 260;
  const tr = createTextRenderer(FONTS, `ft${themeName[0]}`);

  const eyebrowSvg = tr.render('serifBoldItalic', 'Thanks for visiting', 600, 52, 26, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
  });
  const headlineSvg = tr.render('timesBold', 'Let\u2019s build something intelligent.', 600, 100, 38, {
    anchor: 'middle',
    fill: th.textPrimary,
  });
  const sublineSvg = tr.render('timesBold', 'AI / ML Engineer · Coimbatore, India', 600, 229, 21, {
    anchor: 'middle',
    letterSpacing: 0.03,
    fill: th.textPrimary,
  });

  // Sparkling dot-matrix shimmer inside the bottom pill (matching header-akash-v2.svg)
  const subDots = [];
  for (let c = 0; c < 44; c++) {
    const dx = 370 + c * 10.6;
    const dy = 212 + ((c * 7) % 3) * 8;
    const op = [0.58, 0.24, 0.44][c % 3];
    subDots.push(`<rect x="${dx.toFixed(1)}" y="${dy}" width="2.2" height="2.2" rx="0.5" opacity="${op}"/>`);
  }

  // Convert signature "Akash S" directly to absolute SVG <path> strokes for handwriting draw animation
  const sigText = 'Akash S';
  const sigSize = 50;
  const sigW = measureText(FONTS.cursiveBold, sigText, sigSize);
  const sigPathData = FONTS.cursiveBold.getPath(sigText, 600 - sigW / 2, 182, sigSize).toPathData(2);

  // Small neural networks at far left (x: 34..206) and far right (x: 1166..994), clear of text (x: 260..940)
  function buildEdgeNet(isRight) {
    const mapX = (x) => (isRight ? W - x : x);
    const layers = [
      [{ x: mapX(40), y: 74 }, { x: mapX(40), y: 130 }, { x: mapX(40), y: 186 }],
      [{ x: mapX(122), y: 98 }, { x: mapX(122), y: 162 }],
      [{ x: mapX(200), y: 130 }],
    ];
    const edges = [];
    const pulses = [];
    let eIdx = 0;
    for (let l = 0; l < layers.length - 1; l++) {
      for (const a of layers[l]) {
        for (const b of layers[l + 1]) {
          const eid = `${id}-${isRight ? 'r' : 'l'}-e${eIdx++}`;
          const d = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
          edges.push(`<path id="${eid}" d="${d}" stroke="${th.hairline}" stroke-width="1.2" fill="none"/>`);
          const begin = ((eIdx * 0.65) % 4.2).toFixed(2);
          pulses.push(
            `<circle r="2.6" fill="${th.accent}" opacity="0.85">` +
            `<animateMotion dur="4.2s" begin="${begin}s" repeatCount="indefinite"><mpath href="#${eid}"/></animateMotion>` +
            `</circle>`
          );
        }
      }
    }
    const nodes = layers.flat().map((n, ni) =>
      `<circle cx="${n.x}" cy="${n.y}" r="5" fill="${th.wellBg}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1.2"/>` +
      `<circle cx="${n.x}" cy="${n.y}" r="2.2" fill="${th.accent}" opacity="0.75">` +
      `<animate attributeName="opacity" values="0.35;0.95;0.35" dur="4.2s" begin="${(ni * 0.4).toFixed(1)}s" repeatCount="indefinite"/>` +
      `</circle>`
    );
    return `${edges.join('\n    ')}\n    ${pulses.join('\n    ')}\n    ${nodes.join('\n    ')}`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Thanks for visiting — Akash S</title>
  <desc>Thanks for visiting. Let's build something intelligent. Akash S — AI / ML Engineer, Coimbatore, India.</desc>
  <style>
${CYCLE_CSS}
    .sig-path {
      stroke-dasharray: 420;
      stroke-dashoffset: 420;
      fill-opacity: 0;
      animation: sigDraw 10s ease-in-out infinite;
    }
    @keyframes sigDraw {
      0% { stroke-dashoffset: 420; fill-opacity: 0; stroke-opacity: 0.9; }
      28% { stroke-dashoffset: 0; fill-opacity: 0.15; stroke-opacity: 0.95; }
      38% { stroke-dashoffset: 0; fill-opacity: 1; stroke-opacity: 0.35; }
      88% { stroke-dashoffset: 0; fill-opacity: 1; stroke-opacity: 0.35; }
      96%, 100% { stroke-dashoffset: 0; fill-opacity: 0; stroke-opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-path { animation: none !important; stroke-dashoffset: 0; fill-opacity: 1; stroke-opacity: 0.35; }
      * { animation: none !important; }
    }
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
    <radialGradient id="${id}-glow" cx="50%" cy="100%" r="55%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="260" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="280 0;860 0" dur="4.2s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-maskL2R" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000">
        <animate attributeName="offset" values="0;0;0;1;1" keyTimes="0;0.24;0.80;0.94;1" dur="4.8s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#ffffff">
        <animate attributeName="offset" values="0;0;0;1;1" keyTimes="0;0.24;0.80;0.94;1" dur="4.8s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#ffffff">
        <animate attributeName="offset" values="0;1;1;1;1" keyTimes="0;0.24;0.80;0.94;1" dur="4.8s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#000000">
        <animate attributeName="offset" values="0;1;1;1;1" keyTimes="0;0.24;0.80;0.94;1" dur="4.8s" repeatCount="indefinite"/>
      </stop>
    </linearGradient>
    <mask id="${id}-sub-mask">
      <rect x="340" y="200" width="520" height="44" fill="url(#${id}-maskL2R)"/>
    </mask>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="url(#${id}-glow)"/>
    <line x1="20" y1="1.5" x2="${W - 20}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
    ${buildEdgeNet(false)}
    ${buildEdgeNet(true)}
    ${eyebrowSvg}
    ${headlineSvg}
    <rect x="420" y="118" width="360" height="1.8" rx="0.9" fill="${th.accent}" opacity="0.75">
      <animate attributeName="x" values="600;420;420;600" keyTimes="0;0.18;0.88;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="width" values="0;360;360;0" keyTimes="0;0.18;0.88;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <path class="sig-path" d="${sigPathData}" fill="${th.accent}" stroke="${th.accent}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="350" y="204" width="500" height="36" rx="18" fill="${th.wellBg}" fill-opacity="0.55" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1" mask="url(#${id}-sub-mask)"/>
    <g fill="${th.accent}" opacity="0">
      <animate attributeName="opacity" values="0;1;0;0;1;0" keyTimes="0;0.08;0.24;0.80;0.94;1" dur="4.8s" repeatCount="indefinite"/>
      ${subDots.join('')}
    </g>
    <g mask="url(#${id}-sub-mask)">
      ${sublineSvg}
    </g>
  </g>
</svg>\n`;
}

function buildHeaderSvg(themeName) {
  const th = THEMES[themeName];
  const id = `ch-${themeName}`;
  const W = 872;
  const H = 64;
  const c = 12; // diamond chamfer cut size
  const panelD = `M ${c} 1 L ${W - c} 1 L ${W - 1} ${c} L ${W - 1} ${H - c} L ${W - c} ${H - 1} L ${c} ${H - 1} L 1 ${H - c} L 1 ${c} Z`;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'j' : 'k');
  const title = tr.render('timesBold', 'CONNECT & CONTACT', W / 2, 37, 23, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
    letterSpacing: 0.04,
  });
  const line = `<line x1="126" y1="50" x2="${W - 126}" y2="50" stroke="url(#${id}-base)" stroke-width="1"/>` +
    `<g clip-path="url(#${id}-clip)"><rect x="-40" y="49.25" width="160" height="1.5" fill="url(#${id}-swp)">` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/></rect></g>`;

  // Flanking diamond accents
  const dLeft = `<polygon points="104,31 110,25 116,31 110,37" fill="${th.accent}" opacity="0.75"/>`;
  const dRight = `<polygon points="${W - 116},31 ${W - 110},25 ${W - 104},31 ${W - 110},37" fill="${th.accent}" opacity="0.75"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>CONNECT &amp; CONTACT</title>
  <desc>CONNECT &amp; CONTACT</desc>
  <style>
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-surf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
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
    <clipPath id="${id}-clip"><rect x="126" y="49" width="${W - 252}" height="3"/></clipPath>
    ${tr.defsMarkup()}
  </defs>
  <g>
    <path d="${panelD}" fill="url(#${id}-surf)" stroke="${th.bdrTop}" stroke-width="1.2"/>
    ${dLeft}${dRight}${title}${line}
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
let globalIdx = 0;
function contactTileGeom(groupSlug, idx) {
  if (groupSlug === 'career') return rowTileGeom(4, idx, { totalW: 900, outer: 24, gap: 12 });
  if (groupSlug === 'writing') {
    if (idx === 0) return { outW: 342, padL: 132, padR: 6, edgeL: true, edgeR: false };
    if (idx === 1) return { outW: 216, padL: 6, padR: 6, edgeL: false, edgeR: false };
    return { outW: 342, padL: 6, padR: 132, edgeL: false, edgeR: true };
  }
  return rowTileGeom(4, idx, { totalW: 900, outer: 24, gap: 12 });
}

if (!onlyArg) {
  for (const theme of ['dark', 'light']) {
    const hName = `contact-header-${theme}.svg`;
    const hPath = path.join(OUT_DIR, hName);
    fs.writeFileSync(hPath, wrapInPanelTile(buildHeaderSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 0, padB: 2, edgeL: true, edgeR: true, animType: 'matrix', seed: 8,
    }), 'utf8');
    console.log(`${hName}: ${fs.statSync(hPath).size} bytes`);
  }
}

for (const group of CONTACT.groups) {
  if (!onlyArg) {
    for (const theme of ['dark', 'light']) {
      const gName = `contact-group-${group.slug}-${theme}.svg`;
      const gPath = path.join(OUT_DIR, gName);
      fs.writeFileSync(gPath, wrapInPanelTile(buildGroupLabelSvg(group, theme), theme, {
        outW: 900, padL: 14, padR: 14, padT: 4, padB: 2, edgeL: true, edgeR: true, animType: 'matrix', seed: globalIdx,
      }), 'utf8');
      console.log(`${gName}: ${fs.statSync(gPath).size} bytes`);
    }
  }
  for (let i = 0; i < group.items.length; i++) {
    const item = group.items[i];
    if (onlyArg && item.key !== onlyArg) {
      globalIdx++;
      continue;
    }
    const geom = contactTileGeom(group.slug, i);
    for (const theme of ['dark', 'light']) {
      const bName = `contact-${item.key}-${theme}.svg`;
      const bPath = path.join(OUT_DIR, bName);
      fs.writeFileSync(bPath, wrapInPanelTile(buildLinkBlockSvg(item, globalIdx, theme), theme, {
        ...geom, padT: 4, padB: 6, animType: 'matrix', seed: globalIdx + 1,
      }), 'utf8');
      console.log(`${bName}: ${fs.statSync(bPath).size} bytes`);
    }
    globalIdx++;
  }
}

if (!onlyArg) {
  for (const theme of ['dark', 'light']) {
    const fName = `contact-footer-${theme}.svg`;
    const fPath = path.join(OUT_DIR, fName);
    fs.writeFileSync(fPath, buildFooterSvg(theme), 'utf8');
    console.log(`${fName}: ${fs.statSync(fPath).size} bytes`);
  }
}

// Merge into scripts/icon-report.json
const reportPath = path.join(__dirname, 'icon-report.json');
let existingReport = {};
if (fs.existsSync(reportPath)) {
  try { existingReport = JSON.parse(fs.readFileSync(reportPath, 'utf8')); } catch {}
}
fs.writeFileSync(reportPath, JSON.stringify({ ...existingReport, contact: iconReport }, null, 2) + '\n', 'utf8');
