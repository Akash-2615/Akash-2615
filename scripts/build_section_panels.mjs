/**
 * build_section_panels.mjs — Generates overall background panel top/bottom frame SVGs
 * with Matrix fade animation + 24s synchronized color-cycling (dark & light themes).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { CYCLE_CSS, matrixLayer } from './lib/matrix.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'panels');
fs.mkdirSync(OUT_DIR, { recursive: true });

const THEMES = {
  dark: {
    panelBg: '#0a0e14',
    panelBdr: 'rgba(88,182,255,0.24)',
    topHi: 'rgba(255,255,255,0.08)',
    accent: '#58b6ff',
  },
  light: {
    panelBg: '#f0f4f8',
    panelBdr: 'rgba(9,105,218,0.24)',
    topHi: 'rgba(255,255,255,0.9)',
    accent: '#0969da',
  },
};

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
  const isContact = slug === 'contact';
  const th = isContact
    ? (themeName === 'dark'
        ? { panelBg: '#0d110c', panelBdr: 'rgba(163,190,103,0.24)', topHi: 'rgba(255,255,255,0.07)', accent: '#a3be67' }
        : { panelBg: '#f6f8f2', panelBdr: 'rgba(85,107,47,0.24)', topHi: 'rgba(255,255,255,0.9)', accent: '#556b2f' })
    : THEMES[themeName];
  const id = `pt-${slug}-${themeName}`;
  const W = 900;
  const H = isContact ? 18 : 34;
  const bgEffects = isContact
    ? `${matrixLayer(W, H, th.accent, { cols: 28, maxOpacity: themeName === 'dark' ? 0.24 : 0.16, clipId: `${id}-clip` })}`
    : `${matrixLayer(W, H, th.accent, { cols: 28, maxOpacity: themeName === 'dark' ? 0.24 : 0.16, clipId: `${id}-clip` })}
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 18 Q 120 4 360 18 T 840 18 T 1320 18" fill="none" stroke="${th.accent}" stroke-width="1.2" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="12s" repeatCount="indefinite"/>
      </path>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(label)} Panel Top</title>
  <desc>Overall background panel top frame for ${esc(label)}</desc>
  <style>
${isContact ? '' : CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 ${H} L 1 18 A 17 17 0 0 1 18 1 L ${W - 18} 1 A 17 17 0 0 1 ${W - 1} 18 L ${W - 1} ${H} Z"/></clipPath>
  </defs>
  <g${isContact ? '' : ' class="accent-cycle"'}>
    <path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H} Z" fill="${th.panelBg}"/>
    ${bgEffects}
    <line x1="18" y1="1.5" x2="${W - 18}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
    <path d="M 0.5 ${H} L 0.5 18 A 17.5 17.5 0 0 1 18 0.5 L ${W - 18} 0.5 A 17.5 17.5 0 0 1 ${W - 0.5} 18 L ${W - 0.5} ${H}" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildBotPanel(slug, label, themeName) {
  const isContact = slug === 'contact';
  const th = isContact
    ? (themeName === 'dark'
        ? { panelBg: '#0d110c', panelBdr: 'rgba(163,190,103,0.24)', topHi: 'rgba(255,255,255,0.07)', accent: '#a3be67' }
        : { panelBg: '#f6f8f2', panelBdr: 'rgba(85,107,47,0.24)', topHi: 'rgba(255,255,255,0.9)', accent: '#556b2f' })
    : THEMES[themeName];
  const id = `pb-${slug}-${themeName}`;
  const W = 900;
  const H = isContact ? 18 : 38;
  const bgEffects = isContact
    ? `${matrixLayer(W, H, th.accent, { cols: 28, maxOpacity: themeName === 'dark' ? 0.24 : 0.16, clipId: `${id}-clip` })}`
    : `${matrixLayer(W, H, th.accent, { cols: 28, maxOpacity: themeName === 'dark' ? 0.24 : 0.16, clipId: `${id}-clip` })}
    <g clip-path="url(#${id}-clip)">
      <path d="M-120 18 Q 120 2 360 18 T 840 18 T 1320 18" fill="none" stroke="${th.accent}" stroke-width="1.5" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
      <path d="M-120 24 Q 140 10 400 24 T 920 24 T 1440 24" fill="none" stroke="${th.accent}" stroke-width="1" stroke-opacity="0.10">
        <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="14s" repeatCount="indefinite"/>
      </path>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(label)} Panel Footer</title>
  <desc>Overall background panel bottom frame for ${esc(label)}</desc>
  <style>
${isContact ? '' : CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 0 L 1 20 A 17 17 0 0 0 18 ${H - 1} L ${W - 18} ${H - 1} A 17 17 0 0 0 ${W - 1} 20 L ${W - 1} 0 Z"/></clipPath>
  </defs>
  <g${isContact ? '' : ' class="accent-cycle"'}>
    <path d="M 0.5 0 L 0.5 20 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 20 L ${W - 0.5} 0 Z" fill="${th.panelBg}"/>
    ${bgEffects}
    <path d="M 0.5 0 L 0.5 20 A 17.5 17.5 0 0 0 18 ${H - 0.5} L ${W - 18} ${H - 0.5} A 17.5 17.5 0 0 0 ${W - 0.5} 20 L ${W - 0.5} 0" fill="none" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildViewsWing(side, themeName) {
  const th = THEMES[themeName];
  const isLeft = side === 'left';
  const id = `ovw-${side}-${themeName}`;
  const W = 369;
  const H = 29;
  const lineX1 = isLeft ? 24 : 56;
  const lineX2 = isLeft ? 313 : 345;
  const dotX = isLeft ? 355 : 14;
  const brkX = isLeft ? 364 : 5;
  const brkDir = isLeft ? -6 : 6;
  const pulseFrom = isLeft ? 24 : 56;
  const pulseTo = isLeft ? 313 : 345;
  const borderX = isLeft ? 0.5 : W - 0.5;

  // 5-bar staggered equalizer next to the badge dock
  const eqBaseX = isLeft ? 320 : 25;
  const eqBars = [0, 1, 2, 3, 4].map((i) => {
    const bx = eqBaseX + i * 5;
    const minH = 4;
    const maxH = 14 - Math.abs(2 - i) * 2;
    const dur = (1.6 + i * 0.25).toFixed(2);
    const beg = (i * 0.18).toFixed(2);
    const yMid = 14.5;
    return `<rect x="${bx}" y="${(yMid - minH / 2).toFixed(1)}" width="2.2" height="${minH}" rx="1.1" fill="${th.accent}" opacity="0.75">
      <animate attributeName="height" values="${minH};${maxH};${minH}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
      <animate attributeName="y" values="${(yMid - minH / 2).toFixed(1)};${(yMid - maxH / 2).toFixed(1)};${(yMid - minH / 2).toFixed(1)}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
    </rect>`;
  }).join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Overview Profile Views ${esc(side)} frame</title>
  <desc>Animated ${esc(side)} instrument dock flanking the live Profile Views counter inside Overview</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="${isLeft ? '0.06' : '0.55'}"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="${isLeft ? '0.55' : '0.06'}"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${th.panelBg}"/>
    ${matrixLayer(W, H, th.accent, { cols: 12, maxOpacity: themeName === 'dark' ? 0.24 : 0.16 })}
    <line x1="${lineX1}" y1="14.5" x2="${lineX2}" y2="14.5" stroke="url(#${id}-grad)" stroke-width="1"/>
    <line x1="${lineX1}" y1="14.5" x2="${lineX2}" y2="14.5" stroke="${th.accent}" stroke-width="1.2" stroke-dasharray="10 14" stroke-opacity="0.45">
      <animate attributeName="stroke-dashoffset" values="${isLeft ? '0;-48' : '0;48'}" dur="3.2s" repeatCount="indefinite"/>
    </line>
    <circle cx="${pulseFrom}" cy="14.5" r="2" fill="${th.accent}" opacity="0.9">
      <animate attributeName="cx" values="${pulseFrom};${pulseTo}" dur="2.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;0" dur="2.8s" repeatCount="indefinite"/>
    </circle>
    ${eqBars}
    <circle cx="${dotX}" cy="14.5" r="2.5" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0.6">
      <animate attributeName="r" values="2.5;9" dur="2.4s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.75;0" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${dotX}" cy="14.5" r="2.4" fill="${th.accent}" opacity="0.85">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <path d="M ${brkX + brkDir} 3.5 H ${brkX} V 25.5 H ${brkX + brkDir}" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="${borderX}" y1="0" x2="${borderX}" y2="${H}" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

function buildViewsBadge(themeName, count = '603') {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `ovb-${themeName}`;
  const W = 162;
  const H = 29;
  const pillBg = isDark ? '#0f1722' : '#ffffff';
  const textCol = isDark ? '#e6edf3' : '#1f2328';
  const divCol = isDark ? 'rgba(88,182,255,0.28)' : 'rgba(9,105,218,0.28)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Profile Views: ${esc(count)}</title>
  <desc>Live animated Profile Views badge synchronized with Overview</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><rect x="4" y="2.5" width="154" height="24" rx="7"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="110" y2="0">
      <stop offset="0%" stop-color="${textCol}"/>
      <stop offset="35%" stop-color="${textCol}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${textCol}"/>
      <stop offset="100%" stop-color="${textCol}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-110 0;180 0" dur="3.8s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${th.panelBg}"/>
    ${matrixLayer(W, H, th.accent, { cols: 6, maxOpacity: isDark ? 0.22 : 0.14 })}
    <rect x="4" y="2.5" width="154" height="24" rx="7" fill="${pillBg}" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1">
      <animate attributeName="stroke-opacity" values="0.32;0.78;0.32" dur="3.2s" repeatCount="indefinite"/>
    </rect>
    <g clip-path="url(#${id}-clip)">
      <rect x="-56" y="2.5" width="56" height="24" fill="url(#${id}-swp)">
        <animateTransform attributeName="transform" type="translate" values="0 0;220 0" dur="3.8s" repeatCount="indefinite"/>
      </rect>
    </g>
    <circle cx="15" cy="14.5" r="2.2" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0.6">
      <animate attributeName="r" values="2.2;6.8" dur="2.2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.8;0" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="15" cy="14.5" r="2.1" fill="${th.accent}">
      <animate attributeName="opacity" values="0.45;1;0.45" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <text x="64" y="18" text-anchor="middle" font-family="'Times New Roman',Times,Georgia,serif" font-size="9.5" font-weight="700" letter-spacing="0.7" fill="url(#${id}-shim)">PROFILE VIEWS</text>
    <line x1="112" y1="6.5" x2="112" y2="22.5" stroke="${divCol}" stroke-width="1"/>
    <text x="134" y="18.3" text-anchor="middle" font-family="'JetBrains Mono','SFMono-Regular',Consolas,monospace" font-size="11.5" font-weight="700" fill="${th.accent}">${esc(count)}<animate attributeName="opacity" values="0.78;1;0.78" dur="2.6s" repeatCount="indefinite"/></text>
  </g>
</svg>\n`;
}

function buildViewsRow(themeName, count = '603') {
  const th = THEMES[themeName];
  const isDark = themeName === 'dark';
  const id = `ovr-${themeName}`;
  const W = 900;
  const H = 34;
  const pillW = 164;
  const pillH = 24;
  const pillX = (W - pillW) / 2; // 368
  const pillY = (H - pillH) / 2; // 5
  const cy = H / 2; // 17
  const pillBg = isDark ? '#0f1722' : '#ffffff';
  const textCol = isDark ? '#e6edf3' : '#1f2328';
  const divCol = isDark ? 'rgba(88,182,255,0.28)' : 'rgba(9,105,218,0.28)';

  const eqHeights = [5, 10, 7, 12, 6];
  const buildWing = (isLeft) => {
    const lx1 = isLeft ? 24 : W - 24;
    const lx2 = isLeft ? pillX - 38 : pillX + pillW + 38;
    const dotX = isLeft ? pillX - 18 : pillX + pillW + 18;
    const brkX = isLeft ? pillX - 9 : pillX + pillW + 9;
    const brkDir = isLeft ? -6 : 6;
    const eqStart = isLeft ? pillX - 58 : pillX + pillW + 32;
    const eqBars = eqHeights.map((bh, i) => {
      const bx = eqStart + i * 5.5;
      const dur = (1.1 + (i % 3) * 0.35).toFixed(2);
      const beg = (i * 0.18).toFixed(2);
      const minH = Math.max(3, Math.round(bh * 0.35));
      const maxH = bh + 2;
      return `<rect x="${bx}" y="${(cy - bh / 2).toFixed(1)}" width="2.4" height="${bh}" rx="1.2" fill="${th.accent}" opacity="0.65">` +
        `<animate attributeName="height" values="${minH};${maxH};${minH}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` +
        `<animate attributeName="y" values="${(cy - minH / 2).toFixed(1)};${(cy - maxH / 2).toFixed(1)};${(cy - minH / 2).toFixed(1)}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` +
        `</rect>`;
    }).join('');

    return `
    <line x1="${lx1}" y1="${cy}" x2="${lx2}" y2="${cy}" stroke="url(#${id}-${isLeft ? 'gL' : 'gR'})" stroke-width="1"/>
    <line x1="${lx1}" y1="${cy}" x2="${lx2}" y2="${cy}" stroke="${th.accent}" stroke-width="1.2" stroke-dasharray="10 14" stroke-opacity="0.45">
      <animate attributeName="stroke-dashoffset" values="${isLeft ? '0;-48' : '0;48'}" dur="3.2s" repeatCount="indefinite"/>
    </line>
    <circle cx="${lx1}" cy="${cy}" r="2" fill="${th.accent}" opacity="0.9">
      <animate attributeName="cx" values="${lx1};${lx2}" dur="2.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;0" dur="2.8s" repeatCount="indefinite"/>
    </circle>
    ${eqBars}
    <circle cx="${dotX}" cy="${cy}" r="2.5" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0.6">
      <animate attributeName="r" values="2.5;9" dur="2.4s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.75;0" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${dotX}" cy="${cy}" r="2.3" fill="${th.accent}" opacity="0.85">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <path d="M ${brkX + brkDir} ${pillY + 1} H ${brkX} V ${pillY + pillH - 1} H ${brkX + brkDir}" fill="none" stroke="${th.accent}" stroke-opacity="0.65" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>Profile Views: ${esc(count)}</title>
  <desc>Full-width Overview Profile Views instrument bar with synchronized color cycling and live animation</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${id}-gL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0.55"/>
    </linearGradient>
    <linearGradient id="${id}-gR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0.06"/>
    </linearGradient>
    <clipPath id="${id}-pclip"><rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="7"/></clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="0">
      <stop offset="0%" stop-color="${textCol}"/>
      <stop offset="35%" stop-color="${textCol}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${textCol}"/>
      <stop offset="100%" stop-color="${textCol}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${pillX - 110} 0;${pillX + pillW + 20} 0" dur="3.8s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="accent-cycle">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${th.panelBg}"/>
    ${matrixLayer(W, H, th.accent, { cols: 30, maxOpacity: isDark ? 0.22 : 0.14 })}
    ${buildWing(true)}
    ${buildWing(false)}
    <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="7" fill="${pillBg}" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1">
      <animate attributeName="stroke-opacity" values="0.32;0.78;0.32" dur="3.2s" repeatCount="indefinite"/>
    </rect>
    <g clip-path="url(#${id}-pclip)">
      <rect x="${pillX - 56}" y="${pillY}" width="56" height="${pillH}" fill="url(#${id}-swp)">
        <animateTransform attributeName="transform" type="translate" values="0 0;${pillW + 64} 0" dur="3.8s" repeatCount="indefinite"/>
      </rect>
    </g>
    <circle cx="${pillX + 12}" cy="${cy}" r="2.2" fill="none" stroke="${th.accent}" stroke-width="1" opacity="0.6">
      <animate attributeName="r" values="2.2;6.8" dur="2.2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.8;0" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${pillX + 12}" cy="${cy}" r="2.1" fill="${th.accent}">
      <animate attributeName="opacity" values="0.45;1;0.45" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <text x="${pillX + 64}" y="${cy + 3.5}" text-anchor="middle" font-family="'Times New Roman',Times,Georgia,serif" font-size="9.5" font-weight="700" letter-spacing="0.7" fill="url(#${id}-shim)">PROFILE VIEWS</text>
    <line x1="${pillX + 114}" y1="${pillY + 4}" x2="${pillX + 114}" y2="${pillY + pillH - 4}" stroke="${divCol}" stroke-width="1"/>
    <text x="${pillX + 138}" y="${cy + 3.8}" text-anchor="middle" font-family="'JetBrains Mono','SFMono-Regular',Consolas,monospace" font-size="11.5" font-weight="700" fill="${th.accent}">${esc(count)}<animate attributeName="opacity" values="0.78;1;0.78" dur="2.6s" repeatCount="indefinite"/></text>
    <line x1="0.5" y1="0" x2="0.5" y2="${H}" stroke="${th.panelBdr}" stroke-width="1"/>
    <line x1="${W - 0.5}" y1="0" x2="${W - 0.5}" y2="${H}" stroke="${th.panelBdr}" stroke-width="1"/>
  </g>
</svg>\n`;
}

let viewCount = process.argv.find((a) => a.startsWith('--views='))?.split('=')[1] || '612';
if (process.argv.includes('--fetch-views')) {
  try {
    const svg = execSync('curl -fsSL --max-time 8 "https://komarev.com/ghpvc/?username=Akash-2615&style=flat"', { encoding: 'utf8' });
    const matches = [...svg.matchAll(/>(\d[\d,]*)</g)].map((m) => m[1]);
    if (matches.length > 0) viewCount = matches[matches.length - 1];
  } catch (err) {
    console.warn('[panels] Could not fetch komarev views, using fallback:', viewCount);
  }
}
const telemetryOut = process.argv.find((a) => a.startsWith('--telemetry-out='))?.split('=')[1] || null;

let count = 0;
for (const sec of SECTIONS) {
  for (const theme of ['dark', 'light']) {
    fs.writeFileSync(path.join(OUT_DIR, `${sec.slug}-top-${theme}.svg`), buildTopPanel(sec.slug, sec.label, theme), 'utf8');
    fs.writeFileSync(path.join(OUT_DIR, `${sec.slug}-bot-${theme}.svg`), buildBotPanel(sec.slug, sec.label, theme), 'utf8');
    count += 2;
  }
}
for (const side of ['left', 'right']) {
  for (const theme of ['dark', 'light']) {
    fs.writeFileSync(path.join(OUT_DIR, `overview-views-${side}-${theme}.svg`), buildViewsWing(side, theme), 'utf8');
    count += 1;
  }
}
for (const theme of ['dark', 'light']) {
  const badgeSvg = buildViewsBadge(theme, viewCount);
  const rowSvg = buildViewsRow(theme, viewCount);
  fs.writeFileSync(path.join(OUT_DIR, `overview-views-badge-${theme}.svg`), badgeSvg, 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, `overview-views-row-${theme}.svg`), rowSvg, 'utf8');
  if (telemetryOut) {
    const tDir = path.resolve(ROOT, telemetryOut);
    fs.mkdirSync(tDir, { recursive: true });
    fs.writeFileSync(path.join(tDir, `overview-views-row-${theme}.svg`), rowSvg, 'utf8');
  }
  count += 2;
}
console.log(`Generated ${count} matrix panel SVGs in assets/panels/ (views=${viewCount})`);
