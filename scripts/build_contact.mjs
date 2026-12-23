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
        { key: 'portfolio', label: 'Portfolio', sub: 'akash-aiml-engineer', icon: { lucide: 'globe' } },
        { key: 'resume', label: 'Resume', sub: 'View my CV', icon: { lucide: 'file-text' } },
        { key: 'github', label: 'GitHub', sub: '@Akash-2615', icon: { si: 'github' } },
        { key: 'linkedin', label: 'LinkedIn', sub: 'in/akash-s-778194275', icon: { si: 'linkedin', logos: 'linkedin-icon', devicon: 'linkedin-plain', lucide: 'linkedin' } },
        { key: 'credly', label: 'Credly', sub: 'Certifications & badges', subShort: 'Certifications', icon: { si: 'credly', lucide: 'award' } },
      ],
    },
    {
      slug: 'writing',
      title: 'WRITING & PUBLICATIONS',
      items: [
        { key: 'medium', label: 'Medium', sub: 'Articles', icon: { si: 'medium', lucide: 'book-open' } },
        { key: 'substack', label: 'Substack', sub: '@akash369129', icon: { si: 'substack', lucide: 'newspaper' } },
        // <!-- ADDED: remove if unwanted -->
        { key: 'orcid', label: 'ORCID', sub: '0009-0006-8048-0498', icon: { si: 'orcid', lucide: 'graduation-cap' }, optional: true },
      ],
    },
    {
      slug: 'social',
      title: 'SOCIAL & DIRECT',
      items: [
        { key: 'x', label: 'X', sub: 'Follow', icon: { si: 'x' } },
        { key: 'instagram', label: 'Instagram', sub: '@__akash._.___', icon: { si: 'instagram' } },
        { key: 'email', label: 'Email', sub: 'Send a message', icon: { lucide: 'mail' } },
        { key: 'whatsapp', label: 'WhatsApp', sub: 'Message me', icon: { si: 'whatsapp' } },
      ],
    },
  ],
  footer: 'Thanks for visiting · Let’s build something intelligent',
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
    hairline: 'rgba(255,255,255,0.10)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#6b7685',
    glyph: 'rgba(230,237,243,0.90)',
    accent: '#58b6ff',
  },
  light: {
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
  const W = 150;
  const H = 92;
  const tr = createTextRenderer(FONTS, `${item.key.slice(0, 2)}${themeName[0]}`);

  let subText = item.sub;
  if (measureText(FONTS.inter500, subText, 12.6) > 126 && item.subShort) {
    subText = item.subShort;
  }
  let subSize = 12.6;
  const subW = measureText(FONTS.inter500, subText, subSize);
  if (subW > 126) subSize = +(12.6 * (126 / subW)).toFixed(2);

  const iconMarkup = resolveIcon(item.key, item.icon, 17, 21.5, 19.5, th.glyph, `${id}-ic`);
  const waveBegin = (globalIndex * 0.5).toFixed(1);

  const labelSvg = tr.render('inter600', item.label, 14, 61, 14.5, { fill: th.textPrimary });
  const subSvg = tr.render('inter500', subText, 14, 79, subSize, { fill: th.textSecondary });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${escapeXml(item.label)}: ${escapeXml(subText)}</title>
  <desc>${escapeXml(item.label)} link card</desc>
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
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  <rect x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <rect x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="14" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0.14">
    <animate attributeName="opacity" values="0.14;0.50;0.14;0.14" keyTimes="0;0.043;0.086;1" dur="14s" begin="${waveBegin}s" repeatCount="indefinite"/>
  </rect>
  <line x1="16" y1="4.5" x2="${W - 16}" y2="4.5" stroke="${th.topHi}" stroke-width="1"/>
  <rect x="14" y="12" width="32" height="32" rx="8" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
  ${iconMarkup}
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0;0 0" keyTimes="0;0.15;0.30;1" dur="5s" repeatCount="indefinite"/>
    <path d="M126 19l6-6m-4 0h4v4" fill="none" stroke="${th.textSecondary}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  ${labelSvg}
  ${subSvg}
  </g>
</svg>\n`;
}

function buildFooterSvg(themeName) {
  const th = THEMES[themeName];
  const id = `cf-${themeName}`;
  const W = 900;
  const H = 128;
  const tr = createTextRenderer(FONTS, `ft${themeName[0]}`);
  const textSvg = tr.render('serifBoldItalic', CONTACT.footer, 450, 48, 25, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
  });
  const nameSvg = tr.render('cursiveBold', 'Akash S', 450, 92, 34, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
  });

  const c1 = 'M 36 88 C 165 24, 295 112, 450 64 C 605 16, 735 104, 864 40';
  const c2 = 'M 36 46 C 185 104, 315 20, 450 68 C 585 116, 715 24, 864 82';
  const nodes = [
    [140, 56, '0.0s'],
    [295, 86, '0.9s'],
    [450, 64, '1.8s'],
    [605, 42, '2.7s'],
    [760, 70, '3.6s'],
  ];
  const nodeMarkup = nodes.map(([nx, ny, beg]) =>
    `<circle cx="${nx}" cy="${ny}" r="3.2" fill="${th.accent}" opacity="0.25"><animate attributeName="opacity" values="0.2;0.95;0.2" dur="4.5s" begin="${beg}" repeatCount="indefinite"/><animate attributeName="r" values="2.6;4.2;2.6" dur="4.5s" begin="${beg}" repeatCount="indefinite"/></circle>`
  ).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Thanks for visiting</title>
  <desc>${escapeXml(CONTACT.footer)}</desc>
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
      <stop offset="0%" stop-color="${th.surfTop}"/>
      <stop offset="100%" stop-color="${th.surfBot}"/>
    </linearGradient>
    <linearGradient id="${id}-bdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bdrTop}"/>
      <stop offset="100%" stop-color="${th.bdrBot}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="50%" cy="55%" r="52%">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="260" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-80 0;860 0" dur="4.2s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-glow)"/>
  <line x1="18" y1="1.5" x2="${W - 18}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
  <path d="M 1 20 V 8 Q 1 1 8 1 H 20 M 880 1 H 892 Q 899 1 899 8 V 20 M 1 108 V 120 Q 1 127 8 127 H 20 M 880 127 H 892 Q 899 127 899 120 V 108" fill="none" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1.3" stroke-linecap="round"/>
  <g clip-path="url(#${id}-clip)">
    <path d="${c2}" fill="none" stroke="${th.accent}" stroke-opacity="0.16" stroke-width="1.1" stroke-dasharray="5 7">
      <animate attributeName="stroke-dashoffset" values="0;48" dur="8s" repeatCount="indefinite"/>
    </path>
    <path d="${c1}" fill="none" stroke="${th.hairline}" stroke-width="1.2"/>
    <path d="${c1}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-linecap="round" stroke-dasharray="110 820" opacity="0.75">
      <animate attributeName="stroke-dashoffset" values="110;-820" dur="5.5s" repeatCount="indefinite"/>
    </path>
    <circle r="3.5" fill="${th.accent}" opacity="0.9">
      <animateMotion path="${c1}" dur="5.5s" repeatCount="indefinite"/>
    </circle>
    ${nodeMarkup}
  </g>
  ${textSvg}
  ${nameSvg}
  <line x1="220" y1="108" x2="680" y2="108" stroke="url(#${id}-line)" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildHeaderSvg(themeName) {
  const th = THEMES[themeName];
  const id = `ch-${themeName}`;
  const W = 872;
  const H = 58;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'j' : 'k');
  const title = tr.render('timesBold', 'CONNECT & CONTACT', W / 2, 34, 24, {
    anchor: 'middle',
    fill: `url(#${id}-shim)`,
    letterSpacing: 0.02,
  });
  const line = `<line x1="106" y1="48" x2="${W - 106}" y2="48" stroke="url(#${id}-base)" stroke-width="1"/>` +
    `<g clip-path="url(#${id}-clip)"><rect x="-40" y="47.25" width="160" height="1.5" fill="url(#${id}-swp)">` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/></rect></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>CONNECT &amp; CONTACT</title>
  <desc>CONNECT &amp; CONTACT</desc>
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
// Main Execution
// ---------------------------------------------------------------------------
let globalIdx = 0;
function contactTileGeom(groupSlug, idx) {
  if (groupSlug === 'career') return rowTileGeom(5, idx, { totalW: 900, outer: 12, gap: 9 });
  if (groupSlug === 'writing') {
    if (idx === 0) return { outW: 360, padL: 186, padR: 6, edgeL: true, edgeR: false };
    if (idx === 1) return { outW: 180, padL: 6, padR: 6, edgeL: false, edgeR: false };
    return { outW: 360, padL: 6, padR: 186, edgeL: false, edgeR: true };
  }
  if (idx === 0) return { outW: 270, padL: 96, padR: 6, edgeL: true, edgeR: false };
  if (idx === 3) return { outW: 270, padL: 6, padR: 96, edgeL: false, edgeR: true };
  return { outW: 180, padL: 6, padR: 6, edgeL: false, edgeR: false };
}

if (!onlyArg) {
  for (const theme of ['dark', 'light']) {
    const hName = `contact-header-${theme}.svg`;
    const hPath = path.join(OUT_DIR, hName);
    fs.writeFileSync(hPath, wrapInPanelTile(buildHeaderSvg(theme), theme, {
      outW: 900, padL: 14, padR: 14, padT: 4, padB: 4, edgeL: true, edgeR: true, animType: 'signal', seed: 8,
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
        outW: 900, padL: 14, padR: 14, padT: 4, padB: 2, edgeL: true, edgeR: true, animType: 'signal', seed: globalIdx,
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
        ...geom, padT: 4, padB: 6, animType: 'signal', seed: globalIdx + 1,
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
