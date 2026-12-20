/**
 * tokens.mjs — Design system tokens for dark and light themes.
 */

export const THEMES = {
  dark: {
    pageBg: '#0d1117',
    surfTop: '#131a24',
    surfBot: '#0e131b',
    wellBg: '#192230',
    bdrTop: 'rgba(255,255,255,0.14)',
    bdrBot: 'rgba(255,255,255,0.04)',
    topHi: 'rgba(255,255,255,0.07)',
    pillBdr: 'rgba(255,255,255,0.14)',
    hairline: 'rgba(255,255,255,0.10)',
    trackBg: 'rgba(255,255,255,0.07)',
    textPrimary: '#e6edf3',
    textSecondary: '#9aa4b2',
    textTertiary: '#6b7685',
    accent: '#58b6ff',
    accentSoft: 'rgba(88,182,255,0.14)',
    accentSteps: ['#192230', '#163b5c', '#1f5e94', '#3388d1', '#58b6ff'],
    green: '#3fb950',
    greenSoft: 'rgba(63,185,80,0.14)',
    amber: '#d4a72c',
    amberSoft: 'rgba(212,167,44,0.14)',
    red: '#f85149',
    redSoft: 'rgba(248,81,73,0.14)',
  },
  light: {
    pageBg: '#ffffff',
    surfTop: '#ffffff',
    surfBot: '#f6f8fa',
    wellBg: '#eef2f6',
    bdrTop: 'rgba(31,35,40,0.14)',
    bdrBot: 'rgba(31,35,40,0.05)',
    topHi: 'rgba(255,255,255,0.90)',
    pillBdr: 'rgba(31,35,40,0.14)',
    hairline: 'rgba(31,35,40,0.10)',
    trackBg: 'rgba(31,35,40,0.08)',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textTertiary: '#818b98',
    accent: '#0969da',
    accentSoft: 'rgba(9,105,218,0.10)',
    accentSteps: ['#eef2f6', '#b6d8fb', '#79b8ff', '#218bff', '#0969da'],
    green: '#1a7f37',
    greenSoft: 'rgba(26,127,55,0.12)',
    amber: '#b08800',
    amberSoft: 'rgba(176,136,0,0.12)',
    red: '#cf222e',
    redSoft: 'rgba(207,34,46,0.12)',
  },
};

export function muteHexColor(hex, factor = 0.75) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return '#58b6ff';
  const full = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  const avg = (r + g + b) / 3;
  const mix = (c) => Math.round(avg + (c - avg) * factor);
  return `#${[mix(r), mix(g), mix(b)].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}
