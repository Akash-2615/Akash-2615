/**
 * build_experience.mjs — Data-driven, animated Experience Timeline SVG generator.
 *
 * Generates:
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
import { matrixLayer, glowFilterDef, breathingGlowBorder, heartbeatFilterDef, heartbeatStrokeMarkup } from './lib/matrix.mjs';
import { buildDiamondHeaderParts } from './lib/diamond_header.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'experience');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Single Source of Truth Config (exact wording preserved)
// ---------------------------------------------------------------------------
const EXPERIENCE = {
  axisStart: '2024-11-01', // 1-month padding before Dec 2024
  axisEnd: '2027-07-31',   // 1-month padding after Jun 2027
  items: [
    {
      id: 'caterpillar',
      org: 'Caterpillar Inc.',
      shortOrg: 'Caterpillar',
      role: 'Student & Graduate Intern',
      // <!-- VERIFY: Jan 2027 – Present is after 2026-12-20, so treated as upcoming until Jan 2027 -->
      dateLabel: 'Jan 2027 – Present',
      start: '2027-01-01',
      end: '2027-06-30',
      present: true,
      location: 'Bengaluru, India',
      remote: false,
      description: 'Contributing to engineering and technology initiatives across AI/ML and industrial systems.',
      chips: ['AI/ML', 'Industrial systems'],
    },
    {
      id: 'netix',
      org: 'NETIX.AI',
      shortOrg: 'NETIX.AI',
      role: 'Machine Learning Engineer Intern',
      dateLabel: 'Jun 2025 – Dec 2025',
      start: '2025-06-01',
      end: '2025-12-31',
      present: false,
      location: 'Coimbatore, India',
      remote: false,
      description: 'Contributed to ML/AI engineering initiatives, model development, data processing, and workflow integration.',
      chips: ['Model development', 'Data processing', 'Workflow integration'],
    },
    {
      id: 'plasmid',
      org: 'Plasmid Innovation Ltd.',
      shortOrg: 'Plasmid Innovation',
      role: 'Machine Learning Intern',
      dateLabel: 'Mar 2025 – May 2025',
      start: '2025-03-01',
      end: '2025-05-31',
      present: false,
      location: 'Remote',
      remote: true,
      description: 'Applied machine learning concepts to industrial projects and practical engineering problems.',
      chips: ['Applied ML', 'Industrial problems'],
    },
    {
      id: 'novitech',
      org: 'Novitech R&D Private Limited',
      shortOrg: 'Novitech R&D',
      role: 'ML, AI & Data Analytics Intern',
      dateLabel: 'Dec 2024 – Apr 2025',
      start: '2024-12-01',
      end: '2025-04-30',
      present: false,
      location: 'Remote',
      remote: true,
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
    accentSoft: 'rgba(88,182,255,0.16)',
    trackBg: 'rgba(255,255,255,0.07)',
    green: '#3fb950',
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
    accentSoft: 'rgba(9,105,218,0.12)',
    trackBg: 'rgba(31,35,40,0.08)',
    green: '#1a7f37',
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

function wrapBalanced(font, text, size, maxW) {
  if (measureText(font, text, size) <= maxW) return [text];
  const words = text.split(/\s+/);
  let best = null;
  let bestDiff = Infinity;
  // Never leave a single-word last line (k <= words.length - 2)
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
  // Fallback greedy 2-line wrap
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

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------------------------------------------------------------------------
// Date & Industry Months Computation
// ---------------------------------------------------------------------------
function parseUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function computeExperienceState(buildDateStr) {
  const buildMs = parseUtc(buildDateStr);
  const bd = new Date(buildMs);
  const buildYM = bd.getUTCFullYear() * 12 + bd.getUTCMonth();
  const todayLabel = `Today · ${MONTHS_SHORT[bd.getUTCMonth()]} ${bd.getUTCFullYear()}`;

  const items = EXPERIENCE.items.map((item) => {
    const sMs = parseUtc(item.start);
    const eMs = parseUtc(item.end);
    let status = 'completed';
    if (sMs > buildMs) status = 'upcoming';
    else if (item.present || eMs >= buildMs) status = 'current';
    return { ...item, status, sMs, eMs };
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

  // Determine Today marker insertion index (before first non-upcoming item)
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
// SVG Renderer (900 x 726)
// ---------------------------------------------------------------------------
function buildExperienceSvg(themeName, state) {
  const th = THEMES[themeName];
  const id = `exp-${themeName}`;
  const W = 900;
  const HDR_H = 68;
  const tr = createTextRenderer(FONTS, themeName === 'dark' ? 'e' : 'f');
  const expHdr = buildDiamondHeaderParts({
    titleText: 'EXPERIENCE TIMELINE',
    font: FONTS.timesBold,
    themeName,
    idPrefix: 'exph',
    W: 900,
    H: 70,
  });
  const hdrParts = [expHdr.markup];

  const parts = [];

  // A. Stats Strip (12px outer edge padding)
  parts.push(`<rect x="12.5" y="12.5" width="${W - 25}" height="83" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
  parts.push(breathingGlowBorder(12.5, 12.5, W - 25, 83, 14, th.accent, `${id}-bglow`, 0));
  parts.push(`<line x1="28" y1="13.5" x2="${W - 28}" y2="13.5" stroke="${th.topHi}" stroke-width="1"/>`);
  parts.push(`<line x1="260" y1="28" x2="260" y2="80" stroke="${th.hairline}" stroke-width="1"/>`);
  parts.push(`<line x1="524" y1="28" x2="524" y2="80" stroke="${th.hairline}" stroke-width="1"/>`);

  // Cell 1
  parts.push(tr.render('inter600', String(state.organisations), 42, 58, 32, { fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'Organisations', 42, 78, 12, { fill: th.textSecondary }));
  // Cell 2
  parts.push(tr.render('inter600', String(state.monthsInIndustry), 292, 58, 32, { fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'Months in industry', 292, 78, 12, { fill: th.textSecondary }));
  // Cell 3 (Status)
  if (state.statusCell.type === 'current') {
    parts.push(`<circle cx="562" cy="54" r="5" fill="${th.green}"><animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/></circle>`);
    parts.push(tr.render('inter600', state.statusCell.text, 578, 59, 16, { fill: th.textPrimary }));
  } else if (state.statusCell.type === 'upcoming') {
    parts.push(lucideGlyph('clock', 18, 554, 44, th.accent, `${id}-clk`));
    parts.push(tr.render('inter600', state.statusCell.text, 580, 58, 15.5, { fill: th.textPrimary }));
  } else {
    parts.push(tr.render('inter600', state.statusCell.text, 556, 58, 15.5, { fill: th.textPrimary }));
  }
  parts.push(tr.render('inter500', 'Current status', 556, 78, 12, { fill: th.textSecondary }));

  // B. Time-Scale Axis Header (aligned to card right-hand range bar x=648..868, w=220)
  const barX = 648;
  const barW = 220;
  const axStartMs = parseUtc(EXPERIENCE.axisStart);
  const axEndMs = parseUtc(EXPERIENCE.axisEnd);
  const xForMs = (ms) => barX + Math.max(0, Math.min(1, (ms - axStartMs) / (axEndMs - axStartMs))) * barW;

  const axisY = 128;
  parts.push(`<line x1="${barX}" y1="${axisY}" x2="${barX + barW}" y2="${axisY}" stroke="${th.hairline}" stroke-width="1"/>`);
  const ticks = [
    { d: '2025-01-01', lbl: '2025' },
    { d: '2025-07-01', lbl: '' },
    { d: '2026-01-01', lbl: '2026' },
    { d: '2026-07-01', lbl: '' },
    { d: '2027-01-01', lbl: '2027' },
  ];
  for (const t of ticks) {
    const tx = xForMs(parseUtc(t.d)).toFixed(1);
    parts.push(`<line x1="${tx}" y1="${axisY - 4}" x2="${tx}" y2="${axisY + 4}" stroke="${th.hairline}" stroke-width="1"/>`);
    if (t.lbl) {
      parts.push(tr.render('mono500', t.lbl, +tx, axisY - 8, 10, { anchor: 'middle', fill: th.textTertiary }));
    }
  }

  // C. Spine & Cards (newest first, >=12px outer padding)
  const spineX = 38;
  const cardX = 68;
  const cardW = 820;
  const cardH = 122;
  const cardGap = 14;
  let curY = 146;

  const cardTops = [];
  const nodeYs = [];
  let todayLineY = null;

  state.items.forEach((item, idx) => {
    // Insert Today marker before first non-upcoming item (if not current, between cards; if current, at top edge)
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

  // Spine base hairline + upward 8s career pulse
  parts.push(`<line x1="${spineX}" y1="${spineTopY}" x2="${spineX}" y2="${spineBotY}" stroke="${th.hairline}" stroke-width="2"/>`);
  parts.push(
    `<line x1="${spineX}" y1="${spineBotY}" x2="${spineX}" y2="${spineTopY}" stroke="${th.accent}" stroke-width="2" stroke-dasharray="48 ${spineLen + 60}" opacity="0.85">` +
      `<animate attributeName="stroke-dashoffset" values="48;-${spineLen + 48}" dur="8s" repeatCount="indefinite"/>` +
    `</line>`
  );

  // Footer / Top spine captions
  parts.push(tr.render('mono500', state.items[0].status === 'current' ? 'Present' : 'Next', spineX, spineTopY - 8, 9.5, { anchor: 'middle', fill: th.textTertiary }));
  parts.push(tr.render('mono500', 'Dec 2024', spineX, spineBotY + 14, 9.5, { anchor: 'middle', fill: th.textTertiary }));

  // Today marker line + pill
  if (todayLineY !== null) {
    parts.push(
      `<line x1="${cardX}" y1="${todayLineY}" x2="${cardX + cardW}" y2="${todayLineY}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="5 4">` +
        `<animate attributeName="stroke-dashoffset" values="0;-18" dur="6s" repeatCount="indefinite"/>` +
      `</line>`
    );
    const pillW = Math.ceil(measureText(FONTS.mono500, state.todayLabel, 10)) + 18;
    parts.push(`<rect x="${cardX + 14}" y="${todayLineY - 10}" width="${pillW}" height="20" rx="10" fill="${th.surfTop}" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1"/>`);
    parts.push(tr.render('mono500', state.todayLabel, cardX + 23, todayLineY + 3.5, 10, { fill: th.accent }));
  }

  // Pre-compute vertical Today marker x & gridline bottom
  const lastCardBottom = cardTops[cardTops.length - 1] + cardH;
  const gridOpacity = themeName === 'dark' ? '0.06' : '0.08';
  const todayBarX = xForMs(state.buildMs).toFixed(1);

  // Render Cards & Nodes
  state.items.forEach((item, idx) => {
    const cy = cardTops[idx];
    const ny = nodeYs[idx];
    const sheenBegin = (idx * 0.6).toFixed(1);
    const nodeFlashBegin = ((state.items.length - 1 - idx) * 1.6).toFixed(1);

    // Spine node (14px diameter -> r=7)
    if (item.status === 'current') {
      parts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="none" stroke="${th.green}" stroke-width="1.5"><animate attributeName="r" values="7;13;7" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0;0.8" dur="3s" repeatCount="indefinite"/></circle>`);
      parts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="${th.green}"/>`);
    } else if (item.status === 'upcoming') {
      parts.push(`<circle cx="${spineX}" cy="${ny}" r="7" fill="${th.surfBot}" stroke="${th.accent}" stroke-width="1.8" stroke-dasharray="3 2"><animate attributeName="opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite"/></circle>`);
    } else {
      parts.push(`<circle cx="${spineX}" cy="${ny}" r="10" fill="none" stroke="${th.accent}" stroke-width="1.5" opacity="0"><animate attributeName="opacity" values="0;0.85;0" keyTimes="0;0.12;0.3" dur="8s" begin="${nodeFlashBegin}s" repeatCount="indefinite"/></circle>`);
      parts.push(`<circle cx="${spineX}" cy="${ny}" r="6.5" fill="${th.accent}"/>`);
    }

    // Card surface
    parts.push(`<rect x="${cardX + 0.5}" y="${cy + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="14" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>`);
    parts.push(breathingGlowBorder(cardX + 0.5, cy + 0.5, cardW - 1, cardH - 1, 14, th.accent, `${id}-bglow`, (idx + 1) * 0.45));
    parts.push(`<line x1="${cardX + 16}" y1="${cy + 1.5}" x2="${cardX + cardW - 16}" y2="${cy + 1.5}" stroke="${th.topHi}" stroke-width="1"/>`);

    // Faint vertical gridlines (6% dark / 8% light) & vertical Today marker inside bar column of this card
    const gridD = ticks.map((t) => `M${xForMs(parseUtc(t.d)).toFixed(1)} ${cy + 1}v${cardH - 2}`).join('');
    parts.push(`<path d="${gridD}" stroke="${th.textPrimary}" stroke-opacity="${gridOpacity}" stroke-width="1"/>`);
    parts.push(`<line x1="${todayBarX}" y1="${cy + 1}" x2="${todayBarX}" y2="${cy + cardH - 1}" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="5 4"/>`);

    // Left block: Org, Role, Description (balanced 2-line wrap up to 24px before barX), Chips
    const lx = cardX + 18;
    const textMaxW = barX - 24 - lx;
    parts.push(tr.render('inter600', item.org, lx, cy + 28, 17, { fill: th.textPrimary }));
    parts.push(tr.render('inter500', item.role, lx, cy + 48, 13.5, { fill: th.textSecondary }));

    const descLines = wrapBalanced(FONTS.inter500, item.description, 12.5, textMaxW);
    descLines.slice(0, 2).forEach((line, lIdx) => {
      parts.push(tr.render('inter500', line, lx, cy + 68 + lIdx * 16.5, 12.5, { fill: th.textTertiary }));
    });

    // Chips (static, checked against barX - 24)
    let chipX = lx;
    const chipY = cy + cardH - 28;
    for (const chip of item.chips) {
      const cw = Math.ceil(measureText(FONTS.inter500, chip, 11)) + 18;
      if (chipX + cw > barX - 24) break;
      parts.push(`<rect x="${chipX}" y="${chipY}" width="${cw}" height="21" rx="10.5" fill="none" stroke="${th.pillBdr}" stroke-width="1"/>`);
      parts.push(tr.render('inter500', chip, chipX + 9, chipY + 14, 11, { fill: th.textSecondary }));
      chipX += cw + 6;
    }

    // Right block: Dates, Upcoming badge, Location pill, Mini Range Bar (x = 650..870)
    const rxEnd = barX + barW;
    parts.push(tr.render('inter500', item.dateLabel, rxEnd, cy + 26, 13, { anchor: 'end', fill: th.textPrimary }));

    if (item.status === 'upcoming') {
      const upW = Math.ceil(measureText(FONTS.mono500, 'UPCOMING', 9.5, { letterSpacing: 0.08 })) + 14;
      parts.push(`<rect x="${rxEnd - upW}" y="${cy + 34}" width="${upW}" height="18" rx="9" fill="${th.accentSoft}" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1"/>`);
      parts.push(tr.render('mono500', 'UPCOMING', rxEnd - upW / 2, cy + 46, 9.5, { anchor: 'middle', letterSpacing: 0.08, fill: th.accent }));
    }

    const locW = Math.ceil(measureText(FONTS.inter500, item.location, 11)) + 28;
    const locX = rxEnd - locW;
    const locY = item.status === 'upcoming' ? cy + 58 : cy + 38;
    parts.push(`<rect x="${locX}" y="${locY}" width="${locW}" height="21" rx="10.5" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>`);
    parts.push(lucideGlyph(item.remote ? 'laptop' : 'map-pin', 11, locX + 8, locY + 5, th.textSecondary, `${id}-loc-${idx}`));
    parts.push(tr.render('inter500', item.location, locX + 22, locY + 14, 11, { fill: th.textSecondary }));

    // Mini range bar(s) on shared time scale
    const barY = cy + cardH - 22;
    if (item.tracks) {
      // Three thin stacked bars for Novitech ML / AI / Data Analytics tracks
      item.tracks.forEach((trItem, tIdx) => {
        const ty = barY - 8 + tIdx * 5;
        const tx1 = xForMs(parseUtc(trItem.start));
        const tx2 = xForMs(parseUtc(trItem.end));
        const tw = Math.max(8, tx2 - tx1);
        parts.push(`<rect x="${barX}" y="${ty}" width="${barW}" height="3.5" rx="1.75" fill="${th.trackBg}"/>`);
        parts.push(`<rect x="${tx1.toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="3.5" rx="1.75" fill="${th.accent}" opacity="0.9"/>`);
      });
    } else {
      const bx1 = xForMs(item.sMs);
      const bx2 = xForMs(item.eMs);
      const bw = Math.max(10, bx2 - bx1);
      parts.push(`<rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4" fill="${th.trackBg}"/>`);
      if (item.status === 'upcoming') {
        parts.push(`<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="${th.accentSoft}" stroke="${th.accent}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      } else {
        parts.push(`<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="${th.accent}" opacity="0.9"/>`);
        if (item.status === 'current') {
          parts.push(`<circle cx="${bx2.toFixed(1)}" cy="${barY + 4}" r="4.5" fill="${th.green}"/>`);
        }
      }
      // 10s soft sheen sweep across bar
      parts.push(
        `<rect x="${bx1.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="8" rx="4" fill="#ffffff" opacity="0">` +
          `<animate attributeName="opacity" values="0;0.35;0;0" keyTimes="0;0.1;0.25;1" dur="10s" begin="${sheenBegin}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
    }
  });

  // Vertical Today marker & faint gridlines in gaps between axisY and lastCardBottom + axis dot
  const topGridD = ticks.map((t) => `M${xForMs(parseUtc(t.d)).toFixed(1)} ${axisY}V${cardTops[0]}`).join('');
  parts.push(`<path d="${topGridD}" stroke="${th.textPrimary}" stroke-opacity="${gridOpacity}" stroke-width="1"/>`);
  parts.push(`<line x1="${todayBarX}" y1="${axisY}" x2="${todayBarX}" y2="${lastCardBottom}" stroke="${th.accent}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="5 4"/>`);
  parts.push(`<circle cx="${todayBarX}" cy="${axisY}" r="3" fill="${th.accent}"/>`);

  const totalH = curY + 8 + HDR_H;

  const panelBg = themeName === 'dark' ? '#0a0e14' : '#f0f4f8';
  const panelBdr = themeName === 'dark' ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${totalH}" viewBox="0 0 ${W} ${totalH}" role="img">
  <title>Experience Timeline — Akash S</title>
  <desc>4 organisations, ${state.monthsInIndustry} months in industry (${state.statusCell.text})</desc>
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
    <linearGradient id="${id}-hbase" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.hairline}" stop-opacity="0"/>
      <stop offset="18%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="82%" stop-color="${th.textTertiary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${th.hairline}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-hswp" x1="0" y1="0" x2="1" y2="0">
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
    <clipPath id="${id}-hclip"><rect x="120" y="55" width="660" height="3"/></clipPath>
    <clipPath id="${id}-mclip"><path d="M 1 ${totalH} L 1 18 A 17 17 0 0 1 18 1 L ${W - 18} 1 A 17 17 0 0 1 ${W - 1} 18 L ${W - 1} ${totalH} Z"/></clipPath>
    ${glowFilterDef(`${id}-bglow`)}
    ${heartbeatFilterDef(`${id}-hbf`)}
    ${expHdr.defs}
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  <path d="M 0.5 ${totalH} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${totalH} Z" fill="${panelBg}"/>
  ${matrixLayer(W, totalH, th.accent, { cols: 18, maxOpacity: themeName === 'dark' ? 0.16 : 0.10, clipId: `${id}-mclip` })}
  <path d="M 0.5 ${totalH} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${totalH}" fill="none" stroke="${panelBdr}" stroke-width="1"/>
  ${heartbeatStrokeMarkup(`M 1 ${totalH} L 1 18 A 17 17 0 0 1 18 1 L ${W - 18} 1 A 17 17 0 0 1 ${W - 1} 18 L ${W - 1} ${totalH}`, th.accent, `${id}-hbf`)}
  ${hdrParts.join('')}
  <g transform="translate(0, ${HDR_H})">${parts.join('')}</g>
  </g>
</svg>\n`;
}

function buildExperiencePill(themeName) {
  const th = THEMES[themeName];
  const id = `expp-${themeName}`;
  const W = 900;
  const H = 66;
  const labelText = 'View full experience';
  const labelW = measureText(FONTS.timesBold, labelText, 13.5);
  const pillW = Math.ceil(labelW) + 78;
  const pillH = 38;
  const pillX = Math.round((W - pillW) / 2);
  const pillY = 8;
  const perim = Math.round(2 * (pillW + pillH));
  const panelBg = themeName === 'dark' ? '#0a0e14' : '#f0f4f8';
  const panelBdr = themeName === 'dark' ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';
  const tr = createTextRenderer(FONTS, `xp${themeName[0]}`);
  const labelSvg = tr.render('timesBold', labelText, Math.round(pillX + 33), pillY + 23.5, 13.5, { fill: th.textPrimary });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>View full experience on portfolio</title>
  <desc>Open full experience timeline and certificates on portfolio</desc>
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
    <filter id="${id}-glow" x="-15%" y="-40%" width="130%" height="180%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>
    ${heartbeatFilterDef(`${id}-hbf`)}
    <clipPath id="${id}-mclip"><path d="M 1 0 L 1 ${H - 18} A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} ${H - 18} L ${W - 1} 0 Z"/></clipPath>
    ${tr.defsMarkup()}
  </defs>
  <g class="accent-cycle">
  <path d="M 0.5 0 L 0.5 ${H - 18} A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} ${H - 18} L ${W - 0.5} 0 Z" fill="${panelBg}"/>
  ${matrixLayer(W, H, th.accent, { cols: 18, maxOpacity: themeName === 'dark' ? 0.16 : 0.10, clipId: `${id}-mclip` })}
  <path d="M 0.5 0 L 0.5 ${H - 18} A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} ${H - 18} L ${W - 0.5} 0" fill="none" stroke="${panelBdr}" stroke-width="1"/>
  ${heartbeatStrokeMarkup(`M 1 0 L 1 ${H - 18} A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} ${H - 18} L ${W - 1} 0`, th.accent, `${id}-hbf`)}
  <rect x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19" fill="none" stroke="${th.accent}" stroke-width="2.6" filter="url(#${id}-glow)" opacity="0.22">
    <animate attributeName="opacity" values="0.14;0.52;0.14" dur="3.6s" repeatCount="indefinite"/>
  </rect>
  <rect x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19" fill="url(#${id}-surf)" stroke="${th.accent}" stroke-width="1.1" stroke-opacity="0.45">
    <animate attributeName="stroke-opacity" values="0.35;0.90;0.35" dur="3.6s" repeatCount="indefinite"/>
  </rect>
  <rect x="${pillX + 0.5}" y="${pillY + 0.5}" width="${pillW - 1}" height="${pillH - 1}" rx="19" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-dasharray="110 ${perim}" opacity="0.80">
    <animate attributeName="stroke-dashoffset" values="110;-${perim}" dur="4.5s" repeatCount="indefinite"/>
  </rect>
  <circle cx="${pillX + 22}" cy="${pillY + 19}" r="3" fill="${th.accent}">
    <animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/>
  </circle>
  ${labelSvg}
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0;0 0" keyTimes="0;0.18;0.36;1" dur="4s" repeatCount="indefinite"/>
    <path d="M${pillX + pillW - 28} ${pillY + 19}h9m-3.5-3.5L${pillX + pillW - 19} ${pillY + 19}l-3.5 3.5" fill="none" stroke="${th.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  </g>
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
const buildDate = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const state = computeExperienceState(buildDate);

console.log(`BUILD_DATE=${state.buildDateStr} | months=${state.monthsInIndustry} | status="${state.statusCell.text}" | todayIdx=${state.todayInsertIdx} | caterpillar=${state.items[0].status}`);

for (const theme of ['dark', 'light']) {
  const outPath = path.join(OUT_DIR, `experience-timeline-${theme}.svg`);
  fs.writeFileSync(outPath, buildExperienceSvg(theme, state), 'utf8');
  console.log(`  wrote ${path.relative(ROOT, outPath)} (${fs.statSync(outPath).size} bytes)`);

  const pillPath = path.join(OUT_DIR, `experience-pill-${theme}.svg`);
  fs.writeFileSync(pillPath, buildExperiencePill(theme), 'utf8');
  console.log(`  wrote ${path.relative(ROOT, pillPath)} (${fs.statSync(pillPath).size} bytes)`);
}

const altParts = state.items.map((i) => `${i.shortOrg} (${i.dateLabel}${i.status === 'upcoming' ? ', upcoming' : ''})`);
const altText = `Experience timeline: ${altParts.join(', ')}. ${state.monthsInIndustry} months in industry.`;
fs.writeFileSync(path.join(OUT_DIR, 'experience.alt.txt'), altText + '\n', 'utf8');
