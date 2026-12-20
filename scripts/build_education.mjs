/**
 * build_education.mjs — Generates a unique Academic Blueprint & Neural Progression Education SVG (dark & light themes).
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

const SANS = "'Times New Roman',Times,Georgia,serif";

const fontBoldBuf = fs.readFileSync('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf');
const fontBold = opentype.parse(fontBoldBuf.buffer.slice(fontBoldBuf.byteOffset, fontBoldBuf.byteOffset + fontBoldBuf.byteLength));

const THEMES = {
  dark: {
    bgTop: '#0d1422',
    bgBot: '#090e18',
    bdr: 'rgba(88,182,255,0.28)',
    grid: 'rgba(88,182,255,0.055)',
    title: '#f1f5f9',
    sub: '#cbd5e1',
    muted: '#94a3b8',
    accent: '#38bdf8',
    accent2: '#a78bfa',
    emerald: '#34d399',
    pillBg: 'rgba(255,255,255,0.05)',
    pillBdr: 'rgba(255,255,255,0.14)',
    hairline: 'rgba(255,255,255,0.10)',
  },
  light: {
    bgTop: '#ffffff',
    bgBot: '#f1f5f9',
    bdr: 'rgba(9,105,218,0.28)',
    grid: 'rgba(9,105,218,0.06)',
    title: '#0f172a',
    sub: '#334155',
    muted: '#64748b',
    accent: '#0284c7',
    accent2: '#7c3aed',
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

function lucideGlyph(name, size, x, y, color, prefix) {
  const data = getIconData(lucideJson, name);
  const rendered = iconToSVG(data, { height: size });
  const body = replaceIDs(rendered.body, prefix).replace(/currentColor/g, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function buildEducation(themeName) {
  const th = THEMES[themeName];
  const id = `edu-${themeName}`;
  const W = 900;
  const H = 248;

  const titleText = 'EDUCATION';
  const titleSize = 24;
  const titleW = Math.ceil(fontBold.getAdvanceWidth(titleText, titleSize, { kerning: true }));
  const startX = Math.round(450 - titleW / 2);
  const endX = startX + titleW + 4;
  const titlePath = fontBold.getPath(titleText, startX, 37, titleSize, { kerning: true }).toPathData(2);

  const degPath = fontBold.getPath('Integrated M.Sc. Artificial Intelligence & Machine Learning', 92, 108, 18.5, { kerning: true }).toPathData(2);
  const uniPath = fontBold.getPath('Coimbatore Institute of Technology (CIT) · Coimbatore, India', 92, 132, 13.5, { kerning: true }).toPathData(2);

  const gradCap = lucideGlyph('graduation-cap', 26, 39, 89, th.accent, `${id}-gc`);

  // Academic blueprint grid + fading matrix cells
  const gridLines = [];
  for (let gx = 24; gx < W; gx += 24) {
    gridLines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="${th.grid}" stroke-width="1"/>`);
  }
  for (let gy = 24; gy < H; gy += 24) {
    gridLines.push(`<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="${th.grid}" stroke-width="1"/>`);
  }
  const matrixCells = [];
  for (let col = 0; col < Math.floor(W / 24); col++) {
    for (let row = 0; row < Math.floor(H / 24); row++) {
      // Deterministic sparse matrix pattern (~32% of cells)
      if (((col * 7 + row * 13) % 11) < 4) {
        const mx = col * 24 + 6;
        const my = row * 24 + 6;
        const dur = (2.8 + ((col + row) % 5) * 0.65).toFixed(2);
        const begin = (((col * 0.23) + (row * 0.37)) % 4.0).toFixed(2);
        const maxOp = ((col + row) % 3 === 0) ? '0.20' : '0.12';
        matrixCells.push(
          `<rect x="${mx}" y="${my}" width="12" height="12" rx="2.5" fill="${th.accent}" opacity="0.03"><animate attributeName="opacity" values="0.02;${maxOp};0.02" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`
        );
      }
    }
  }

  // Right-side animated Neural / Academic Constellation graphic (x: 635..875, y: 74..206)
  const nodes = [
    { x: 660, y: 110, yr: '2022', active: true },
    { x: 705, y: 155, yr: '2023', active: true },
    { x: 750, y: 96, yr: '2024', active: true },
    { x: 795, y: 148, yr: '2025', active: true },
    { x: 838, y: 102, yr: '2026', active: true },
    { x: 866, y: 152, yr: '2027', active: false },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [0, 2], [2, 4], [1, 3], [3, 5],
  ];
  const edgePaths = edges
    .map(([a, b], i) => {
      const n1 = nodes[a];
      const n2 = nodes[b];
      const pid = `${id}-e${i}`;
      return `    <path id="${pid}" d="M${n1.x} ${n1.y} L${n2.x} ${n2.y}" fill="none" stroke="${th.accent}" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="4 3"/>
    <circle r="2.6" fill="${i % 2 === 0 ? th.accent : th.accent2}" opacity="0">
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.95;1" dur="${(2.6 + (i % 3) * 0.7).toFixed(1)}s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"/>
      <animateMotion dur="${(2.6 + (i % 3) * 0.7).toFixed(1)}s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite">
        <mpath href="#${pid}"/>
      </animateMotion>
    </circle>`;
    })
    .join('\n');

  const nodeCircles = nodes
    .map((n, i) => {
      const col = n.active ? (i === 4 ? th.emerald : th.accent) : th.muted;
      return `    <circle cx="${n.x}" cy="${n.y}" r="8" fill="${col}" fill-opacity="0.14" stroke="${col}" stroke-opacity="0.65" stroke-width="1.2">
      <animate attributeName="r" values="7;10;7" dur="3.4s" begin="${(i * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${n.x}" cy="${n.y}" r="3.2" fill="${col}"/>
    <text x="${n.x}" y="${n.y + 20}" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${th.muted}">${n.yr}</text>`;
    })
    .join('\n');

  // Coursework pills
  const courses = ['Deep Learning', 'Reinforcement Learning', 'NLP & LLMs', 'Computer Vision', 'Distributed Systems'];
  let cx = 28;
  const cy = 198;
  const coursePills = courses
    .map((c) => {
      const cw = Math.ceil(fontBold.getAdvanceWidth(c, 10.5, { kerning: true })) + 20;
      const px = cx;
      cx += cw + 8;
      return `    <rect x="${px}" y="${cy}" width="${cw}" height="24" rx="12" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
    <text x="${px + cw / 2}" y="${cy + 15.5}" text-anchor="middle" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.sub}">${c.replace(/&/g, '&amp;')}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>EDUCATION — Integrated M.Sc. AI &amp; ML, CIT Coimbatore</title>
  <desc>Integrated M.Sc. Artificial Intelligence &amp; Machine Learning at Coimbatore Institute of Technology (CIT), Coimbatore · Oct 2022 – Jun 2027</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${th.bgTop}"/>
      <stop offset="100%" stop-color="${th.bgBot}"/>
    </linearGradient>
    <linearGradient id="${id}-prog" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}"/>
      <stop offset="100%" stop-color="${th.emerald}"/>
    </linearGradient>
    <clipPath id="${id}-outer"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <clipPath id="${id}-clip"><rect x="${startX - 2}" y="10" width="${titleW + 6}" height="34">
      <animate attributeName="width" values="0;${titleW + 6};${titleW + 6};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
    </rect></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.title}"/>
      <stop offset="35%" stop-color="${th.title}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.title}"/>
      <stop offset="100%" stop-color="${th.title}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${startX - 220} 0;${endX + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="url(#${id}-bg)" stroke="${th.bdr}" stroke-width="1"/>
    <g clip-path="url(#${id}-outer)">
      ${gridLines.join('\n      ')}
      ${matrixCells.join('\n      ')}
    </g>
    <path d="M10 22V10H22 M878 10H890V22 M10 226V238H22 M878 238H890V226" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.7"/>
    <g clip-path="url(#${id}-clip)">
      <path d="${titlePath}" fill="url(#${id}-shim)"/>
    </g>
    <rect x="${endX}" y="17" width="2.2" height="22" rx="1" fill="${th.accent}">
      <animate attributeName="x" values="${startX};${endX};${endX};${startX}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <line x1="28" y1="54" x2="872" y2="54" stroke="${th.hairline}" stroke-width="1"/>
    <rect x="28" y="78" width="48" height="48" rx="12" fill="${th.accent}" fill-opacity="0.12" stroke="${th.accent}" stroke-opacity="0.5" stroke-width="1.2"/>
    ${gradCap}
    <rect x="92" y="68" width="218" height="20" rx="10" fill="${th.accent}" fill-opacity="0.12" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1"/>
    <text x="201" y="81.5" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${th.accent}">5-YEAR INTEGRATED POSTGRADUATE</text>
    <path d="${degPath}" fill="${th.title}"/>
    <path d="${uniPath}" fill="${th.sub}"/>
    <text x="92" y="157" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${th.emerald}">Oct 2022 – Jun 2027</text>
    <rect x="216" y="149" width="280" height="7" rx="3.5" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="0.8"/>
    <rect x="216" y="149" width="228" height="7" rx="3.5" fill="url(#${id}-prog)">
      <animate attributeName="width" values="190;235;190" dur="6s" repeatCount="indefinite"/>
    </rect>
    <text x="506" y="156.5" font-family="${SANS}" font-size="10.5" font-weight="700" fill="${th.muted}">Year 5 · Final Year</text>
    <line x1="28" y1="182" x2="600" y2="182" stroke="${th.hairline}" stroke-width="1"/>
${coursePills}
    <rect x="626" y="68" width="248" height="162" rx="12" fill="${th.pillBg}" stroke="${th.pillBdr}" stroke-width="1"/>
    <text x="750" y="84" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="700" fill="${th.accent}">ACADEMIC NEURAL PROGRESSION</text>
${edgePaths}
${nodeCircles}
  </g>
</svg>\n`;
}

for (const theme of ['dark', 'light']) {
  const p = path.join(OUT_DIR, `education-${theme}.svg`);
  fs.writeFileSync(p, buildEducation(theme), 'utf8');
  console.log(`education-${theme}.svg: ${fs.statSync(p).size} bytes`);
}
