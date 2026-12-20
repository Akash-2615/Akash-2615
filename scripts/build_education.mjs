/**
 * build_education.mjs — Data-driven, animated Education & Timeline SVG generator.
 *
 * Generates:
 *   assets/education/education-dark.svg
 *   assets/education/education-light.svg
 *   assets/education/education.alt.txt
 *
 * Env options:
 *   BUILD_DATE=YYYY-MM-DD   Override current UTC date (for deterministic testing)
 *   PALETTE=system|rose     "system" (default, navy/sky-blue) or "rose" (maroon/pink)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'education');
fs.mkdirSync(OUT_DIR, { recursive: true });

const PALETTE = (process.env.PALETTE || 'system').toLowerCase();

// ---------------------------------------------------------------------------
// Config (single source of truth)
// ---------------------------------------------------------------------------
const EDU = {
  eyebrow: '5-YEAR INTEGRATED POSTGRADUATE',
  degree: 'Integrated M.Sc. Artificial Intelligence & Machine Learning',
  institution: 'Coimbatore Institute of Technology (CIT) · Coimbatore, India',
  start: '2022-10-01',
  end: '2027-06-30',
  chips: [
    'Deep Learning',
    'Reinforcement Learning',
    'NLP & LLMs',
    'Computer Vision',
    'Distributed Systems',
  ],
  academicYears: [
    { label: 'Y1', span: "Oct '22–Sep '23", start: '2022-10-01', end: '2023-09-30' },
    { label: 'Y2', span: "Oct '23–Sep '24", start: '2023-10-01', end: '2024-09-30' },
    { label: 'Y3', span: "Oct '24–Sep '25", start: '2024-10-01', end: '2025-09-30' },
    { label: 'Y4', span: "Oct '25–Sep '26", start: '2025-10-01', end: '2026-09-30' },
    { label: 'Y5', span: "Oct '26–Jun '27", start: '2026-10-01', end: '2027-06-30' },
  ],
  internships: [
    { id: 'novitech', label: 'Novitech R&D', start: '2024-12-01', end: '2025-04-30' },
    { id: 'plasmid', label: 'Plasmid Innovation', start: '2025-03-01', end: '2025-05-31' },
    { id: 'netix', label: 'NETIX.AI', start: '2025-06-01', end: '2025-12-31' },
    // <!-- VERIFY: other README sections list Caterpillar as "Jan 2027 – Present", which is upcoming on 2026-12-20 -->
    { id: 'caterpillar', label: 'Caterpillar', start: '2027-01-01', end: '2027-06-30' },
  ],
  recognitions: [
    { id: 'hackrush', label: 'HackRush 2025 · 1st', date: '2025-02-15' },
    { id: 'cat-challenge', label: 'CAT Tech Challenge · Top 10/1,500+', date: '2026-03-15' },
  ],
  research: [
    { id: 'iccsi', label: 'ICCSI 2026 · Agentic CTI-Hybrid', date: '2026-12-03' },
  ],
};

// ---------------------------------------------------------------------------
// Palettes (aligned with assets/ui design system + optional "rose")
// ---------------------------------------------------------------------------
const PALETTES = {
  system: {
    dark: {
      surfTop: '#131a24',
      surfBot: '#0e131b',
      wellBg: '#192230',
      wellBdr: 'rgba(255,255,255,0.08)',
      bdrTop: 'rgba(255,255,255,0.14)',
      bdrBot: 'rgba(255,255,255,0.04)',
      topHi: 'rgba(255,255,255,0.07)',
      pillBdr: 'rgba(255,255,255,0.14)',
      hairline: 'rgba(255,255,255,0.10)',
      bandAlt: 'rgba(255,255,255,0.025)',
      textPrimary: '#e6edf3',
      textSecondary: '#9aa4b2',
      textTertiary: '#6b7685',
      accent: '#58b6ff',
      accentSoft: 'rgba(88,182,255,0.14)',
      accentTrack: 'rgba(88,182,255,0.18)',
      amber: '#d4a72c',
      amberSoft: 'rgba(212,167,44,0.16)',
      violet: '#a78bfa',
      violetSoft: 'rgba(167,139,250,0.16)',
      ringTrack: 'rgba(255,255,255,0.08)',
    },
    light: {
      surfTop: '#ffffff',
      surfBot: '#f6f8fa',
      wellBg: '#eef2f6',
      wellBdr: 'rgba(31,35,40,0.08)',
      bdrTop: 'rgba(31,35,40,0.14)',
      bdrBot: 'rgba(31,35,40,0.05)',
      topHi: 'rgba(255,255,255,0.90)',
      pillBdr: 'rgba(31,35,40,0.14)',
      hairline: 'rgba(31,35,40,0.10)',
      bandAlt: 'rgba(31,35,40,0.025)',
      textPrimary: '#1f2328',
      textSecondary: '#59636e',
      textTertiary: '#818b98',
      accent: '#0969da',
      accentSoft: 'rgba(9,105,218,0.10)',
      accentTrack: 'rgba(9,105,218,0.16)',
      amber: '#b08800',
      amberSoft: 'rgba(176,136,0,0.12)',
      violet: '#7c3aed',
      violetSoft: 'rgba(124,58,237,0.12)',
      ringTrack: 'rgba(31,35,40,0.09)',
    },
  },
  rose: {
    dark: {
      surfTop: '#1f1218',
      surfBot: '#170e13',
      wellBg: '#2a1821',
      wellBdr: 'rgba(244,114,182,0.18)',
      bdrTop: 'rgba(244,114,182,0.24)',
      bdrBot: 'rgba(244,114,182,0.06)',
      topHi: 'rgba(255,255,255,0.07)',
      pillBdr: 'rgba(244,114,182,0.22)',
      hairline: 'rgba(244,114,182,0.14)',
      bandAlt: 'rgba(244,114,182,0.03)',
      textPrimary: '#fdf2f8',
      textSecondary: '#cbd5e1',
      textTertiary: '#94a3b8',
      accent: '#f472b6',
      accentSoft: 'rgba(244,114,182,0.14)',
      accentTrack: 'rgba(244,114,182,0.20)',
      amber: '#d4a72c',
      amberSoft: 'rgba(212,167,44,0.16)',
      violet: '#a78bfa',
      violetSoft: 'rgba(167,139,250,0.16)',
      ringTrack: 'rgba(255,255,255,0.08)',
    },
    light: {
      surfTop: '#ffffff',
      surfBot: '#fdf2f8',
      wellBg: '#fce7f3',
      wellBdr: 'rgba(219,39,119,0.16)',
      bdrTop: 'rgba(219,39,119,0.22)',
      bdrBot: 'rgba(219,39,119,0.06)',
      topHi: 'rgba(255,255,255,0.9)',
      pillBdr: 'rgba(219,39,119,0.18)',
      hairline: 'rgba(219,39,119,0.12)',
      bandAlt: 'rgba(219,39,119,0.03)',
      textPrimary: '#1f2328',
      textSecondary: '#59636e',
      textTertiary: '#818b98',
      accent: '#db2777',
      accentSoft: 'rgba(219,39,119,0.10)',
      accentTrack: 'rgba(219,39,119,0.16)',
      amber: '#b08800',
      amberSoft: 'rgba(176,136,0,0.12)',
      violet: '#7c3aed',
      violetSoft: 'rgba(124,58,237,0.12)',
      ringTrack: 'rgba(31,35,40,0.09)',
    },
  },
};

const ACTIVE_PALETTE = PALETTES[PALETTE] || PALETTES.system;

// ---------------------------------------------------------------------------
// Fonts (.woff from @fontsource via opentype.js)
// ---------------------------------------------------------------------------
function loadFont(relPath) {
  const full = path.join(__dirname, 'node_modules', relPath);
  const buf = fs.readFileSync(full);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const FONTS = {
  inter400: loadFont('@fontsource/inter/files/inter-latin-400-normal.woff'),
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

  function render(fontKey, text, x, y, size, { anchor = 'start', letterSpacing = 0, kerning = true, fill = '#000', opacity = 1 } = {}) {
    const font = fonts[fontKey];
    const totalW = measureText(font, text, size, { letterSpacing, kerning });
    let startX = x;
    if (anchor === 'middle') startX = x - totalW / 2;
    else if (anchor === 'end') startX = x - totalW;

    const scale = size / font.unitsPerEm;
    const normScale = +(size / 100).toFixed(4);
    const invScale = 100 / size;
    const glyphs = font.stringToGlyphs(text);
    let curX = startX;
    const uses = [];
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      if (g.index !== undefined) {
        const key = `${fontKey}:${g.index}`;
        let entry = glyphMap.get(key);
        if (!entry) {
          const d = g.getPath(0, 0, 100).toPathData(0);
          entry = d ? { id: `g${(nextId++).toString(36)}`, d } : { id: null, d: '' };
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
    return `<g fill="${fill}"${opAttr} transform="scale(${normScale})">${uses.join('')}</g>`;
  }

  function defsMarkup() {
    const items = [];
    for (const entry of glyphMap.values()) {
      if (entry.id) items.push(`<path id="${entry.id}" d="${entry.d}"/>`);
    }
    return items.join('\n    ');
  }

  return { render, defsMarkup };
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

// ---------------------------------------------------------------------------
// Date & Progress Computation
// ---------------------------------------------------------------------------
function parseUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function computeEducationState(buildDateStr) {
  const buildMs = parseUtc(buildDateStr);
  const startMs = parseUtc(EDU.start);
  const endMs = parseUtc(EDU.end);
  const rawRatio = (buildMs - startMs) / (endMs - startMs);
  const elapsedRatio = Math.max(0, Math.min(1, rawRatio));
  const percent = Math.round(elapsedRatio * 100);
  const graduated = buildMs >= endMs;

  const monthsRemaining = graduated
    ? 0
    : Math.max(0, Math.round((endMs - buildMs) / (1000 * 60 * 60 * 24 * 30.4375)));

  let yearLabel = 'Year 5 · Final year';
  if (graduated) {
    yearLabel = 'Graduated';
  } else {
    for (let i = 0; i < EDU.academicYears.length; i++) {
      const ay = EDU.academicYears[i];
      if (buildMs <= parseUtc(ay.end)) {
        yearLabel = i === 4 ? 'Year 5 · Final year' : `Year ${i + 1} of 5`;
        break;
      }
    }
  }

  const bd = new Date(buildMs);
  const todayFormatted = `${MONTHS_SHORT[bd.getUTCMonth()]} ${bd.getUTCFullYear()}`;
  const remainingLabel = graduated
    ? 'Degree completed · Jun 2027'
    : `about ${monthsRemaining} month${monthsRemaining === 1 ? '' : 's'} to graduation`;

  const classifyRange = (s, e) => {
    const sMs = parseUtc(s);
    const eMs = parseUtc(e);
    if (sMs > buildMs) return 'upcoming';
    if (eMs > buildMs) return 'in-progress';
    return 'completed';
  };

  const classifyPoint = (d) => (parseUtc(d) > buildMs ? 'upcoming' : 'completed');

  return {
    buildDateStr,
    buildMs,
    startMs,
    endMs,
    elapsedRatio,
    percent,
    graduated,
    monthsRemaining,
    yearLabel,
    todayFormatted,
    ringCaption: graduated ? 'Completed' : 'complete',
    remainingLabel,
    internships: EDU.internships.map((it) => ({ ...it, status: classifyRange(it.start, it.end) })),
    recognitions: EDU.recognitions.map((r) => ({ ...r, status: classifyPoint(r.date) })),
    research: EDU.research.map((r) => ({ ...r, status: classifyPoint(r.date) })),
  };
}

// ---------------------------------------------------------------------------
// SVG Renderer
// ---------------------------------------------------------------------------
function buildEducationSvg(themeName, state) {
  const th = ACTIVE_PALETTE[themeName];
  const id = `edu-${themeName}`;
  const W = 900;
  const H = 442;

  const tr = createTextRenderer(FONTS, id);
  const textToPath = (fontKey, text, x, y, size, opts) => tr.render(fontKey, text, x, y, size, opts);
  const parts = [];

  // Top band: Icon well + Eyebrow + Degree + Institution + Dates
  parts.push(`<rect x="28" y="26" width="52" height="52" rx="14" fill="${th.wellBg}" stroke="${th.wellBdr}" stroke-width="1"/>`);
  parts.push(lucideGlyph('graduation-cap', 26, 41, 39, th.accent, `${id}-cap`));

  const eyeW = Math.ceil(measureText(FONTS.mono500, EDU.eyebrow, 10.5, { letterSpacing: 0.08 })) + 22;
  parts.push(`<rect x="94" y="26" width="${eyeW}" height="22" rx="11" fill="${th.accentSoft}" stroke="${th.accent}" stroke-opacity="0.35" stroke-width="1"/>`);
  parts.push(textToPath('mono500', EDU.eyebrow, 105, 40.5, 10.5, { letterSpacing: 0.08, fill: th.accent }));

  const degLines = wrapLines(FONTS.inter600, EDU.degree, 22.5, 520);
  degLines.slice(0, 2).forEach((line, idx) => {
    parts.push(textToPath('inter600', line, 94, 72 + idx * 27, 22.5, { fill: th.textPrimary }));
  });

  const instY = 72 + (degLines.length > 1 ? 27 : 0) + 22;
  parts.push(textToPath('inter500', EDU.institution, 94, instY, 13.5, { fill: th.textSecondary }));
  parts.push(textToPath('mono500', 'Oct 2022 – Jun 2027', 94, instY + 21, 12, { fill: th.textTertiary }));

  // Top-right: 120px Completion Donut Ring + Computed Status
  const ringCx = 760;
  const ringCy = 76;
  const ringR = 46;
  const circ = +(2 * Math.PI * ringR).toFixed(2);
  const dash = +(circ * state.elapsedRatio).toFixed(2);
  const glintLen = 18;

  parts.push(`<circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="none" stroke="${th.ringTrack}" stroke-width="8"/>`);
  parts.push(
    `<circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="none" stroke="url(#${id}-ring)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 ${ringCx} ${ringCy})"/>`
  );
  // Ring glint traveling along progress arc every 6s
  if (dash > glintLen) {
    parts.push(
      `<circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round" stroke-dasharray="${glintLen} ${circ}" transform="rotate(-90 ${ringCx} ${ringCy})">` +
        `<animate attributeName="stroke-dashoffset" values="0;-${dash}" dur="6s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.1;0.8;1" dur="6s" repeatCount="indefinite"/>` +
      `</circle>`
    );
  }
  parts.push(textToPath('inter600', `${state.percent}%`, ringCx, ringCy + 5, 26, { anchor: 'middle', fill: th.textPrimary }));
  parts.push(textToPath('inter500', state.ringCaption, ringCx, ringCy + 21, 11, { anchor: 'middle', fill: th.textSecondary }));
  parts.push(textToPath('inter600', state.yearLabel, ringCx, ringCy + 64, 12.5, { anchor: 'middle', fill: th.accent }));
  parts.push(textToPath('inter500', state.remainingLabel, ringCx, ringCy + 80, 11, { anchor: 'middle', fill: th.textTertiary }));

  // Coursework chips (static, Inter 500 13px)
  let chipX = 28;
  const chipY = 172;
  for (const chip of EDU.chips) {
    const cw = Math.ceil(measureText(FONTS.inter500, chip, 13)) + 24;
    parts.push(`<rect x="${chipX}" y="${chipY}" width="${cw}" height="28" rx="14" fill="none" stroke="${th.pillBdr}" stroke-width="1"/>`);
    parts.push(textToPath('inter500', chip, chipX + 12, chipY + 18.5, 13, { fill: th.textSecondary }));
    chipX += cw + 8;
  }

  // Divider into bottom timeline band
  parts.push(`<line x1="28" y1="214" x2="${W - 28}" y2="214" stroke="${th.hairline}" stroke-width="1"/>`);
  parts.push(textToPath('inter600', 'Academic & industry timeline', 28, 234, 13, { fill: th.textPrimary }));

  // Timeline Geometry
  const axLeft = 132;
  const axRight = 862;
  const axW = axRight - axLeft;
  const axY = 264;
  const xForMs = (ms) => axLeft + Math.max(0, Math.min(1, (ms - state.startMs) / (state.endMs - state.startMs))) * axW;
  const xForDate = (d) => xForMs(parseUtc(d));

  // Alternating Year Bands (Y1..Y5)
  EDU.academicYears.forEach((ay, idx) => {
    const x1 = xForDate(ay.start);
    const x2 = xForDate(ay.end);
    if (idx % 2 === 1) {
      parts.push(`<rect x="${x1.toFixed(1)}" y="242" width="${(x2 - x1).toFixed(1)}" height="176" fill="${th.bandAlt}"/>`);
    }
    const midX = (x1 + x2) / 2;
    parts.push(textToPath('mono500', ay.label, midX, 254, 10, { anchor: 'middle', fill: th.textSecondary }));
    parts.push(textToPath('mono500', ay.span, midX, 412, 9.5, { anchor: 'middle', fill: th.textTertiary }));
  });

  // 3-month ticks along axis
  for (let y = 2022; y <= 2027; y++) {
    for (const m of [1, 4, 7, 10]) {
      const ds = `${y}-${String(m).padStart(2, '0')}-01`;
      const ms = parseUtc(ds);
      if (ms >= state.startMs && ms <= state.endMs) {
        const tx = xForMs(ms).toFixed(1);
        parts.push(`<line x1="${tx}" y1="${axY - 3}" x2="${tx}" y2="${axY + 3}" stroke="${th.hairline}" stroke-width="1"/>`);
      }
    }
  }

  // Axis Track (completed up to Today + dashed remainder to Jun 2027 grad cap)
  const todayX = xForMs(state.buildMs);
  parts.push(`<line x1="${axLeft}" y1="${axY}" x2="${todayX.toFixed(1)}" y2="${axY}" stroke="url(#${id}-track)" stroke-width="3" stroke-linecap="round"/>`);
  // Axis scan highlight every 8s
  if (todayX > axLeft + 24) {
    parts.push(
      `<line x1="${axLeft}" y1="${axY}" x2="${todayX.toFixed(1)}" y2="${axY}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="36 900" opacity="0.75">` +
        `<animate attributeName="stroke-dashoffset" values="36;-${(todayX - axLeft + 40).toFixed(1)}" dur="8s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;0.75;0.75;0" keyTimes="0;0.1;0.6;1" dur="8s" repeatCount="indefinite"/>` +
      `</line>`
    );
  }
  if (!state.graduated) {
    parts.push(`<line x1="${todayX.toFixed(1)}" y1="${axY}" x2="${axRight}" y2="${axY}" stroke="${th.textTertiary}" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 4"/>`);
  }
  // Graduation cap marker at Jun 2027
  parts.push(lucideGlyph('graduation-cap', 14, axRight - 7, axY - 19, state.graduated ? th.accent : th.textTertiary, `${id}-endcap`));

  // Today marker + 3s pulse
  parts.push(`<line x1="${todayX.toFixed(1)}" y1="246" x2="${todayX.toFixed(1)}" y2="398" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 3"/>`);
  parts.push(
    `<circle cx="${todayX.toFixed(1)}" cy="${axY}" r="4" fill="none" stroke="${th.accent}" stroke-width="1.5">` +
      `<animate attributeName="r" values="4;11;4" dur="3s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0.85;0;0.85" dur="3s" repeatCount="indefinite"/>` +
    `</circle>`
  );
  parts.push(`<circle cx="${todayX.toFixed(1)}" cy="${axY}" r="3.5" fill="${th.accent}"/>`);
  const todayText = `Today · ${state.todayFormatted}`;
  const todayAnchor = todayX > axRight - 95 ? 'end' : 'middle';
  const todayLblX = todayAnchor === 'end' ? todayX - 6 : todayX;
  parts.push(textToPath('mono500', todayText, todayLblX, 240, 10, { anchor: todayAnchor, fill: th.accent }));

  // Chronological list for 20s milestone spotlight tour (2.5s each)
  const tourItems = [
    ...state.internships.map((it) => ({ id: it.id, sortMs: parseUtc(it.start), color: th.accent })),
    ...state.recognitions.map((r) => ({ id: r.id, sortMs: parseUtc(r.date), color: th.amber })),
    ...state.research.map((r) => ({ id: r.id, sortMs: parseUtc(r.date), color: th.violet })),
  ].sort((a, b) => a.sortMs - b.sortMs);
  const tourDur = 20;
  const tourMap = new Map(tourItems.map((it, idx) => [it.id, idx]));

  const spotlightAnim = (itemId) => {
    const idx = tourMap.get(itemId);
    const t0 = ((idx * 2.5) / tourDur).toFixed(3);
    const t1 = ((idx * 2.5 + 0.4) / tourDur).toFixed(3);
    const t2 = ((idx * 2.5 + 2.1) / tourDur).toFixed(3);
    const t3 = ((idx * 2.5 + 2.5) / tourDur).toFixed(3);
    return `<animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;${t0};${t1};${t2};${t3};1" dur="${tourDur}s" repeatCount="indefinite"/>`;
  };

  // Lane 1: INTERNSHIPS (auto-packed sublanes)
  const intLaneY = 282;
  parts.push(textToPath('mono500', 'INTERNSHIPS', 28, intLaneY + 14, 11, { letterSpacing: 0.04, fill: th.textSecondary }));
  const sublaneEnds = [];
  const packedInternships = state.internships.map((it) => {
    const x1 = xForDate(it.start);
    const x2 = xForDate(it.end);
    let lane = 0;
    while (sublaneEnds[lane] !== undefined && x1 < sublaneEnds[lane] + 4) {
      lane++;
    }
    sublaneEnds[lane] = x2;
    return { ...it, x1, x2, lane };
  });

  // Collision-checked outside label boxes for internships
  const placedLabels = [];
  for (const it of packedInternships) {
    const barW = Math.max(16, it.x2 - it.x1);
    const barY = intLaneY + it.lane * 26;
    const isUp = it.status === 'upcoming';
    const fullLabel = isUp ? `${it.label} (upcoming)` : it.label;
    const lblW = measureText(FONTS.inter500, fullLabel, 11.5);
    const fitsInside = lblW + 14 <= barW;

    if (isUp) {
      parts.push(
        `<rect x="${it.x1.toFixed(1)}" y="${barY}" width="${barW.toFixed(1)}" height="20" rx="6" fill="${th.accentSoft}" stroke="${th.accent}" stroke-width="1.3" stroke-dasharray="5 3">` +
          `<animate attributeName="stroke-dashoffset" values="0;-16" dur="6s" repeatCount="indefinite"/>` +
        `</rect>`
      );
    } else {
      parts.push(`<rect x="${it.x1.toFixed(1)}" y="${barY}" width="${barW.toFixed(1)}" height="20" rx="6" fill="${th.accentSoft}" stroke="${th.accent}" stroke-opacity="0.75" stroke-width="1.2"/>`);
    }

    // Spotlight tour glow ring around bar
    parts.push(
      `<rect x="${(it.x1 - 2).toFixed(1)}" y="${barY - 2}" width="${(barW + 4).toFixed(1)}" height="24" rx="7" fill="none" stroke="${th.accent}" stroke-width="1.6" opacity="0">` +
        spotlightAnim(it.id) +
      `</rect>`
    );

    if (it.status === 'in-progress') {
      parts.push(
        `<circle cx="${it.x2.toFixed(1)}" cy="${barY + 10}" r="3.5" fill="${th.accent}">` +
          `<animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/>` +
        `</circle>`
      );
    }

    if (fitsInside) {
      parts.push(textToPath('inter500', fullLabel, it.x1 + barW / 2, barY + 14, 11.5, { anchor: 'middle', fill: th.textPrimary }));
    } else {
      // Check collision against both other bars in same sublane and already-placed labels
      const collidesRight = (rx1, rx2) =>
        packedInternships.some((other) => other.id !== it.id && other.lane === it.lane && rx1 < other.x2 + 6 && rx2 > other.x1 - 6) ||
        placedLabels.some((b) => Math.abs(b.y - barY) < 16 && rx1 < b.x2 + 4 && rx2 > b.x1 - 4);

      let lx = it.x2 + 12;
      let anchor = 'start';
      if (lx + lblW > axRight || collidesRight(lx - 4, lx + lblW)) {
        lx = it.x1 - 12;
        anchor = 'end';
      }
      const lineEnd = anchor === 'start' ? lx - 3 : lx + 3;
      const lineStart = anchor === 'start' ? it.x2 : it.x1;
      parts.push(`<line x1="${lineStart.toFixed(1)}" y1="${barY + 10}" x2="${lineEnd.toFixed(1)}" y2="${barY + 10}" stroke="${th.textTertiary}" stroke-width="1"/>`);
      parts.push(textToPath('inter500', fullLabel, lx, barY + 14, 11.5, { anchor, fill: th.textPrimary }));
      placedLabels.push({ x1: anchor === 'start' ? lx : lx - lblW, x2: anchor === 'start' ? lx + lblW : lx, y: barY });
    }
  }

  // Lane 2: RECOGNITION (amber star markers)
  const recY = 348;
  parts.push(textToPath('mono500', 'RECOGNITION', 28, recY + 4, 11, { letterSpacing: 0.04, fill: th.textSecondary }));
  for (const rec of state.recognitions) {
    const rx = xForDate(rec.date);
    const isUp = rec.status === 'upcoming';
    const lbl = isUp ? `${rec.label} (upcoming)` : rec.label;
    parts.push(`<circle cx="${rx.toFixed(1)}" cy="${recY}" r="11" fill="none" stroke="${th.amber}" stroke-width="1.5" opacity="0">${spotlightAnim(rec.id)}</circle>`);
    parts.push(`<circle cx="${rx.toFixed(1)}" cy="${recY}" r="8" fill="${th.amberSoft}" stroke="${th.amber}" stroke-opacity="${isUp ? '0.6' : '0.8'}" stroke-width="1"${isUp ? ' stroke-dasharray="3 2"' : ''}/>`);
    parts.push(lucideGlyph('star', 10, rx - 5, recY - 5, th.amber, `${id}-${rec.id}`));
    parts.push(textToPath('inter500', lbl, rx + 13, recY + 4, 11.5, { fill: th.textPrimary }));
  }

  // Lane 3: RESEARCH (violet document markers)
  const resY = 382;
  parts.push(textToPath('mono500', 'RESEARCH', 28, resY + 4, 11, { letterSpacing: 0.04, fill: th.textSecondary }));
  for (const res of state.research) {
    const rx = xForDate(res.date);
    const isUp = res.status === 'upcoming';
    const lbl = isUp ? `${res.label} (upcoming)` : res.label;
    const lblW = measureText(FONTS.inter500, lbl, 11.5);
    const placeLeft = rx + 14 + lblW > axRight;
    parts.push(`<circle cx="${rx.toFixed(1)}" cy="${resY}" r="11" fill="none" stroke="${th.violet}" stroke-width="1.5" opacity="0">${spotlightAnim(res.id)}</circle>`);
    parts.push(`<circle cx="${rx.toFixed(1)}" cy="${resY}" r="8" fill="${th.violetSoft}" stroke="${th.violet}" stroke-opacity="${isUp ? '0.6' : '0.8'}" stroke-width="1"${isUp ? ' stroke-dasharray="3 2"' : ''}/>`);
    parts.push(lucideGlyph('file-text', 10, rx - 5, resY - 5, th.violet, `${id}-${res.id}`));
    parts.push(textToPath('inter500', lbl, placeLeft ? rx - 13 : rx + 13, resY + 4, 11.5, { anchor: placeLeft ? 'end' : 'start', fill: th.textPrimary }));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Education — ${EDU.degree.replace(/&/g, '&amp;')}, ${EDU.institution.replace(/&/g, '&amp;')}</title>
  <desc>${EDU.degree.replace(/&/g, '&amp;')} at ${EDU.institution.replace(/&/g, '&amp;')}, Oct 2022 – Jun 2027 (${state.percent}% complete, ${state.yearLabel}).</desc>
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
    <linearGradient id="${id}-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.accent}"/>
      <stop offset="100%" stop-color="${th.violet}"/>
    </linearGradient>
    <linearGradient id="${id}-track" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${th.accent}"/>
    </linearGradient>
    ${tr.defsMarkup()}
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-surf)" stroke="url(#${id}-bdr)" stroke-width="1"/>
  <line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
  ${parts.join('\n  ')}
</svg>\n`;
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
const buildDate = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const state = computeEducationState(buildDate);

console.log(`BUILD_DATE=${state.buildDateStr} | percent=${state.percent}% | year="${state.yearLabel}" | remaining="${state.remainingLabel}" | caterpillar=${state.internships.find((i) => i.id === 'caterpillar')?.status}`);

for (const theme of ['dark', 'light']) {
  const outPath = path.join(OUT_DIR, `education-${theme}.svg`);
  fs.writeFileSync(outPath, buildEducationSvg(theme, state), 'utf8');
  console.log(`  wrote ${path.relative(ROOT, outPath)} (${fs.statSync(outPath).size} bytes)`);
}

const altText = `Education: Integrated M.Sc. Artificial Intelligence and Machine Learning at Coimbatore Institute of Technology, Oct 2022 to Jun 2027, ${state.percent} percent complete, ${state.graduated ? 'graduated' : 'final year'}. Timeline of internships, recognitions and research.`;
fs.writeFileSync(path.join(OUT_DIR, 'education.alt.txt'), altText + '\n', 'utf8');
