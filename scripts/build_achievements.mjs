/**
 * build_achievements.mjs — Generates Cyber-Matrix & Glitch Achievements SVGs (dark & light themes):
 *   - achievements-header-{dark,light}.svg      (900x56, matrix + RGB glitch + typing + shimmer)
 *   - achievement-hackrush-{dark,light}.svg     (290x210, matrix rain + scanline + glitch + HUD)
 *   - achievement-caterpillar-{dark,light}.svg  (290x210)
 *   - achievement-iccsi-{dark,light}.svg        (290x210)
 *   - achievements-more-{dark,light}.svg        (900x54, matrix + glitch CTA)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'achievements');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "'Times New Roman',Times,Georgia,serif";

const fontBoldBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const fontBold = opentype.parse(fontBoldBuf.buffer.slice(fontBoldBuf.byteOffset, fontBoldBuf.byteOffset + fontBoldBuf.byteLength));

const THEMES = {
  dark: {
    bgTop: '#0b101b',
    bgBot: '#070b13',
    bdr: 'rgba(88,182,255,0.28)',
    title: '#f1f5f9',
    sub: '#94a3b8',
    accent: '#38bdf8',
    glitchA: '#22d3ee',
    glitchB: '#f43f5e',
    gold: '#fbbf24',
    emerald: '#34d399',
    pillBg: 'rgba(255,255,255,0.05)',
    pillBdr: 'rgba(255,255,255,0.14)',
    hairline: 'rgba(255,255,255,0.10)',
  },
  light: {
    bgTop: '#ffffff',
    bgBot: '#f1f5f9',
    bdr: 'rgba(9,105,218,0.28)',
    title: '#0f172a',
    sub: '#475569',
    accent: '#0284c7',
    glitchA: '#0891b2',
    glitchB: '#e11d48',
    gold: '#d97706',
    emerald: '#059669',
    pillBg: 'rgba(15,23,42,0.04)',
    pillBdr: 'rgba(15,23,42,0.14)',
    hairline: 'rgba(15,23,42,0.10)',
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

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function matrixGrid(W, H, color, step = 14, maxOp = 0.20) {
  const cells = [];
  const cols = Math.floor((W - 16) / step);
  const rows = Math.floor((H - 12) / step);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (c * 19 + r * 37 + c * r * 5) % 13;
      if (h < 6) continue;
      const mx = 10 + c * step;
      const my = 8 + r * step;
      const dur = (3.2 + (h % 4) * 0.8).toFixed(1);
      const begin = (((c * 0.17 + r * 0.41) % 4.2)).toFixed(2);
      const hi = (maxOp * (0.6 + (h % 3) * 0.25)).toFixed(2);
      cells.push(
        `    <rect x="${mx}" y="${my}" width="5" height="5" rx="1" fill="${color}" opacity="0.03"><animate attributeName="opacity" values="0.03;${hi};0.03" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`
      );
    }
  }
  return cells.join('\n');
}

function hudBrackets(W, H, color, len = 12, pad = 6) {
  return `  <path d="M${pad} ${pad + len}V${pad}H${pad + len} M${W - pad - len} ${pad}H${W - pad}V${pad + len} M${pad} ${H - pad - len}V${H - pad}H${pad + len} M${W - pad - len} ${H - pad}H${W - pad}V${H - pad - len}" fill="none" stroke="${color}" stroke-width="1.6" stroke-opacity="0.75"/>`;
}

function buildHeader(themeName) {
  const th = THEMES[themeName];
  const id = `ah-${themeName}`;
  const W = 900;
  const H = 56;
  const titleText = 'ACHIEVEMENTS & RECOGNITION';
  const titleSize = 24;
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const startX = Math.round(450 - titleW / 2);
  const endX = startX + titleW + 4;
  const titlePath = fontBold.getPath(titleText, startX, 35, titleSize, { kerning: true }).toPathData(2);
  const mat = matrixGrid(W, H, th.accent, 16, 0.16);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>ACHIEVEMENTS &amp; RECOGNITION</title>
  <desc>Achievements and Recognition</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-outer"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
    <clipPath id="${id}-clip"><rect x="${startX - 2}" y="8" width="${titleW + 6}" height="34">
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
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${th.bgTop}" stroke="${th.bdr}" stroke-width="1"/>
    <g clip-path="url(#${id}-outer)">
${mat}
    </g>
${hudBrackets(W, H, th.accent, 10, 5)}
    <g clip-path="url(#${id}-clip)">
      <path d="${titlePath}" fill="${th.glitchA}" opacity="0">
        <animate attributeName="opacity" values="0;0;0.75;0;0;0.6;0;0" keyTimes="0;0.42;0.44;0.46;0.84;0.86;0.88;1" dur="5s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;-3 0;2 -1;0 0;3 0;0 0" keyTimes="0;0.42;0.44;0.46;0.86;1" dur="5s" repeatCount="indefinite"/>
      </path>
      <path d="${titlePath}" fill="${th.glitchB}" opacity="0">
        <animate attributeName="opacity" values="0;0;0.75;0;0;0.6;0;0" keyTimes="0;0.42;0.44;0.46;0.84;0.86;0.88;1" dur="5s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;3 0;-2 1;0 0;-3 0;0 0" keyTimes="0;0.42;0.44;0.46;0.86;1" dur="5s" repeatCount="indefinite"/>
      </path>
      <path d="${titlePath}" fill="url(#${id}-shim)"/>
    </g>
    <rect x="${endX}" y="15" width="2.2" height="22" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${startX};${endX};${endX};${startX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
  </g>
</svg>\n`;
}

function buildAchievementCard(item, idx, themeName) {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `ac-${item.slug}-${themeName}`;
  const W = 290;
  const H = 412;
  const color = item.tone === 'gold' ? th.gold : item.tone === 'emerald' ? th.emerald : th.accent;
  const mat = matrixGrid(W, H, color, 15, isDark ? 0.18 : 0.12);

  const titlePath = fontBold.getPath(item.title, 18, 84, 17.5, { kerning: true }).toPathData(2);
  const tagW = Math.ceil(fontBold.getAdvanceWidth(item.tag, 9.5, { kerning: true })) + 18;
  const projW = Math.ceil(fontBold.getAdvanceWidth(item.target, 10.5, { kerning: true })) + 20;
  const icon = lucideGlyph(item.icon, 20, W - 47, 22, color, `${id}-ic`);
  const beginDelay = (idx * 0.7).toFixed(1);
  const imgBuf = fs.readFileSync(`/tmp/certs/${item.slug}_sm.jpg`);
  const b64 = imgBuf.toString('base64');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(item.title)} — ${esc(item.rank)}</title>
  <desc>${esc(item.rank)} · ${esc(item.org)} · ${esc(item.target)}</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bgTop}"/>
      <stop offset="100%" stop-color="${th.bgBot}"/>
    </linearGradient>
    <linearGradient id="${id}-scan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${color}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
    <clipPath id="${id}-imgclip"><rect x="15" y="226" width="260" height="170" rx="8"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${color}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-120 0;320 0" dur="3.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#${id}-bg)" stroke="${color}" stroke-opacity="0.40" stroke-width="1"/>
    <g clip-path="url(#${id}-clip)">
${mat}
      <rect x="0" y="-30" width="${W}" height="28" fill="url(#${id}-scan)">
        <animateTransform attributeName="transform" type="translate" values="0 0;0 ${H + 40}" dur="5s" begin="${beginDelay}s" repeatCount="indefinite"/>
      </rect>
    </g>
${hudBrackets(W, H, color, 12, 6)}
    <rect x="18" y="18" width="${tagW}" height="20" rx="4" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-opacity="0.55" stroke-width="1"/>
    <text x="${18 + tagW / 2}" y="31.5" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${color}">${esc(item.tag)}</text>
    <rect x="${W - 56}" y="14" width="36" height="36" rx="8" fill="${color}" fill-opacity="0.10" stroke="${color}" stroke-opacity="0.45" stroke-width="1"/>
    ${icon}
    <path d="${titlePath}" fill="${th.glitchA}" opacity="0">
      <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes="0;0.45;0.47;0.49;1" dur="4.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;-2.5 0;2 0;0 0" keyTimes="0;0.45;0.47;1" dur="4.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </path>
    <path d="${titlePath}" fill="${th.glitchB}" opacity="0">
      <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes="0;0.45;0.47;0.49;1" dur="4.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;2.5 0;-2 0;0 0" keyTimes="0;0.45;0.47;1" dur="4.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </path>
    <path d="${titlePath}" fill="url(#${id}-shim)"/>
    <text x="18" y="106" font-family="${SANS}" font-size="12.5" font-weight="700" fill="${color}">${esc(item.rank)}</text>
    <text x="18" y="124" font-family="${SANS}" font-size="11.5" font-weight="500" fill="${th.sub}">${esc(item.org)}</text>
    <rect x="18" y="136" width="${projW}" height="22" rx="6" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
    <text x="${18 + projW / 2}" y="150.5" text-anchor="middle" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.title}">${esc(item.target)}</text>
    <line x1="18" y1="168" x2="${W - 18}" y2="168" stroke="${th.hairline}" stroke-width="1"/>
    <circle cx="24" cy="184" r="3" fill="${color}">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <text x="34" y="187.5" font-family="${SANS}" font-size="11" font-weight="700" fill="${th.sub}">${esc(item.date)}</text>
    <text x="${W - 102}" y="187.5" font-family="${SANS}" font-size="11" font-weight="700" fill="${color}">LinkedIn Post</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" begin="${beginDelay}s" repeatCount="indefinite"/>
      <path d="M${W - 28} 184h9m-3-3 3 3-3 3" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <line x1="15" y1="200" x2="${W - 15}" y2="200" stroke="${color}" stroke-opacity="0.30" stroke-width="1" stroke-dasharray="4 3"/>
    <circle cx="15" cy="200" r="2.2" fill="${color}" opacity="0.7"/>
    <circle cx="${W - 15}" cy="200" r="2.2" fill="${color}" opacity="0.7"/>
    <circle cx="21" cy="215" r="2.5" fill="${color}">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="2.4s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </circle>
    <text x="30" y="218.5" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${color}">VERIFIED CERTIFICATE</text>
    <text x="${W - 16}" y="218.5" text-anchor="end" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${th.sub}">${esc(item.date)}</text>
  </g>
  <g clip-path="url(#${id}-imgclip)">
    <image href="data:image/jpeg;base64,${b64}" x="15" y="226" width="260" height="170" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <g class="accent-cycle">
    <rect x="15" y="226" width="260" height="170" rx="8" fill="none" stroke="${color}" stroke-opacity="0.50" stroke-width="1.2"/>
  </g>
</svg>\n`;
}

function buildMoreRecognition(themeName) {
  const th = THEMES[themeName];
  const id = `am-${themeName}`;
  const W = 900;
  const H = 52;
  const mat = matrixGrid(W, H, th.accent, 18, 0.14);
  const titlePath = fontBold.getPath('Explore All Recognition & Certifications on Portfolio', 22, 32, 15, { kerning: true }).toPathData(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>All Recognition on Portfolio</title>
  <desc>View all awards, honors and certifications on portfolio</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${th.bgTop}" stroke="${th.bdr}" stroke-width="1"/>
    <g clip-path="url(#${id}-clip)">
${mat}
    </g>
${hudBrackets(W, H, th.accent, 9, 5)}
    <path d="${titlePath}" fill="${th.title}"/>
    <rect x="742" y="12" width="136" height="28" rx="14" fill="none" stroke="${th.accent}" stroke-opacity="0.7" stroke-width="1"/>
    <text x="758" y="30" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${th.accent}">All Recognition</text>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 0;0 0;0 0" keyTimes="0;0.15;0.3;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="4s" repeatCount="indefinite"/>
      <path d="M852 26h11m-4-4 4 4-4 4" fill="none" stroke="${th.accent}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>\n`;
}

function buildCertFrame(item, idx, themeName) {
  const th = THEMES[themeName];
  const id = `cf-${item.slug}-${themeName}`;
  const W = 290;
  const H = 216;
  const color = item.tone === 'gold' ? th.gold : item.tone === 'emerald' ? th.emerald : th.accent;
  const imgBuf = fs.readFileSync(`/tmp/certs/${item.slug}_sm.jpg`);
  const b64 = imgBuf.toString('base64');
  const beginDelay = (idx * 0.7).toFixed(1);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(item.title)} Certificate</title>
  <desc>Framed certificate for ${esc(item.title)} — ${esc(item.rank)}</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bgTop}"/>
      <stop offset="100%" stop-color="${th.bgBot}"/>
    </linearGradient>
    <linearGradient id="${id}-scan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${color}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-imgclip"><rect x="15" y="29" width="260" height="172" rx="8"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#${id}-bg)" stroke="${color}" stroke-opacity="0.42" stroke-width="1"/>
${hudBrackets(W, H, color, 11, 6)}
    <circle cx="21" cy="16" r="2.6" fill="${color}">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="2.4s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </circle>
    <text x="30" y="19.5" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${color}">VERIFIED CERTIFICATE</text>
    <text x="${W - 16}" y="19.5" text-anchor="end" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${th.sub}">${esc(item.date)}</text>
  </g>
  <g clip-path="url(#${id}-imgclip)">
    <image href="data:image/jpeg;base64,${b64}" x="15" y="29" width="260" height="172" preserveAspectRatio="xMidYMid slice"/>
    <rect x="15" y="-20" width="260" height="22" fill="url(#${id}-scan)">
      <animateTransform attributeName="transform" type="translate" values="0 0;0 230" dur="4.8s" begin="${beginDelay}s" repeatCount="indefinite"/>
    </rect>
  </g>
  <g class="accent-cycle">
    <rect x="15" y="29" width="260" height="172" rx="8" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="1.2"/>
  </g>
</svg>\n`;
}

const ITEMS = [
  {
    slug: 'hackrush',
    tag: '01 // 1ST PLACE WINNER',
    title: 'HackRush 2025',
    rank: '1st Place National Hackathon Winner',
    org: 'Coimbatore Institute of Technology',
    target: 'Project: CrediSense AI',
    date: 'Feb 2025',
    icon: 'trophy',
    tone: 'emerald',
  },
  {
    slug: 'caterpillar',
    tag: '02 // TOP 10 OF 1,500+',
    title: 'Caterpillar Tech Challenge',
    rank: 'Top 10 Finalist (1,500+ Teams)',
    org: 'Caterpillar Inc., Bengaluru',
    target: 'Project: SENTINEX AI',
    date: 'Mar 2026',
    icon: 'award',
    tone: 'gold',
  },
  {
    slug: 'iccsi',
    tag: '03 // RESEARCH PAPER',
    title: 'ICCSI 2026 · Springer',
    rank: 'Certificate of Appreciation',
    org: 'S-VYASA · IFIP · Springer AICT',
    target: 'Paper: Agentic CTI-Hybrid',
    date: 'Dec 2026',
    icon: 'scroll-text',
    tone: 'accent',
  },
];

const generated = [];
for (const theme of ['dark', 'light']) {
  const files = [
    [`achievements-header-${theme}.svg`, buildHeader(theme)],
    ...ITEMS.map((it, idx) => [`achievement-${it.slug}-${theme}.svg`, buildAchievementCard(it, idx, theme)]),
    ...ITEMS.map((it, idx) => [`cert-${it.slug}-${theme}.svg`, buildCertFrame(it, idx, theme)]),
    [`achievements-more-${theme}.svg`, buildMoreRecognition(theme)],
  ];
  for (const [name, content] of files) {
    const p = path.join(OUT_DIR, name);
    fs.writeFileSync(p, content, 'utf8');
    generated.push({ file: name, bytes: fs.statSync(p).size });
  }
}

console.log(`Generated ${generated.length} achievement SVGs:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(36)} ${g.bytes} bytes`);
}
