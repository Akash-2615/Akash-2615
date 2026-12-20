/**
 * build_experience.mjs — Data-driven, animated Experience Timeline SVG generator.
 *
 * Generates:
 *   assets/experience/heading-experience-dark.svg
 *   assets/experience/heading-experience-light.svg
 *   assets/experience/experience-timeline-dark.svg
 *   assets/experience/experience-timeline-light.svg
 *   assets/experience/experience.alt.txt
 *
 * Env:
 *   BUILD_DATE=YYYY-MM-DD  Override UTC date (default today UTC)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'experience');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Single Source of Truth Config (exact wording preserved)
// ---------------------------------------------------------------------------
const EXPERIENCE = {
  eyebrow: '07 / EXPERIENCE',
  heading: 'Experience timeline',
  axisStart: '2024-11-01', // 1-month padding before Dec 2024
  axisEnd: '2027-07-31',   // 1-month padding after Jun 2027
  items: [
    {
      id: 'caterpillar',
      org: 'Caterpillar Inc.',
      shortOrg: 'Caterpillar',
      role: 'Student & Graduate Intern',
      // <!-- VERIFY: Jan 2027 – Present is after 2026-12-20, so treated as upcoming until Jan 2027 -->
      dateRangeText: 'Jan 2027 – Present',
      upcomingDateText: 'From Jan 2027',
      start: '2027-01-01',
      end: '2027-06-30',
      present: true,
      location: 'Bengaluru, India',
      remote: false,
      certificates: 0,
      description: 'Contributing to engineering and technology initiatives across AI/ML and industrial systems.',
      chips: ['AI/ML', 'Industrial systems'],
    },
    {
      id: 'netix',
      org: 'NETIX.AI',
      shortOrg: 'NETIX.AI',
      role: 'Machine Learning Engineer Intern',
      dateRangeText: 'Jun 2025 – Dec 2025',
      start: '2025-06-01',
      end: '2025-12-31',
      present: false,
      location: 'Coimbatore, India',
      remote: false,
      certificates: 1,
      description: 'Contributed to ML/AI engineering initiatives, model development, data processing, and workflow integration.',
      chips: ['Model development', 'Data processing', 'Workflow integration'],
    },
    {
      id: 'plasmid',
      org: 'Plasmid Innovation Ltd.',
      shortOrg: 'Plasmid Innovation',
      role: 'Machine Learning Intern',
      dateRangeText: 'Mar 2025 – May 2025',
      start: '2025-03-01',
      end: '2025-05-31',
      present: false,
      location: 'Remote',
      remote: true,
      certificates: 3,
      description: 'Applied machine learning concepts to industrial projects and practical engineering problems.',
      chips: ['Applied ML', 'Industrial problems'],
    },
    {
      id: 'novitech',
      org: 'Novitech R&D Private Limited',
      shortOrg: 'Novitech R&D',
      role: 'ML, AI & Data Analytics Intern',
      dateRangeText: 'Dec 2024 – Apr 2025',
      start: '2024-12-01',
      end: '2025-04-30',
      present: false,
      location: 'Remote',
      remote: true,
      certificates: 3,
      description: 'Completed three industry-focused internships across Machine Learning, Artificial Intelligence, and Data Analytics.',
      chips: ['Machine Learning', 'AI', 'Data Analytics'],
      tracks: [
        { label: 'ML', start: '2024-12-01', end: '2025-02-28' },
        { label: 'AI', start: '2025-03-01', end: '2025-04-30' },
        { label: 'Data Analytics', start: '2025-03-01', end: '2025-04-30' },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Global Design System Tokens (aligned with scripts/build_ui.mjs)
// Note: textTertiary adjusted per component (>=4.5:1 vs surfTop & surfBot)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    surfTop: '#131a24',
    surfBot: '#0e131b',
    wellBg: '#192230',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    topHi: 'rgba(255,255,255,0.07)',
    pillBdr: 'rgba(255,255,255,0.18)',
    hairline: 'rgba(255,255,255,0.12)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#828e9f', // lightened from #6b7685 for >=4.5:1 WCAG AA on #131a24
    accent: '#58b6ff',
    accentSoft: 'rgba(88,182,255,0.16)',
    trackBg: 'rgba(255,255,255,0.07)',
    green: '#3fb950',
    uiMuted: '#7d8998',
  },
  light: {
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    wellBg: '#eef2f6',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    topHi: 'rgba(255,255,255,0.90)',
    pillBdr: 'rgba(31,35,40,0.18)',
    hairline: 'rgba(31,35,40,0.12)',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textTertiary: '#5f6975', // darkened from #818b98 for >=4.5:1 WCAG AA on #f6f8fa
    accent: '#0969da',
    accentSoft: 'rgba(9,105,218,0.10)',
    trackBg: 'rgba(31,35,40,0.08)',
    green: '#1a7f37',
    uiMuted: '#65707d',
  },
};

// ---------------------------------------------------------------------------
// WCAG 2.1 Contrast Verification
// ---------------------------------------------------------------------------
function parseColor(c) {
  const s = String(c).trim();
  if (s.startsWith('#')) {
    const h = s.slice(1);
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), 1];
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const p = m[1].split(',').map((x) => Number(x.trim()));
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  throw new Error(`Unsupported color: ${c}`);
}

function compositeOver(fg, bg) {
  const [fr, fgC, fb, fa] = parseColor(fg);
  const [br, bgC, bb] = parseColor(bg);
  return [
    Math.round(fr * fa + br * (1 - fa)),
    Math.round(fgC * fa + bgC * (1 - fa)),
    Math.round(fb * fa + bb * (1 - fa)),
  ];
}

function relLum([r, g, b]) {
  const lin = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrast(fg, bg) {
  const rgbBg = parseColor(bg).slice(0, 3);
  const rgbFg = compositeOver(fg, bg);
  const l1 = relLum(rgbFg);
  const l2 = relLum(rgbBg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function verifyThemeContrast() {
  const results = {};
  for (const [name, th] of Object.entries(THEMES)) {
    const bgs = [th.surfTop, th.surfBot, th.wellBg];
    const bodyColors = [
      ['textPrimary', th.textPrimary],
      ['textSecondary', th.textSecondary],
      ['textTertiary', th.textTertiary],
      ['accent', th.accent],
    ];
    const uiChecks = [
      ['uiMuted', th.uiMuted],
      ['accent', th.accent],
      ['green', th.green],
    ];
    const minBody = {};
    for (const [label, col] of bodyColors) {
      const ratios = bgs.map((b) => contrast(col, b));
      const minR = Math.min(...ratios);
      minBody[label] = +minR.toFixed(2);
      if (minR < 4.5) {
        throw new Error(`[contrast] ${name}.${label} (${col}) failed 4.5:1 (${minR.toFixed(2)})`);
      }
    }
    const minUi = {};
    for (const [label, col] of uiChecks) {
      const ratios = [th.surfTop, th.surfBot].map((b) => contrast(col, b));
      const minR = Math.min(...ratios);
      minUi[label] = +minR.toFixed(2);
      if (minR < 3.0) {
        throw new Error(`[contrast] ${name}.${label} (${col}) failed 3.0:1 UI (${minR.toFixed(2)})`);
      }
    }
    results[name] = { minBody, minUi };
  }
  return results;
}

// ---------------------------------------------------------------------------
// Fonts (.woff from @fontsource via opentype.js)
// ---------------------------------------------------------------------------
function loadFont(relPath) {
  const full = path.join(__dirname, 'node_modules', relPath);
  const buf = fs.readFileSync(full);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const FONTS = {
  inter500: loadFont('@fontsource/inter/files/inter-latin-500-normal.woff'),
  inter600: loadFont('@fontsource/inter/files/inter-latin-600-normal.woff'),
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
    const normScale = +(size / 15).toFixed(4);
    const invScale = 15 / size;
    const glyphs = font.stringToGlyphs(text);
    const uses = [];
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      if (g.index !== undefined) {
        const key = `${fontKey}:${g.index}`;
        let entry = glyphMap.get(key);
        if (!entry) {
          const d = g.getPath(0, 0, 15).toPathData(0);
          entry = d ? { id: `${prefix}${(nextId++).toString(36)}`, d } : { id: null, d: '' };
          glyphMap.set(key, entry);
        }
        if (entry.id) {
          uses.push(`<use href="#${entry.id}" x="${Math.round(curX * invScale)}"/>`);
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
    return `<g fill="${fill}" transform="translate(0,${y}) scale(${normScale})">${uses.join('')}</g>`;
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

function wrapBalanced(font, text, size, maxW) {
  if (measureText(font, text, size) <= maxW) return [text];
  const words = text.split(/\s+/);
  let best = null;
  let bestDiff = Infinity;
  for (let k = 1; k <= words.length - 2; k++) {
    const l1 = words.slice(0, k).join(' ');
    const l2 = words.slice(k).join(' ');
    const w1 = measureText(font, l1, size);
    const w2 = measureText(font, l2, size);
    if (w1 <= maxW && w2 <= maxW) {
      const diff = Math.abs(w1 - w2);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = [l1, l2];
      }
    }
  }
  if (best) return best;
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
  return lines.slice(0, 2);
}

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

// ---------------------------------------------------------------------------
// Date & Duration Computations
// ---------------------------------------------------------------------------
function parseUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function inclusiveMonths(startMs, endMs) {
  const sd = new Date(startMs);
  const ed = new Date(endMs);
  const sYM = sd.getUTCFullYear() * 12 + sd.getUTCMonth();
  const eYM = ed.getUTCFullYear() * 12 + ed.getUTCMonth();
  return Math.max(1, eYM - sYM + 1);
}

function computeExperienceState(buildDateStr) {
  const buildMs = parseUtc(buildDateStr);
  const bd = new Date(buildMs);
  const todayLabel = `Today · ${MONTHS_SHORT[bd.getUTCMonth()]} ${bd.getUTCFullYear()}`;

  const items = EXPERIENCE.items.map((item) => {
    const sMs = parseUtc(item.start);
    const eMs = parseUtc(item.end);
    let status = 'completed';
    if (sMs > buildMs) status = 'upcoming';
    else if (item.present || eMs >= buildMs) status = 'current';

    let statusTag = null;
    let durationLabel = null;
    let dateText = item.dateRangeText;

    if (status === 'upcoming') {
      dateText = item.upcomingDateText || item.dateRangeText;
      const diffDays = Math.round((sMs - buildMs) / 86400000);
      if (diffDays > 60) {
        statusTag = `Starts in ${Math.round(diffDays / 30)} months`;
      } else if (diffDays >= 2) {
        statusTag = `Starts in ${diffDays} days`;
      } else if (diffDays === 1) {
        statusTag = 'Starts tomorrow';
      } else {
        statusTag = 'Starts today';
      }
    } else if (status === 'current') {
      const mo = inclusiveMonths(sMs, buildMs);
      durationLabel = `${mo} mo so far`;
      statusTag = `Ongoing · ${mo} mo so far`;
    } else {
      const mo = inclusiveMonths(sMs, eMs);
      durationLabel = `${mo} mo`;
    }

    let tracksSummary = null;
    if (item.tracks) {
      const trackParts = item.tracks.map((trItem) => `${trItem.label} ${inclusiveMonths(parseUtc(trItem.start), parseUtc(trItem.end))} mo`);
      tracksSummary = `${item.tracks.length} tracks: ${trackParts.join(' · ')}`;
    }

    return { ...item, status, sMs, eMs, dateText, durationLabel, statusTag, tracksSummary };
  });

  // Distinct calendar months touched by union of all experience intervals up to buildDate
  const touchedMonths = new Set();
  for (const it of items) {
    if (it.sMs > buildMs) continue;
    const sd = new Date(it.sMs);
    const startYM = sd.getUTCFullYear() * 12 + sd.getUTCMonth();
    const endDate = it.status === 'current' ? bd : new Date(Math.min(it.eMs, buildMs));
    const endYM = endDate.getUTCFullYear() * 12 + endDate.getUTCMonth();
    for (let ym = startYM; ym <= endYM; ym++) {
      touchedMonths.add(ym);
    }
  }

  const currentItem = items.find((i) => i.status === 'current');
  const upcomingItem = items.find((i) => i.status === 'upcoming');
  let statusCell = { type: 'open', text: 'Open to opportunities' };
  if (currentItem) {
    statusCell = { type: 'current', text: `Currently at ${currentItem.shortOrg}` };
  } else if (upcomingItem) {
    const ud = new Date(upcomingItem.sMs);
    statusCell = {
      type: 'upcoming',
      text: `Joining ${upcomingItem.shortOrg} · ${MONTHS_SHORT[ud.getUTCMonth()]} ${ud.getUTCFullYear()}`,
    };
  }

  const todayInsertIdx = items.findIndex((i) => i.status !== 'upcoming');

  return {
    buildDateStr,
    buildMs,
    todayLabel,
    organisations: items.length,
    monthsInIndustry: touchedMonths.size,
    statusCell,
    todayInsertIdx: todayInsertIdx === -1 ? items.length : todayInsertIdx,
    items,
  };
}

// ---------------------------------------------------------------------------
// Premium Section Heading SVG (900 x 84)
// ---------------------------------------------------------------------------
function buildHeadingSvg(themeName) {
  const th = THEMES[themeName];
  const id = `exph-${themeName}`;
  const W = 900;
  const H = 84;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'hd' : 'hl');
  const lineW = 220;
  const lineX1 = (W - lineW) / 2;
  const lineX2 = lineX1 + lineW;
  const hiW = 48;

  const eyebrowPath = tr.render('mono500', EXPERIENCE.eyebrow, W / 2, 22, 10.5, { anchor: 'middle', letterSpacing: 0.16, fill: th.accent });
  const titlePath = tr.render('inter600', EXPERIENCE.heading, W / 2, 56, 30, { anchor: 'middle', fill: th.textPrimary });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${EXPERIENCE.eyebrow} — ${EXPERIENCE.heading}</title>
  <desc>Section heading for Experience timeline</desc>
  <style>
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><rect x="${lineX1}" y="68" width="${lineW}" height="6"/></clipPath>
    ${tr.defsMarkup()}
  </defs>
  ${eyebrowPath}
  ${titlePath}
  <line x1="${lineX1}" y1="71" x2="${lineX2}" y2="71" stroke="${th.hairline}" stroke-width="1.5"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="${lineX1}" y="70" width="${hiW}" height="2" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${lineX1};${lineX2 - hiW};${lineX1}" dur="6s" repeatCount="indefinite"/>
    </rect>
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Experience Timeline SVG Renderer (900 x ~810)
// ---------------------------------------------------------------------------
function buildExperienceSvg(themeName, state) {
  const th = THEMES[themeName];
  const id = `exp-${themeName}`;
  const W = 900;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'e' : 'f');
  const backParts = [];
  const cardParts = [];
  const clipDefs = [];

  // A. Stats Strip (12px outer edge padding)
  backParts.push(`<rect x="12.5" y="12.5" width="${W - 25}" height="83" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
  backParts.push(`<line x1="28" y1="13.5" x2="${W - 28}" y2="13.5" stroke="${th.topHi}" stroke-width="1"/>`);
  backParts.push(`<line x1="260" y1="28" x2="260" y2="80" stroke="${th.hairline}" stroke-width="1"/>`);
  backParts.push(`<line x1="524" y1="28" x2="524" y2="80" stroke="${th.hairline}" stroke-width="1"/>`);

  backParts.push(tr.render('inter600', String(state.organisations), 42, 58, 32, { fill: th.textPrimary }));
  backParts.push(tr.render('inter500', 'Organisations', 42, 78, 12, { fill: th.textSecondary }));
  backParts.push(tr.render('inter600', String(state.monthsInIndustry), 292, 58, 32, { fill: th.textPrimary }));
  backParts.push(tr.render('inter500', 'Months in industry', 292, 78, 12, { fill: th.textSecondary }));

  if (state.statusCell.type === 'current') {
    backParts.push(`<circle cx="562" cy="54" r="5" fill="${th.green}"><animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/></circle>`);
    backParts.push(tr.render('inter600', state.statusCell.text, 578, 59, 16, { fill: th.textPrimary }));
  } else if (state.statusCell.type === 'upcoming') {
    backParts.push(lucideGlyph('clock', 18, 554, 44, th.accent, `${id}-clk`));
    backParts.push(tr.render('inter600', state.statusCell.text, 580, 58, 15.5, { fill: th.textPrimary }));
  } else {
    backParts.push(tr.render('inter600', state.statusCell.text, 556, 58, 15.5, { fill: th.textPrimary }));
  }
  backParts.push(tr.render('inter500', 'Current status', 556, 78, 12, { fill: th.textSecondary }));

  // B. Time-Scale Axis Header (aligned to card right-hand range bar x=648..868, w=220)
  const barX = 648;
  const barW = 220;
  const axStartMs = parseUtc(EXPERIENCE.axisStart);
  const axEndMs = parseUtc(EXPERIENCE.axisEnd);
  const xForMs = (ms) => barX + Math.max(0, Math.min(1, (ms - axStartMs) / (axEndMs - axStartMs))) * barW;

  const axisY = 128;
  backParts.push(`<line x1="${barX}" y1="${axisY}" x2="${barX + barW}" y2="${axisY}" stroke="${th.hairline}" stroke-width="1"/>`);
  const ticks = [
    { d: '2025-01-01', lbl: '2025' },
    { d: '2025-07-01', lbl: '' },
    { d: '2026-01-01', lbl: '2026' },
    { d: '2026-07-01', lbl: '' },
    { d: '2027-01-01', lbl: '2027' },
  ];
  for (const t of ticks) {
    const tx = xForMs(parseUtc(t.d)).toFixed(1);
    backParts.push(`<line x1="${tx}" y1="${axisY - 4}" x2="${tx}" y2="${axisY + 4}" stroke="${th.hairline}" stroke-width="1"/>`);
    if (t.lbl) {
      backParts.push(tr.render('mono500', t.lbl, +tx, axisY - 8, 10, { anchor: 'middle', fill: th.textTertiary }));
    }
  }

  // C. Layout geometry (newest first)
  const spineX = 38;
  const cardX = 68;
  const cardW = 820;
  const cardH = 142;
  const cardGap = 14;
  let curY = 146;

  const cardTops = [];
  const nodeYs = [];
  let todayLineY = null;

  state.items.forEach((item, idx) => {
    if (idx === state.todayInsertIdx) {
      if (item.status === 'current') {
        todayLineY = curY - 4;
      } else {
        todayLineY = curY + 6;
        curY += 22;
      }
    }
    cardTops.push(curY);
    nodeYs.push(curY + cardH / 2);
    curY += cardH + cardGap;
  });

  const spineTopY = nodeYs[0] - 28;
  const spineBotY = nodeYs[nodeYs.length - 1] + 28;
  const spineLen = spineBotY - spineTopY;
  const lastCardBottom = cardTops[cardTops.length - 1] + cardH;
  const gridOpacity = themeName === 'dark' ? '0.07' : '0.09';
  const todayBarX = xForMs(state.buildMs).toFixed(1);

  // Z-ORDER LAYER 1 (BACK): Full-height vertical gridlines & vertical Today dashed line behind cards
  const backGridD = ticks.map((t) => `M${xForMs(parseUtc(t.d)).toFixed(1)} ${axisY}V${lastCardBottom}`).join('');
  backParts.push(`<path d="${backGridD}" stroke="${th.textPrimary}" stroke-opacity="${gridOpacity}" stroke-width="1"/>`);
  backParts.push(`<line x1="${todayBarX}" y1="${axisY}" x2="${todayBarX}" y2="${lastCardBottom}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="5 4"/>`);

  // Spine base hairline + upward 8s career pulse
  backParts.push(`<line x1="${spineX}" y1="${spineTopY}" x2="${spineX}" y2="${spineBotY}" stroke="${th.hairline}" stroke-width="2"/>`);
  backParts.push(
    `<line x1="${spineX}" y1="${spineBotY}" x2="${spineX}" y2="${spineTopY}" stroke="${th.accent}" stroke-width="2" stroke-dasharray="48 ${spineLen + 60}" opacity="0.85">` +
      `<animate attributeName="stroke-dashoffset" values="48;-${spineLen + 48}" dur="8s" repeatCount="indefinite"/>` +
    `</line>`
  );
  backParts.push(tr.render('mono500', state.items[0].status === 'current' ? 'Present' : 'Next', spineX, spineTopY - 8, 9.5, { anchor: 'middle', fill: th.textTertiary }));
  backParts.push(tr.render('mono500', 'Dec 2024', spineX, spineBotY + 14, 9.5, { anchor: 'middle', fill: th.textTertiary }));

  // Horizontal Today marker line + pill (in gap between cards)
  if (todayLineY !== null) {
    backParts.push(
      `<line x1="${cardX}" y1="${todayLineY}" x2="${cardX + cardW}" y2="${todayLineY}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="5 4">` +
        `<animate attributeName="stroke-dashoffset" values="0;-18" dur="6s" repeatCount="indefinite"/>` +
      `</line>`
    );
    const pillW = Math.ceil(measureText(FONTS.mono500, state.todayLabel, 10)) + 18;
    backParts.push(`<rect x="${cardX + 14}" y="${todayLineY - 10}" width="${pillW}" height="20" rx="10" fill="${th.surfTop}" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>`);
    backParts.push(tr.render('mono500', state.todayLabel, cardX + 23, todayLineY + 3.5, 10, { fill: th.accent }));
  }

  // Z-ORDER LAYER 2 & 3: Opaque Card Surfaces, Clipped Track Grid/Today Tick, and Card Content
  state.items.forEach((item, idx) => {
    const cy = cardTops[idx];
    const ny = nodeYs[idx];
    const sheenBegin = (idx * 0.6).toFixed(1);
    const nodeFlashBegin = ((state.items.length - 1 - idx) * 1.6).toFixed(1);

    // Spine node
    if (item.status === 'current') {
      cardParts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="none" stroke="${th.green}" stroke-width="1.5"><animate attributeName="r" values="7;13;7" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0;0.8" dur="3s" repeatCount="indefinite"/></circle>`);
      cardParts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="${th.green}"/>`);
    } else if (item.status === 'upcoming') {
      cardParts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="${th.surfBot}" stroke="${th.accent}" stroke-width="1.8" stroke-dasharray="3 2"><animate attributeName="opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite"/></circle>`);
    } else {
      cardParts.push(`<circle cx="${spineX}" cy="${ny}" r="10" fill="none" stroke="${th.accent}" stroke-width="1.5" opacity="0"><animate attributeName="opacity" values="0;0.85;0" keyTimes="0;0.12;0.3" dur="8s" begin="${nodeFlashBegin}s" repeatCount="indefinite"/></circle>`);
      cardParts.push(`<circle cx="${spineX}" cy="${ny}" r="6.5" fill="${th.accent}"/>`);
    }

    // Opaque Card Surface (hides global gridlines/Today line behind card text)
    cardParts.push(`<rect x="${cardX + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
    cardParts.push(`<line x1="${cardX + 16}" y1="${cy + 1.5}" x2="${cardX + cardW - 16}" y2="${cy + 1.5}" stroke="${th.topHi}" stroke-width="1"/>`);

    // Left block: Org, Role, Description (balanced 2-line wrap), Chips
    const lx = cardX + 18;
    const textMaxW = barX - 24 - lx;
    cardParts.push(tr.render('inter600', item.org, lx, cy + 28, 17, { fill: th.textPrimary }));
    cardParts.push(tr.render('inter500', item.role, lx, cy + 48, 13.5, { fill: th.textSecondary }));

    const descLines = wrapBalanced(FONTS.inter500, item.description, 12.5, textMaxW);
    descLines.slice(0, 2).forEach((line, lIdx) => {
      cardParts.push(tr.render('inter500', line, lx, cy + 70 + lIdx * 17, 12.5, { fill: th.textTertiary }));
    });

    let chipX = lx;
    const chipY = cy + cardH - 32;
    for (const chip of item.chips) {
      const cw = Math.ceil(measureText(FONTS.inter500, chip, 11)) + 18;
      if (chipX + cw > barX - 24) break;
      cardParts.push(`<rect x="${chipX}" y="${chipY}" width="${cw}" height="21" rx="10.5" fill="none" stroke="${th.pillBdr}" stroke-width="1"/>`);
      cardParts.push(tr.render('inter500', chip, chipX + 9, chipY + 14, 11, { fill: th.textSecondary }));
      chipX += cw + 6;
    }

    // Right block: Date + Duration, (optional tracks summary), Status / Location / Certificate pills, Range Bar
    const rxEnd = barX + barW;
    if (item.durationLabel) {
      const durStr = ` · ${item.durationLabel}`;
      const durW = measureText(FONTS.inter500, durStr, 12.5);
      cardParts.push(tr.render('inter500', durStr, rxEnd, cy + 25, 12.5, { anchor: 'end', fill: th.textSecondary }));
      cardParts.push(tr.render('inter500', item.dateText, rxEnd - durW, cy + 25, 13, { anchor: 'end', fill: th.textPrimary }));
    } else {
      cardParts.push(tr.render('inter500', item.dateText, rxEnd, cy + 25, 13, { anchor: 'end', fill: th.textPrimary }));
    }

    let nextRightY = cy + 33;
    if (item.tracksSummary) {
      cardParts.push(tr.render('inter500', item.tracksSummary, rxEnd, cy + 40, 10.5, { anchor: 'end', fill: th.textTertiary }));
      nextRightY = cy + 48;
    }

    // Status pill (Caterpillar upcoming or ongoing)
    if (item.statusTag) {
      const stW = Math.ceil(measureText(FONTS.mono500, item.statusTag, 9.5, { letterSpacing: 0.04 })) + 14;
      const isCur = item.status === 'current';
      const stStroke = isCur ? th.green : th.accent;
      const stFill = isCur ? 'none' : th.accentSoft;
      cardParts.push(`<rect x="${rxEnd - stW}" y="${nextRightY}" width="${stW}" height="19" rx="9.5" fill="${stFill}" stroke="${stStroke}" stroke-opacity="0.55" stroke-width="1"/>`);
      cardParts.push(tr.render('mono500', item.statusTag, rxEnd - stW / 2, nextRightY + 12.5, 9.5, { anchor: 'middle', letterSpacing: 0.04, fill: isCur ? th.green : th.accent }));
      nextRightY += 24;
    }

    // Location pill
    const locW = Math.ceil(measureText(FONTS.inter500, item.location, 11)) + 28;
    const locX = rxEnd - locW;
    cardParts.push(`<rect x="${locX}" y="${nextRightY}" width="${locW}" height="21" rx="10.5" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>`);
    cardParts.push(lucideGlyph(item.remote ? 'laptop' : 'map-pin', 11, locX + 8, nextRightY + 5, th.textSecondary, `${id}-loc-${idx}`));
    cardParts.push(tr.render('inter500', item.location, locX + 22, nextRightY + 14, 11, { fill: th.textSecondary }));
    nextRightY += 25;

    // Certificate chip under location pill
    if (item.certificates > 0) {
      const certLabel = item.certificates === 1 ? '1 certificate' : `${item.certificates} certificates`;
      const certW = Math.ceil(measureText(FONTS.inter500, certLabel, 10.5)) + 26;
      const certX = rxEnd - certW;
      cardParts.push(`<rect x="${certX}" y="${nextRightY}" width="${certW}" height="19" rx="9.5" fill="none" stroke="${th.pillBdr}" stroke-width="1"/>`);
      cardParts.push(lucideGlyph('file-text', 10.5, certX + 7, nextRightY + 4.2, th.textSecondary, `${id}-cert-${idx}`));
      cardParts.push(tr.render('inter500', certLabel, certX + 20, nextRightY + 13, 10.5, { fill: th.textSecondary }));
    }

    // Track rectangle & clipped internal gridlines + Today tick (2 x 14 px)
    const barY = cy + cardH - 22;
    const trackTop = item.tracks ? barY - 8 : barY;
    const trackBot = item.tracks ? barY + 5.5 : barY + 8;
    const clipId = `${id}-tclip-${idx}`;
    clipDefs.push(`<clipPath id="${clipId}"><rect x="${barX - 1}" y="${trackTop - 6}" width="${barW + 2}" height="${trackBot - trackTop + 12}"/></clipPath>`);

    const inTrackGrid = ticks.map((t) => `M${xForMs(parseUtc(t.d)).toFixed(1)} ${trackTop - 6}V${trackBot + 6}`).join('');
    cardParts.push(
      `<g clip-path="url(#${clipId})">` +
        `<path d="${inTrackGrid}" stroke="${th.textPrimary}" stroke-opacity="${gridOpacity}" stroke-width="1"/>` +
        `<line x1="${todayBarX}" y1="${trackTop - 6}" x2="${todayBarX}" y2="${trackBot + 6}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="5 4"/>` +
      `</g>`
    );

    if (item.tracks) {
      item.tracks.forEach((trItem, tIdx) => {
        const ty = barY - 8 + tIdx * 5;
        const tx1 = xForMs(parseUtc(trItem.start));
        const tx2 = xForMs(parseUtc(trItem.end));
        const tw = Math.max(8, tx2 - tx1);
        cardParts.push(`<rect x="${barX}" y="${ty}" width="${barW}" height="3.5" rx="1.75" fill="${th.trackBg}"/>`);
        cardParts.push(`<rect x="${tx1.toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="3.5" rx="1.75" fill="${th.accent}" opacity="0.9"/>`);
      });
    } else if (item.present) {
      const bx1 = xForMs(item.sMs);
      const bx2 = barX + barW;
      const bw = Math.max(12, bx2 - bx1);
      cardParts.push(`<rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4" fill="${th.trackBg}"/>`);
      if (item.status === 'upcoming') {
        cardParts.push(`<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="url(#${id}-open-soft)" stroke="url(#${id}-open-fade)" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      } else {
        cardParts.push(`<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="url(#${id}-open-fade)"/>`);
        cardParts.push(`<circle cx="${bx1.toFixed(1)}" cy="${barY + 4}" r="3.5" fill="${th.green}"/>`);
      }
      // Small chevron cap for open-ended bar
      cardParts.push(`<path d="M${(bx2 - 7).toFixed(1)} ${barY + 1.5} L${(bx2 - 3.5).toFixed(1)} ${barY + 4} L${(bx2 - 7).toFixed(1)} ${barY + 6.5}" fill="none" stroke="${th.accent}" stroke-opacity="0.7" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`);
    } else {
      const bx1 = xForMs(item.sMs);
      const bx2 = xForMs(item.eMs);
      const bw = Math.max(10, bx2 - bx1);
      cardParts.push(`<rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4" fill="${th.trackBg}"/>`);
      cardParts.push(`<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="${th.accent}" opacity="0.9"/>`);
      cardParts.push(
        `<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="#ffffff" opacity="0">` +
          `<animate attributeName="opacity" values="0;0.35;0;0" keyTimes="0;0.1;0.25;1" dur="10s" begin="${sheenBegin}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
    }

    // Small 2x14px accent tick on each track at Today x-position
    const tickMidY = (trackTop + trackBot) / 2;
    cardParts.push(`<rect x="${(+todayBarX - 1).toFixed(1)}" y="${(tickMidY - 7).toFixed(1)}" width="2" height="14" rx="1" fill="${th.accent}"/>`);
  });

  // Top axis Today dot
  cardParts.push(`<circle cx="${todayBarX}" cy="${axisY}" r="3" fill="${th.accent}"/>`);

  const totalH = curY + 20;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${totalH}" viewBox="0 0 ${W} ${totalH}" role="img">
  <title>Experience Timeline — Akash S</title>
  <desc>4 organisations, ${state.monthsInIndustry} months in industry (${state.statusCell.text})</desc>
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
    <linearGradient id="${id}-open-fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.95"/>
      <stop offset="70%" stop-color="${th.accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-open-soft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    ${clipDefs.join('\n    ')}
    ${tr.defsMarkup()}
  </defs>
  ${backParts.join('')}
  ${cardParts.join('')}
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
const contrastSummary = verifyThemeContrast();
console.log('Contrast QA (WCAG >=4.5 body, >=3.0 UI):', JSON.stringify(contrastSummary));

const buildDate = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const state = computeExperienceState(buildDate);

console.log(`BUILD_DATE=${state.buildDateStr} | months=${state.monthsInIndustry} | status="${state.statusCell.text}" | catTag="${state.items[0].statusTag}" | todayIdx=${state.todayInsertIdx} | caterpillar=${state.items[0].status}`);

for (const theme of ['dark', 'light']) {
  const headPath = path.join(OUT_DIR, `heading-experience-${theme}.svg`);
  fs.writeFileSync(headPath, buildHeadingSvg(theme), 'utf8');

  const outPath = path.join(OUT_DIR, `experience-timeline-${theme}.svg`);
  fs.writeFileSync(outPath, buildExperienceSvg(theme, state), 'utf8');
  console.log(`  wrote ${path.relative(ROOT, outPath)} (${fs.statSync(outPath).size} bytes) & heading (${fs.statSync(headPath).size} bytes)`);
}

const altParts = state.items.map((i) => `${i.shortOrg} (${i.dateText}${i.statusTag ? `, ${i.statusTag}` : i.durationLabel ? `, ${i.durationLabel}` : ''})`);
const altText = `Experience timeline: ${altParts.join(', ')}. ${state.monthsInIndustry} months in industry.`;
fs.writeFileSync(path.join(OUT_DIR, 'experience.alt.txt'), altText + '\n', 'utf8');
