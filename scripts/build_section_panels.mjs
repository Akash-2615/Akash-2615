/**
 * build_section_panels.mjs — Generates overall background panel top/bottom frame SVGs
 * (dark & light themes, 24s synchronized color-cycling) for:
 *   research, achievements, education, telemetry, philosophy, contact
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'panels');
fs.mkdirSync(OUT_DIR, { recursive: true });

const THEMES = {
  dark: {
    panelBg: '#0a0e14',
    panelBdr: 'rgba(88,182,255,0.22)',
    topHi: 'rgba(255,255,255,0.08)',
    accent: '#58b6ff',
  },
  light: {
    panelBg: '#f0f4f8',
    panelBdr: 'rgba(9,105,218,0.22)',
    topHi: 'rgba(255,255,255,0.9)',
    accent: '#0969da',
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

const SECTIONS = [
  { slug: 'overview', label: 'Overview' },
  { slug: 'research', label: 'Research & Publications' },
  { slug: 'achievements', label: 'Achievements & Recognition' },
  { slug: 'education', label: 'Education' },
  { slug: 'telemetry', label: 'GitHub Telemetry' },
  { slug: 'philosophy', label: 'Philosophy' },
  { slug: 'contact', label: 'Connect & Contact' },
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildTopPanel(slug, label, themeName) {
  const th = THEMES[themeName];
  const id = `pt-${slug}-${themeName}`;
  const W = 900;
  const H = 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(label)} Panel Top</title>
  <desc>Overall background panel top frame for ${esc(label)}</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 ${H} L 1 18 A 17 17 0 0 1 18 1 L ${W - 18} 1 A 17 17 0 0 1 ${W - 1} 18 L ${W - 1} ${H} Z"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H} Z" fill="${th.panelBg}"/>
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 14 Q 120 2 360 14 T 840 14 T 1320 14" fill="none" stroke="${th.accent}" stroke-width="1.2" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="12s" repeatCount="indefinite"/>
      </path>
    </g>
    <line x1="18" y1="1.5" x2="${W - 18}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
    <path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H}" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildBotPanel(slug, label, themeName) {
  const th = THEMES[themeName];
  const id = `pb-${slug}-${themeName}`;
  const W = 900;
  const H = 36;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(label)} Panel Footer</title>
  <desc>Overall background panel bottom frame for ${esc(label)}</desc>
  <style>
${CYCLE_CSS}
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 0 L 1 18 A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} 18 L ${W - 1} 0 Z"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 0 L 0.5 18 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 18 L ${W - 0.5} 0 Z" fill="${th.panelBg}"/>
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 18 Q 120 2 360 18 T 840 18 T 1320 18" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 24 Q 140 10 400 24 T 920 24 T 1440 24" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.10">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>
    <path d="M 0.5 0 L 0.5 18 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 18 L ${W - 0.5} 0" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

let count = 0;
for (const sec of SECTIONS) {
  for (const theme of ['dark', 'light']) {
    fs.writeFileSync(path.join(OUT_DIR, `${sec.slug}-top-${theme}.svg`), buildTopPanel(sec.slug, sec.label, theme), 'utf8');
    fs.writeFileSync(path.join(OUT_DIR, `${sec.slug}-bot-${theme}.svg`), buildBotPanel(sec.slug, sec.label, theme), 'utf8');
    count += 2;
  }
}
console.log(`Generated ${count} panel SVGs in assets/panels/`);
