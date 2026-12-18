import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const FONT_REG_PATH = path.join(__dirname, 'fonts', 'JetBrainsMono-Regular.ttf');
const FONT_BOLD_PATH = path.join(__dirname, 'fonts', 'JetBrainsMono-Bold.ttf');

// 5x7 Pixel Font for Header Name (uppercase + digits + basic symbols)
const PIXEL_FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['000', '000', '000', '000', '000', '000', '000']
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 7);
}

function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function interpolateHex(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function make7Shades(squares5) {
  // Produces 7 shades from squares5[0] (empty) -> squares5[4] (fullest)
  return [
    squares5[0],
    squares5[1],
    interpolateHex(squares5[1], squares5[2], 0.5),
    squares5[2],
    squares5[3],
    interpolateHex(squares5[3], squares5[4], 0.5),
    squares5[4]
  ];
}

function getIconSvgContent(iconKey, color, size = 24) {
  if (iconKey === 'linkedin') {
    // Clean custom line/minimal icon for LinkedIn (not in simple-icons)
    return `<g transform="scale(${(size / 24).toFixed(4)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>
    </g>`;
  }
  if (iconKey === 'xgboost') {
    // Clean custom line icon for XGBoost (gradient boosted trees)
    return `<g transform="scale(${(size / 24).toFixed(4)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="3" width="6" height="4" rx="1"/>
      <rect x="3" y="16" width="6" height="4" rx="1"/>
      <rect x="15" y="16" width="6" height="4" rx="1"/>
      <path d="M12 7v4M6 16v-2.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5V16"/>
    </g>`;
  }
  const icon = simpleIcons[iconKey];
  if (icon && icon.path) {
    return `<g transform="scale(${(size / 24).toFixed(4)})"><path d="${icon.path}" fill="${color}"/></g>`;
  }
  // Fallback square grid icon
  return `<g transform="scale(${(size / 24).toFixed(4)})" fill="none" stroke="${color}" stroke-width="2">
    <rect x="3" y="3" width="7" height="7" rx="1"/>
    <rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/>
    <rect x="14" y="14" width="7" height="7" rx="1"/>
  </g>`;
}

async function buildFontFaceCss(text, fontRegBuf, fontBoldBuf) {
  const uniqueChars = Array.from(new Set(text + ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.-_:/()[]{}->+@#%&,!*')).join('');
  const [regSub, boldSub] = await Promise.all([
    subsetFont(fontRegBuf, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(fontBoldBuf, uniqueChars, { targetFormat: 'woff2' })
  ]);
  return `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url(data:font/woff2;base64,${regSub.toString('base64')}) format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${boldSub.toString('base64')}) format('woff2');
    }
  `;
}

function wrapSvg({ width, height, palette, fontCss, extraCss, body, title }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>
    ${fontCss}
    svg {
      font-family: 'JetBrains Mono', monospace;
    }
    .card-bg {
      fill: ${palette.card};
      stroke: ${palette.border};
      stroke-width: 1.5;
    }
    .text-main { fill: ${palette.text}; font-family: 'JetBrains Mono', monospace; }
    .text-sec { fill: ${palette.secondary}; font-family: 'JetBrains Mono', monospace; }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  </style>
  <rect class="card-bg" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="12"/>
  ${body}
</svg>
`;
}

async function loadPhotoGrid(photoPath) {
  const abs = path.join(ROOT, photoPath);
  const { data, info } = await sharp(abs)
    .resize(40, 40, { fit: 'cover', position: 'attention' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Sample corners to detect background brightness if plain
  const corners = [
    data[0],
    data[info.width - 1],
    data[(info.height - 1) * info.width],
    data[info.height * info.width - 1]
  ];
  const cornerAvg = corners.reduce((a, b) => a + b, 0) / 4;
  const isLightBg = cornerAvg > 205;
  const isDarkBg = cornerAvg < 35;

  const grid = [];
  for (let y = 0; y < 40; y++) {
    const row = [];
    for (let x = 0; x < 40; x++) {
      const lum = data[y * 40 + x]; // 0 (black) .. 255 (white)
      if ((isLightBg && lum > 225) || (isDarkBg && lum < 25)) {
        row.push(0); // empty square for plain background
      } else {
        // Quantize luminance 0..255 into 1..6
        const level = Math.max(1, Math.min(6, Math.round((1 - lum / 255) * 5) + 1));
        row.push(level);
      }
    }
    grid.push(row);
  }
  return grid;
}

function getSampleData() {
  // Deterministic 53-week sample calendar
  const rand = seededRandom(2615);
  const weeks = [];
  const start = new Date('2025-12-21T00:00:00Z');
  let total = 0;
  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      // Create realistic active streak around weeks 30-33
      let count = 0;
      if (w >= 30 && w <= 32) {
        count = 4 + Math.floor(rand() * 8);
      } else if (rand() > 0.35) {
        count = 1 + Math.floor(rand() * 6);
      }
      total += count;
      days.push({ date: iso, contributionCount: count });
    }
    weeks.push({ contributionDays: days });
  }
  return {
    isSample: true,
    stats: {
      commits: 842,
      prs: 34,
      issues: 19,
      stars: 47,
      repos: 28,
      followers: 62
    },
    languages: [
      { name: 'Python', color: '#3572A5', percent: 62 },
      { name: 'TypeScript', color: '#3178C6', percent: 18 },
      { name: 'JavaScript', color: '#F1E05A', percent: 10 },
      { name: 'Jupyter Notebook', color: '#DA5B0B', percent: 6 },
      { name: 'HTML', color: '#E34C26', percent: 4 }
    ],
    calendar: { totalContributions: total, weeks }
  };
}

function computeStreaks(calendar) {
  const days = [];
  for (const w of calendar.weeks || []) {
    for (const d of w.contributionDays || []) {
      days.push(d);
    }
  }
  let longest = 0;
  let longestStart = '';
  let longestEnd = '';
  let cur = 0;
  let curStart = '';

  for (const d of days) {
    if (d.contributionCount > 0) {
      if (cur === 0) curStart = d.date;
      cur++;
      if (cur > longest) {
        longest = cur;
        longestStart = curStart;
        longestEnd = d.date;
      }
    } else {
      cur = 0;
    }
  }

  // Current streak from end of array (allow today to be 0 if yesterday was >0)
  let currentStreak = 0;
  let currentStart = '';
  let currentEnd = '';
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) idx--;
  if (idx >= 0) currentEnd = days[idx].date;
  while (idx >= 0 && days[idx].contributionCount > 0) {
    currentStart = days[idx].date;
    currentStreak++;
    idx--;
  }

  return {
    days,
    total: calendar.totalContributions || days.reduce((s, d) => s + d.contributionCount, 0),
    longest,
    longestStart,
    longestEnd,
    currentStreak,
    currentStart,
    currentEnd,
    firstDate: days[0]?.date || '',
    lastDate: days[days.length - 1]?.date || ''
  };
}

// 1. HEADER CARD (1280x420)
async function renderHeader(config, photoGrid, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 1280;
  const height = 420;
  const shades7 = make7Shades(palette.squares);
  // Flip shades in dark mode so highlights vs shadows always read as a face
  const faceShades =
    mode === 'dark'
      ? [shades7[0], shades7[1], shades7[2], shades7[3], shades7[4], shades7[5], shades7[6]]
      : shades7;
  // Wait: in light mode, level 6 (darkest luminance) -> shades7[6] (darkest #9A0B10), level 1 -> shades7[1] (lightest).
  // In dark mode, level 6 (darkest luminance = hair/eyes) should be DARKER or flipped?
  // Prompt: "Flip the shades between light and dark mode so it always reads as a face."
  // In dark mode, #FF5A5E is brightest (skin highlights) and #24100F is darkest (hair/bg).
  // Since `level` is (1 - lum/255)*5 + 1 (6 = dark hair, 1 = bright skin):
  // In light mode: level 6 -> shades7[6] (#9A0B10 dark), level 1 -> shades7[1] (#F7C6BF light).
  // In dark mode: bright skin (level 1) should map to brightest (#FF5A5E = shades7[6]), dark hair/shadow (level 6) -> shades7[1] (#5A0D12)!
  const mappedFaceShades =
    mode === 'dark'
      ? [shades7[0], shades7[6], shades7[5], shades7[4], shades7[3], shades7[2], shades7[1]]
      : faceShades;

  let photoRects = '';
  const px0 = 44;
  const py0 = 30;
  const cell = 9;
  const sq = 7.5;
  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 40; x++) {
      const lvl = photoGrid[y][x];
      const fill = mappedFaceShades[lvl];
      const delay = ((x + y) * 0.025).toFixed(3);
      photoRects += `<rect class="sq" x="${px0 + x * cell}" y="${py0 + y * cell}" width="${sq}" height="${sq}" rx="1.8" fill="${fill}" style="animation-delay:${delay}s"/>`;
    }
  }

  // Pixel font name on grid of squares
  const nameUpper = (config.name || 'AKASH S').toUpperCase().slice(0, 8);
  const glyphs = nameUpper.split('').map((ch) => PIXEL_FONT_5X7[ch] || PIXEL_FONT_5X7[' ']);
  const textCols = glyphs.reduce((s, g) => s + g[0].length, 0) + Math.max(0, glyphs.length - 1);
  const gridCols = Math.max(52, textCols + 4);
  const gridRows = 11;
  const offsetCol = Math.floor((gridCols - textCols) / 2);
  const offsetRow = 2;

  // Build boolean mask for name
  const nameMask = Array.from({ length: gridRows }, () => Array(gridCols).fill(false));
  let curCol = offsetCol;
  for (const g of glyphs) {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < g[r].length; c++) {
        if (g[r][c] === '1' && curCol + c < gridCols) {
          nameMask[offsetRow + r][curCol + c] = true;
        }
      }
    }
    curCol += g[0].length + 1;
  }

  const rand = seededRandom(42);
  const gx0 = 440;
  const gy0 = 56;
  const gCell = 15;
  const gSq = 12;
  let nameGridRects = '';

  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const isName = nameMask[r][c];
      const bgLvl = rand() > 0.55 ? (rand() > 0.65 ? 2 : 1) : 0;
      const bgFill = palette.squares[bgLvl];
      const activeFill = mode === 'dark' ? palette.squares[4] : palette.squares[3];
      const sweepFill = mode === 'dark' ? '#FFFFFF' : palette.squares[4];
      const x = gx0 + c * gCell;
      const y = gy0 + r * gCell;

      if (isName) {
        const delay = (0.3 + c * 0.04).toFixed(3);
        nameGridRects += `<rect class="name-sq" x="${x}" y="${y}" width="${gSq}" height="${gSq}" rx="2.5" fill="${activeFill}" data-bg="${bgFill}" style="--bg:${bgFill};--fg:${activeFill};--sw:${sweepFill};animation-delay:${delay}s"/>`;
      } else {
        const delay = ((c + r) * 0.02).toFixed(3);
        nameGridRects += `<rect class="sq" x="${x}" y="${y}" width="${gSq}" height="${gSq}" rx="2.5" fill="${bgFill}" style="animation-delay:${delay}s"/>`;
      }
    }
  }

  const roleText = config.role || '';
  const locText = config.location || '';
  const allText = nameUpper + roleText + locText + 'LOCATION:';
  const fontCss = await buildFontFaceCss(allText, fontRegBuf, fontBoldBuf);

  const extraCss = `
    .sq {
      animation: sqBuild 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .name-sq {
      animation: nameLight 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .meta-fade {
      animation: fadeHold 12s infinite;
    }
    @keyframes sqBuild {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
    @keyframes nameLight {
      0%, 4% { fill: var(--bg); opacity: 0.35; transform: scale(0.85); }
      14% { fill: var(--fg); opacity: 1; transform: scale(1); }
      22% { fill: var(--sw); opacity: 1; transform: scale(1.08); }
      30%, 86% { fill: var(--fg); opacity: 1; transform: scale(1); }
      94%, 100% { fill: var(--bg); opacity: 0; transform: scale(0.85); }
    }
    @keyframes fadeHold {
      0%, 10% { opacity: 0; }
      22%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    ${photoRects}
    ${nameGridRects}
    <g class="meta-fade">
      <text class="text-main" x="${gx0}" y="276" font-size="21" font-weight="700">${escapeXml(roleText)}</text>
      <rect x="${gx0}" y="302" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
      <text class="text-sec" x="${gx0 + 22}" y="313" font-size="16" font-weight="400">${escapeXml(locText)} · @${escapeXml(config.username)}</text>
      <text class="text-sec" x="${gx0}" y="358" font-size="13" font-weight="400">Everything is built from squares — live GitHub metrics &amp; interactive research systems</text>
    </g>
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: `${config.name} — GitHub Profile Header` });
}

// 2. ABOUT CARD (git log --graph)
async function renderAbout(config, palette, mode, fontRegBuf, fontBoldBuf) {
  const commits = config.about || [];
  const width = 1280;
  const rowH = 58;
  const height = 104 + commits.length * rowH;

  let textPool = '$ git log --graph --oneline -n ' + commits.length + '(HEAD -> main)';
  let rowsSvg = '';
  const lineX = 56;
  const startY = 92;

  commits.forEach((c, i) => {
    const hash = shortHash(`${c.message}|${c.date}|${i}`);
    const y = startY + i * rowH;
    const delay = (0.35 * i).toFixed(2);
    const isHead = i === 0;
    textPool += hash + c.message + c.date;

    const nodeFill = isHead ? palette.squares[4] : palette.squares[3];
    const headBadge = isHead
      ? `<rect x="174" y="${y - 16}" width="136" height="22" rx="4" fill="${palette.squares[1]}" stroke="${palette.squares[3]}" stroke-width="1"/>
         <text class="text-main" x="182" y="${y - 1}" font-size="13" font-weight="700">(HEAD -&gt; main)</text>`
      : '';
    const msgX = isHead ? 324 : 174;

    rowsSvg += `
      <g class="commit-row" style="animation-delay:${delay}s">
        <rect x="${lineX - 6}" y="${y - 11}" width="12" height="12" rx="2.5" fill="${nodeFill}"/>
        <text x="84" y="${y}" font-size="15" font-weight="700" fill="${palette.squares[3]}" font-family="'JetBrains Mono', monospace">${hash}</text>
        ${headBadge}
        <text class="text-main" x="${msgX}" y="${y}" font-size="15" font-weight="400">${escapeXml(c.message)}</text>
        <text class="text-sec" x="${width - 42}" y="${y}" font-size="13" text-anchor="end">${escapeXml(c.date)}</text>
      </g>
    `;
  });

  // Branch line made of squares drawing down
  const totalBranchSquares = Math.max(1, (commits.length - 1) * 5);
  let branchSquares = '';
  for (let s = 0; s < totalBranchSquares; s++) {
    const sy = startY + 6 + s * 11;
    if (sy > startY + (commits.length - 1) * rowH - 14) break;
    const delay = (s * 0.07).toFixed(2);
    branchSquares += `<rect class="branch-sq" x="${lineX - 2}" y="${sy}" width="4" height="7" rx="1" fill="${palette.squares[2]}" style="animation-delay:${delay}s"/>`;
  }

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .commit-row {
      animation: rowIn 12s infinite;
    }
    .branch-sq {
      animation: branchDraw 12s infinite;
    }
    @keyframes rowIn {
      0%, 2% { opacity: 0; transform: translateY(-6px); }
      14%, 86% { opacity: 1; transform: translateY(0); }
      94%, 100% { opacity: 0; transform: translateY(-6px); }
    }
    @keyframes branchDraw {
      0%, 2% { opacity: 0; }
      12%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="32" y="24" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="54" y="35" font-size="14" font-weight="700">$ git log --graph --oneline -n ${commits.length}</text>
    <line x1="32" y1="50" x2="${width - 32}" y2="50" stroke="${palette.border}" stroke-width="1"/>
    ${branchSquares}
    ${rowsSvg}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'About — git log --graph' });
}

// 3. STACK CARD (8 square tiles per row)
async function renderStack(config, palette, mode, fontRegBuf, fontBoldBuf) {
  const stack = (config.stack || []).slice(0, 16);
  const cols = 8;
  const rows = Math.ceil(stack.length / cols);
  const width = 1280;
  const tileW = 136;
  const tileH = 112;
  const gap = 16;
  const padX = (width - (cols * tileW + (cols - 1) * gap)) / 2;
  const startY = 68;
  const height = startY + rows * tileH + (rows - 1) * gap + 32;

  let textPool = 'TECH STACK';
  let tilesSvg = '';

  stack.forEach((item, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = padX + c * (tileW + gap);
    const y = startY + r * (tileH + gap);
    const delay = (idx * 0.09).toFixed(2);
    textPool += item.name;

    const iconSvg = getIconSvgContent(item.icon, palette.text, 34);
    tilesSvg += `
      <g class="stack-tile" style="animation-delay:${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${x + 8}" y="${y + 8}" width="6" height="6" rx="1.5" fill="${palette.squares[3]}"/>
        <g transform="translate(${x + tileW / 2 - 17}, ${y + 22})">
          ${iconSvg}
        </g>
        <text class="text-main" x="${x + tileW / 2}" y="${y + 88}" font-size="13" font-weight="700" text-anchor="middle">${escapeXml(item.name)}</text>
      </g>
    `;
  });

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .stack-tile {
      animation: tileFlip 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    @keyframes tileFlip {
      0%, 2% { opacity: 0; transform: scaleX(0); }
      14%, 86% { opacity: 1; transform: scaleX(1); }
      94%, 100% { opacity: 0; transform: scaleX(0); }
    }
  `;

  const body = `
    <rect x="32" y="24" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="54" y="35" font-size="14" font-weight="700">TECH STACK</text>
    ${tilesSvg}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'Tech Stack' });
}

// 4. STATS CARD (630 wide, towers of stacked blocks, log scale)
async function renderStats(data, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 630;
  const height = 340;
  const s = data.stats;
  const items = [
    { label: 'Commits', value: s.commits },
    { label: 'PRs', value: s.prs },
    { label: 'Issues', value: s.issues },
    { label: 'Stars', value: s.stars },
    { label: 'Repos', value: s.repos }
  ];

  const maxLog = Math.max(1, ...items.map((it) => Math.log10(it.value + 1)));
  const maxBlocks = 11;
  const baseLineY = 278;
  const blockSize = 15;
  const blockGap = 4;
  const colW = 104;
  const startX = 56;

  let textPool = 'GITHUB STATS' + (data.isSample ? 'Sample data' : '');
  let towersSvg = '';

  items.forEach((it, colIdx) => {
    textPool += it.label + String(it.value);
    const cx = startX + colIdx * colW + colW / 2;
    const ratio = it.value > 0 ? Math.log10(it.value + 1) / maxLog : 0;
    const blocks = it.value > 0 ? Math.max(1, Math.round(ratio * maxBlocks)) : 0;
    const topY = baseLineY - blocks * (blockSize + blockGap);

    for (let b = 0; b < blocks; b++) {
      const by = baseLineY - (b + 1) * (blockSize + blockGap);
      const shadeIdx = Math.min(4, Math.max(1, Math.ceil(((b + 1) / maxBlocks) * 4)));
      const delay = (colIdx * 0.18 + b * 0.06).toFixed(2);
      towersSvg += `<rect class="drop-block" x="${cx - 18}" y="${by}" width="36" height="${blockSize}" rx="3" fill="${palette.squares[shadeIdx]}" style="animation-delay:${delay}s"/>`;
    }

    const numDelay = (colIdx * 0.18 + blocks * 0.06 + 0.05).toFixed(2);
    towersSvg += `
      <text class="num-pop text-main" x="${cx}" y="${topY - 10}" font-size="16" font-weight="700" text-anchor="middle" style="animation-delay:${numDelay}s">${it.value}</text>
      <text class="text-sec" x="${cx}" y="${baseLineY + 24}" font-size="13" text-anchor="middle">${it.label}</text>
    `;
  });

  const sampleBadge = data.isSample
    ? `<text class="text-sec" x="${width - 28}" y="35" font-size="11" text-anchor="end">Sample data</text>`
    : '';

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .drop-block {
      animation: blockDrop 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .num-pop {
      animation: numFade 12s infinite;
    }
    @keyframes blockDrop {
      0%, 2% { opacity: 0; transform: translateY(-28px); }
      14%, 86% { opacity: 1; transform: translateY(0); }
      94%, 100% { opacity: 0; transform: translateY(-28px); }
    }
    @keyframes numFade {
      0%, 4% { opacity: 0; }
      16%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="28" y="24" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="48" y="35" font-size="14" font-weight="700">GITHUB STATS</text>
    ${sampleBadge}
    <line x1="28" y1="${baseLineY + 4}" x2="${width - 28}" y2="${baseLineY + 4}" stroke="${palette.border}" stroke-width="1"/>
    ${towersSvg}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'GitHub Stats' });
}

// 5. LANGUAGES CARD (630 wide, 10x10 grid where each square is 1% + legend)
async function renderLanguages(data, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 630;
  const height = 340;
  const topLangs = (data.languages || []).slice(0, 5);
  const allocated = [];
  let remaining = 100;

  topLangs.forEach((l, idx) => {
    const count = idx === topLangs.length - 1 ? remaining : Math.min(remaining, Math.max(1, Math.round(l.percent)));
    remaining -= count;
    allocated.push({ name: l.name, color: l.color || palette.squares[3], count, percent: l.percent });
  });
  if (remaining > 0) {
    allocated.push({ name: 'Other', color: palette.squares[1], count: remaining, percent: remaining });
  }

  const cells = [];
  for (const l of allocated) {
    for (let i = 0; i < l.count; i++) cells.push(l.color);
  }
  while (cells.length < 100) cells.push(palette.squares[0]);

  const gx0 = 36;
  const gy0 = 72;
  const cellSize = 22;
  const sqSize = 18;
  let gridSvg = '';

  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const delay = (i * 0.025).toFixed(3);
    gridSvg += `<rect class="lang-sq" x="${gx0 + c * cellSize}" y="${gy0 + r * cellSize}" width="${sqSize}" height="${sqSize}" rx="3" fill="${cells[i]}" style="animation-delay:${delay}s"/>`;
  }

  let textPool = 'LANGUAGES (100%)' + (data.isSample ? 'Sample data' : '');
  let legendSvg = '';
  allocated.forEach((l, i) => {
    const ly = 96 + i * 36;
    const pct = `${Math.round(l.percent)}%`;
    textPool += l.name + pct;
    legendSvg += `
      <rect x="292" y="${ly - 12}" width="14" height="14" rx="3" fill="${l.color}"/>
      <text class="text-main" x="316" y="${ly}" font-size="14" font-weight="700">${escapeXml(l.name)}</text>
      <text class="text-sec" x="${width - 36}" y="${ly}" font-size="14" text-anchor="end">${pct}</text>
    `;
  });

  const sampleBadge = data.isSample
    ? `<text class="text-sec" x="${width - 28}" y="35" font-size="11" text-anchor="end">Sample data</text>`
    : '';

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .lang-sq {
      animation: langPop 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    @keyframes langPop {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
  `;

  const body = `
    <rect x="28" y="24" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="48" y="35" font-size="14" font-weight="700">LANGUAGES</text>
    ${sampleBadge}
    ${gridSvg}
    ${legendSvg}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'Languages Breakdown' });
}

// 6. STREAK CARD (1280 wide: full year graph + longest streak light up + metrics)
async function renderStreak(data, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 1280;
  const height = 270;
  const info = computeStreaks(data.calendar);
  const weeks = data.calendar.weeks || [];

  const gx0 = 36;
  const gy0 = 76;
  const cell = 15.5;
  const sq = 12.5;
  const maxCount = Math.max(1, ...info.days.map((d) => d.contributionCount));

  let graphSvg = '';
  weeks.forEach((w, wi) => {
    (w.contributionDays || []).forEach((d, di) => {
      let lvl = 0;
      if (d.contributionCount > 0) {
        lvl = Math.min(4, Math.max(1, Math.ceil((d.contributionCount / maxCount) * 4)));
      }
      const inLongest = info.longest > 0 && d.date >= info.longestStart && d.date <= info.longestEnd;
      const x = gx0 + wi * cell;
      const y = gy0 + di * cell;
      if (inLongest) {
        const dayIdx = Math.round((new Date(d.date) - new Date(info.longestStart)) / 86400000);
        const delay = (1.6 + dayIdx * 0.06).toFixed(2);
        const highlight = mode === 'dark' ? '#FFFFFF' : palette.squares[4];
        graphSvg += `<rect class="streak-sq" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.5" fill="${palette.squares[lvl]}" style="--base:${palette.squares[lvl]};--hi:${highlight};animation-delay:${delay}s"/>`;
      } else {
        const delay = (wi * 0.025).toFixed(3);
        graphSvg += `<rect class="cal-sq" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.5" fill="${palette.squares[lvl]}" style="animation-delay:${delay}s"/>`;
      }
    });
  });

  const statsX = 890;
  const metrics = [
    { label: 'TOTAL CONTRIBUTIONS', value: String(info.total), sub: `${info.firstDate} — ${info.lastDate}` },
    { label: 'CURRENT STREAK', value: `${info.currentStreak} days`, sub: info.currentStreak ? `${info.currentStart} — ${info.currentEnd}` : 'No active streak' },
    { label: 'LONGEST STREAK', value: `${info.longest} days`, sub: info.longest ? `${info.longestStart} — ${info.longestEnd}` : '—' }
  ];

  let textPool = 'CONTRIBUTION STREAK' + (data.isSample ? 'Sample data' : '');
  let metricsSvg = '';
  metrics.forEach((m, i) => {
    const my = 76 + i * 62;
    textPool += m.label + m.value + m.sub;
    metricsSvg += `
      <text class="text-sec" x="${statsX}" y="${my}" font-size="11" font-weight="700">${escapeXml(m.label)}</text>
      <text class="text-main" x="${statsX}" y="${my + 22}" font-size="20" font-weight="700">${escapeXml(m.value)}</text>
      <text class="text-sec" x="${statsX}" y="${my + 38}" font-size="11">${escapeXml(m.sub)}</text>
    `;
  });

  const sampleBadge = data.isSample
    ? `<text class="text-sec" x="${width - 32}" y="35" font-size="11" text-anchor="end">Sample data</text>`
    : '';

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .cal-sq {
      animation: calPop 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .streak-sq {
      animation: streakGlow 12s infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    @keyframes calPop {
      0%, 2% { opacity: 0; transform: scale(0.4); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes streakGlow {
      0%, 2% { opacity: 0; fill: var(--base); transform: scale(0.4); }
      14% { opacity: 1; fill: var(--base); transform: scale(1); }
      24% { opacity: 1; fill: var(--hi); transform: scale(1.18); }
      34%, 86% { opacity: 1; fill: var(--hi); transform: scale(1); }
      94%, 100% { opacity: 0; fill: var(--base); transform: scale(0.4); }
    }
  `;

  const body = `
    <rect x="32" y="24" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="54" y="35" font-size="14" font-weight="700">CONTRIBUTION STREAK</text>
    ${sampleBadge}
    ${graphSvg}
    <line x1="868" y1="54" x2="868" y2="${height - 28}" stroke="${palette.border}" stroke-width="1"/>
    ${metricsSvg}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'Contribution Streak' });
}

// 7a. PROJECTS HEADING CARD (1280x72)
async function renderProjectsHeading(totalCount, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 1280;
  const height = 72;
  const text = `MASTER PROJECT DIRECTORY (${totalCount} SYSTEMS)`;
  const fontCss = await buildFontFaceCss(text, fontRegBuf, fontBoldBuf);

  let squares = '';
  for (let i = 0; i < 8; i++) {
    const shade = palette.squares[(i % 4) + 1];
    const delay = (i * 0.08).toFixed(2);
    squares += `<rect class="hd-sq" x="${width - 170 + i * 18}" y="28" width="14" height="14" rx="2.5" fill="${shade}" style="animation-delay:${delay}s"/>`;
  }

  const extraCss = `
    .hd-sq { animation: hdPop 12s infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes hdPop {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
  `;

  const body = `
    <rect x="32" y="29" width="14" height="14" rx="2.5" fill="${palette.squares[4]}"/>
    <text class="text-main" x="56" y="42" font-size="18" font-weight="700">${escapeXml(text)}</text>
    ${squares}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'Master Project Directory' });
}

// 7b. CATEGORY HEADING CARD (1280x58)
async function renderCategoryHeading(cat, idx, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 1280;
  const height = 58;
  const label = `${cat.title} (${cat.projects.length})`;
  const fontCss = await buildFontFaceCss(label, fontRegBuf, fontBoldBuf);

  let squares = '';
  for (let i = 0; i < 5; i++) {
    const delay = (idx * 0.1 + i * 0.07).toFixed(2);
    squares += `<rect class="cat-sq" x="${width - 118 + i * 16}" y="23" width="11" height="11" rx="2" fill="${palette.squares[Math.min(4, i + 1)]}" style="animation-delay:${delay}s"/>`;
  }

  const extraCss = `
    .cat-sq { animation: catPop 12s infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes catPop {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
  `;

  const body = `
    <rect x="32" y="23" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-sec" x="52" y="34" font-size="14" font-weight="700">${escapeXml(label)}</text>
    ${squares}
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: cat.title });
}

// 7c. PROJECT CARD (630x220)
async function renderProject(proj, idx, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 630;
  const height = 220;
  const descLines = wrapText(proj.description, 56).slice(0, 2);
  const tierLabel = proj.tier === 'PRIORITY' ? 'PRIORITY' : 'FEATURED';
  let textPool = proj.name + descLines.join('') + proj.language + tierLabel + (proj.tags || []).join('');

  let tagsSvg = '';
  let tagX = 158;
  for (const tag of (proj.tags || []).slice(0, 3)) {
    const tw = tag.length * 7.8 + 18;
    tagsSvg += `
      <rect x="${tagX}" y="164" width="${tw}" height="24" rx="4" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1"/>
      <text class="text-sec" x="${tagX + 9}" y="180" font-size="11.5">${escapeXml(tag)}</text>
    `;
    tagX += tw + 8;
  }

  let cornerSquares = '';
  for (let i = 0; i < 4; i++) {
    const delay = ((idx % 4) * 0.15 + i * 0.08).toFixed(2);
    cornerSquares += `<rect class="p-sq" x="${width - 96 + i * 18}" y="28" width="12" height="12" rx="2" fill="${palette.squares[i + 1]}" style="animation-delay:${delay}s"/>`;
  }

  const tierFill = proj.tier === 'PRIORITY' ? palette.squares[1] : palette.squares[0];
  const tierStroke = proj.tier === 'PRIORITY' ? palette.squares[3] : palette.border;
  const tierBadge = `
    <rect x="${width - 184}" y="23" width="76" height="22" rx="4" fill="${tierFill}" stroke="${tierStroke}" stroke-width="1"/>
    <text class="text-main" x="${width - 146}" y="38" font-size="10.5" font-weight="700" text-anchor="middle">${tierLabel}</text>
  `;

  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const extraCss = `
    .p-sq { animation: pPop 12s infinite; transform-box: fill-box; transform-origin: center; }
    .p-body { animation: pFade 12s infinite; }
    @keyframes pPop {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
    @keyframes pFade {
      0%, 4% { opacity: 0; }
      16%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    ${cornerSquares}
    <g class="p-body">
      <rect x="28" y="28" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
      <text class="text-main" x="48" y="40" font-size="17" font-weight="700">${escapeXml(proj.name)}</text>
      ${tierBadge}
      <text class="text-sec" x="28" y="84" font-size="13.5">${escapeXml(descLines[0] || '')}</text>
      <text class="text-sec" x="28" y="108" font-size="13.5">${escapeXml(descLines[1] || '')}</text>
      <rect x="28" y="170" width="12" height="12" rx="3" fill="${proj.languageColor || palette.squares[3]}"/>
      <text class="text-main" x="48" y="181" font-size="13" font-weight="700">${escapeXml(proj.language)}</text>
      ${tagsSvg}
    </g>
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: proj.name });
}

// 8. LINK BUTTON CARD (295x96)
async function renderLink(link, idx, palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 295;
  const height = 96;
  const textPool = link.label + (link.sublabel || '');
  const fontCss = await buildFontFaceCss(textPool, fontRegBuf, fontBoldBuf);
  const iconSvg = getIconSvgContent(link.icon, palette.text, 28);
  const delay = (idx * 0.12).toFixed(2);

  const extraCss = `
    .lnk-sq { animation: lnkPop 12s infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes lnkPop {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      14%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
  `;

  const body = `
    <rect class="lnk-sq" x="20" y="20" width="56" height="56" rx="8" fill="${palette.squares[0]}" stroke="${palette.border}" stroke-width="1" style="animation-delay:${delay}s"/>
    <g transform="translate(34, 34)">${iconSvg}</g>
    <text class="text-main" x="92" y="44" font-size="16" font-weight="700">${escapeXml(link.label)}</text>
    <text class="text-sec" x="92" y="66" font-size="12">${escapeXml(link.sublabel || '')}</text>
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: link.label });
}

// 9. FOOTER CARD (1280x110)
async function renderFooter(palette, mode, fontRegBuf, fontBoldBuf) {
  const width = 1280;
  const height = 110;
  const cmd = '$ git push origin main';
  const done = 'Everything up-to-date';
  const fontCss = await buildFontFaceCss(cmd + done, fontRegBuf, fontBoldBuf);

  const barCount = 32;
  const barX0 = 310;
  const barY = 47;
  let barSvg = '';
  for (let i = 0; i < barCount; i++) {
    const shade = palette.squares[Math.min(4, Math.floor((i / barCount) * 4) + 1)];
    const delay = (i * 0.06).toFixed(2);
    barSvg += `<rect class="bar-sq" x="${barX0 + i * 20}" y="${barY}" width="15" height="15" rx="3" fill="${shade}" style="animation-delay:${delay}s"/>`;
  }

  const extraCss = `
    .bar-sq { animation: barFill 12s infinite; transform-box: fill-box; transform-origin: center; }
    .done-txt { animation: doneIn 12s infinite; }
    @keyframes barFill {
      0%, 2% { opacity: 0; transform: scale(0.3); }
      12%, 86% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.3); }
    }
    @keyframes doneIn {
      0%, 18% { opacity: 0; }
      28%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="32" y="48" width="12" height="12" rx="2" fill="${palette.squares[3]}"/>
    <text class="text-main" x="54" y="60" font-size="15" font-weight="700">${cmd}</text>
    ${barSvg}
    <text class="done-txt text-sec" x="${width - 36}" y="60" font-size="15" font-weight="700" text-anchor="end">${done}</text>
  `;

  return wrapSvg({ width, height, palette, fontCss, extraCss, body, title: 'git push origin main' });
}

function pictureTag(name, alt, widthAttr) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg" />
  <img alt="${escapeXml(alt)}" src="profile/cards/${name}-light.svg" width="${widthAttr}" />
</picture>`;
}

function getCategories(config) {
  if (Array.isArray(config.projectCategories) && config.projectCategories.length > 0) {
    return config.projectCategories;
  }
  return [{ id: 'featured', title: 'FEATURED PROJECTS', projects: config.projects || [] }];
}

function buildReadme(config) {
  const categories = getCategories(config);
  const categoryBlocks = [];

  for (const cat of categories) {
    const heading = pictureTag(`projects-cat-${cat.id}`, cat.title, '100%');
    const pairs = [];
    for (let i = 0; i < cat.projects.length; i += 2) {
      const left = cat.projects[i];
      const right = cat.projects[i + 1];
      const leftHtml = `<a href="${escapeXml(left.url)}">${pictureTag(`project-${cat.id}-${i}`, `${left.name} — ${left.description}`, '49%')}</a>`;
      const rightHtml = right
        ? `<a href="${escapeXml(right.url)}">${pictureTag(`project-${cat.id}-${i + 1}`, `${right.name} — ${right.description}`, '49%')}</a>`
        : '';
      pairs.push(`<p align="center">\n${leftHtml}\n${rightHtml}\n</p>`);
    }
    categoryBlocks.push(`${heading}\n\n${pairs.join('\n\n')}`);
  }

  const linkHtml = config.links
    .map((l, i) => `<a href="${escapeXml(l.url)}">${pictureTag(`link-${i}`, `${l.label}: ${l.sublabel}`, '23%')}</a>`)
    .join('\n');

  return `<div align="center">

${pictureTag('header', `${config.name} — ${config.role}`, '100%')}

${pictureTag('about', `${config.name} — git log about`, '100%')}

${pictureTag('stack', `${config.name} — Tech Stack`, '100%')}

<p align="center">
${pictureTag('stats', `${config.username} GitHub Stats`, '49%')}
${pictureTag('languages', `${config.username} Languages Breakdown`, '49%')}
</p>

${pictureTag('streak', `${config.username} Contribution Streak`, '100%')}

${pictureTag('projects-heading', 'Master Project Directory', '100%')}

${categoryBlocks.join('\n\n')}

<p align="center">
${linkHtml}
</p>

${pictureTag('footer', 'git push origin main — Everything up-to-date', '100%')}

</div>
`;
}

function buildPreviewHtml(config) {
  const categories = getCategories(config);
  const renderModeHtml = (mode) => {
    const catHtml = categories
      .map((cat) => {
        const pairs = [];
        for (let i = 0; i < cat.projects.length; i += 2) {
          const left = cat.projects[i];
          const right = cat.projects[i + 1];
          const lTag = `<a href="${escapeXml(left.url)}" target="_blank"><img src="/profile/cards/project-${cat.id}-${i}-${mode}.svg" alt="${escapeXml(left.name)}" /></a>`;
          const rTag = right
            ? `<a href="${escapeXml(right.url)}" target="_blank"><img src="/profile/cards/project-${cat.id}-${i + 1}-${mode}.svg" alt="${escapeXml(right.name)}" /></a>`
            : '';
          pairs.push(`<div class="pair">${lTag}${rTag}</div>`);
        }
        return `<img src="/profile/cards/projects-cat-${cat.id}-${mode}.svg" width="100%" alt="${escapeXml(cat.title)}" />\n        ${pairs.join('\n        ')}`;
      })
      .join('\n        ');

    const linksHtml = config.links
      .map((l, i) => `<a href="${escapeXml(l.url)}" target="_blank"><img src="/profile/cards/link-${i}-${mode}.svg" alt="${escapeXml(l.label)}" /></a>`)
      .join('\n          ');

    return `<div class="gh-readme">
        <img src="/profile/cards/header-${mode}.svg" width="100%" alt="Header" />
        <img src="/profile/cards/about-${mode}.svg" width="100%" alt="About" />
        <img src="/profile/cards/stack-${mode}.svg" width="100%" alt="Stack" />
        <div class="pair">
          <img src="/profile/cards/stats-${mode}.svg" alt="Stats" />
          <img src="/profile/cards/languages-${mode}.svg" alt="Languages" />
        </div>
        <img src="/profile/cards/streak-${mode}.svg" width="100%" alt="Streak" />
        <img src="/profile/cards/projects-heading-${mode}.svg" width="100%" alt="Projects" />
        ${catHtml}
        <div class="links">
          ${linksHtml}
        </div>
        <img src="/profile/cards/footer-${mode}.svg" width="100%" alt="Footer" />
      </div>`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GitHub Profile Cards Preview — ${escapeXml(config.username)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; background: #0d1117; color: #e6edf3; }
    header { position: sticky; top: 0; z-index: 10; background: #161b22; border-bottom: 1px solid #30363d; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; }
    .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(920px, 1fr)); gap: 24px; padding: 24px; }
    .panel { border-radius: 12px; padding: 24px; border: 1px solid #30363d; }
    .panel.light { background: #ffffff; color: #1f2328; border-color: #d0d7de; }
    .panel.dark { background: #0d1117; color: #e6edf3; }
    .panel h2 { margin: 0 0 16px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; }
    .gh-readme { max-width: 896px; margin: 0 auto; text-align: center; }
    .gh-readme img { display: inline-block; vertical-align: middle; margin: 6px 0; }
    .pair { display: flex; justify-content: space-between; gap: 2%; margin: 6px 0; }
    .pair a, .pair img { width: 49%; }
    .pair a img { width: 100%; margin: 0; }
    .links { display: flex; justify-content: space-between; gap: 2.6%; margin: 6px 0; }
    .links a { width: 23%; }
    .links a img { width: 100%; margin: 0; }
  </style>
</head>
<body>
  <header>
    <strong>GitHub Profile README Preview (896px README width)</strong>
    <span>Light &amp; Dark Mode — Animated SVG Cards</span>
  </header>
  <div class="split">
    <section class="panel light">
      <h2>Light Mode</h2>
      ${renderModeHtml('light')}
    </section>
    <section class="panel dark">
      <h2>Dark Mode</h2>
      ${renderModeHtml('dark')}
    </section>
  </div>
</body>
</html>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const categories = getCategories(config);
  const totalProjects = categories.reduce((s, c) => s + c.projects.length, 0);

  let data;
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    data = { isSample: false, ...JSON.parse(raw) };
  } catch {
    console.log('profile/data/github.json not found — using sample data with "Sample data" label.');
    data = getSampleData();
  }

  const [fontRegBuf, fontBoldBuf, photoGrid] = await Promise.all([
    fs.readFile(FONT_REG_PATH),
    fs.readFile(FONT_BOLD_PATH),
    loadPhotoGrid(config.photo)
  ]);

  await fs.mkdir(CARDS_DIR, { recursive: true });
  // Remove stale project cards before rendering
  const existing = await fs.readdir(CARDS_DIR);
  await Promise.all(
    existing
      .filter((f) => f.startsWith('project-') || f.startsWith('projects-cat-'))
      .map((f) => fs.unlink(path.join(CARDS_DIR, f)))
  );

  let renderedCount = 0;
  for (const mode of ['light', 'dark']) {
    const palette = config.colors[mode];
    const outputs = [
      ['header', await renderHeader(config, photoGrid, palette, mode, fontRegBuf, fontBoldBuf)],
      ['about', await renderAbout(config, palette, mode, fontRegBuf, fontBoldBuf)],
      ['stack', await renderStack(config, palette, mode, fontRegBuf, fontBoldBuf)],
      ['stats', await renderStats(data, palette, mode, fontRegBuf, fontBoldBuf)],
      ['languages', await renderLanguages(data, palette, mode, fontRegBuf, fontBoldBuf)],
      ['streak', await renderStreak(data, palette, mode, fontRegBuf, fontBoldBuf)],
      ['projects-heading', await renderProjectsHeading(totalProjects, palette, mode, fontRegBuf, fontBoldBuf)],
      ['footer', await renderFooter(palette, mode, fontRegBuf, fontBoldBuf)]
    ];

    let globalIdx = 0;
    for (let ci = 0; ci < categories.length; ci++) {
      const cat = categories[ci];
      outputs.push([
        `projects-cat-${cat.id}`,
        await renderCategoryHeading(cat, ci, palette, mode, fontRegBuf, fontBoldBuf)
      ]);
      for (let pi = 0; pi < cat.projects.length; pi++) {
        outputs.push([
          `project-${cat.id}-${pi}`,
          await renderProject(cat.projects[pi], globalIdx++, palette, mode, fontRegBuf, fontBoldBuf)
        ]);
      }
    }

    for (let i = 0; i < config.links.length; i++) {
      outputs.push([`link-${i}`, await renderLink(config.links[i], i, palette, mode, fontRegBuf, fontBoldBuf)]);
    }

    renderedCount += outputs.length;
    await Promise.all(
      outputs.map(([name, svg]) => fs.writeFile(path.join(CARDS_DIR, `${name}-${mode}.svg`), svg, 'utf8'))
    );
  }

  await Promise.all([
    fs.writeFile(path.join(ROOT, 'README.md'), buildReadme(config), 'utf8'),
    fs.writeFile(path.join(__dirname, 'preview.html'), buildPreviewHtml(config), 'utf8')
  ]);
  console.log(`Rendered ${renderedCount} SVG cards (${totalProjects} categorized projects) and updated README.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
