import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { THEMES } from './tokens.mjs';
import { createTextRenderer, measureText } from './text.mjs';
import { svgShell, setPanelFrame, escapeXml } from './svg.mjs';
import { CYCLE_CSS, matrixLayer } from '../../lib/matrix.mjs';
import { renderHero } from './widgets/01-hero.mjs';
import { renderKpis } from './widgets/02-kpi.mjs';
import { renderHeatmap } from './widgets/03-heatmap.mjs';
import { renderStreak } from './widgets/04-streak.mjs';
import { renderActivityMix } from './widgets/05-activity-mix.mjs';
import { renderSources } from './widgets/06-sources.mjs';
import { renderCodeChurn } from './widgets/07-code-churn.mjs';
import { renderWeekday } from './widgets/08-weekday.mjs';
import { renderHourly } from './widgets/09-hourly.mjs';
import { renderMonthly } from './widgets/10-monthly.mjs';
import { renderLanguages } from './widgets/11-languages.mjs';
import { renderLanguageYears } from './widgets/12-language-years.mjs';
import { renderTopics } from './widgets/13-topics.mjs';
import { renderPinned } from './widgets/14-pinned.mjs';
import { renderRepoPulse } from './widgets/15-repo-pulse.mjs';
import { renderProjectTimeline } from './widgets/16-project-timeline.mjs';
import { renderStars } from './widgets/17-stars.mjs';
import { renderCIStatus } from './widgets/18-ci-status.mjs';
import { renderCommitLog } from './widgets/19-commit-log.mjs';
import { renderCollaboration } from './widgets/20-collaboration.mjs';
import { renderSkyline3D } from './widgets/21-skyline-3d.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../..');

let TNR_FONT = null;
const tnrPath = [
  path.resolve(__dirname, '../../fonts/Times New Roman Bold.ttf'),
  '/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',
].find((p) => fs.existsSync(p));
if (tnrPath) {
  const buf = fs.readFileSync(tnrPath);
  TNR_FONT = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const DOT5X7 = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01110','10001','10000','10111','10001','10001','01110'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['01110','00100','00100','00100','00100','00100','01110'],
  J: ['00111','00010','00010','00010','10010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','11011','10001'],
  X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'],
  Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '&': ['01100','10010','10100','01000','10101','10010','01101'],
  ' ': ['000','000','000','000','000','000','000'],
};

function renderGroupLabel(slug, label, th, themeName) {
  const W = 900;
  const H = 56;
  const id = `grp-${slug}-${themeName}`;
  const isDark = themeName === 'dark';
  const step = 3.0;
  const dot = 2.2;
  const chars = label.toUpperCase().split('');
  const charGap = 1.5; // in grid cols
  let totalCols = 0;
  for (let i = 0; i < chars.length; i++) {
    const g = DOT5X7[chars[i]] || DOT5X7[' '];
    totalCols += g[0].length + (i < chars.length - 1 ? charGap : 0);
  }
  const tw = totalCols * step;
  const startX = W / 2 - tw / 2;
  const y0 = 16.5;

  // Build 5x7 dot-matrix path for the label
  const textPathParts = [];
  let curCol = 0;
  for (let i = 0; i < chars.length; i++) {
    const g = DOT5X7[chars[i]] || DOT5X7[' '];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < g[r].length; c++) {
        if (g[r][c] === '1') {
          const dx = (startX + (curCol + c) * step).toFixed(1);
          const dy = (y0 + r * step).toFixed(1);
          textPathParts.push(`M${dx} ${dy}h${dot}v${dot}h-${dot}z`);
        }
      }
    }
    curCol += g[0].length + charGap;
  }

  // Build dot-matrix noise band (grouped by opacity tier so it matches header-akash-v2.svg)
  const bandX0 = Math.max(48, Math.floor(startX - 96));
  const bandX1 = Math.min(W - 48, Math.ceil(startX + tw + 96));
  const noiseCols = Math.floor((bandX1 - bandX0) / step);
  const tierPaths = [[], [], []];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < noiseCols; c++) {
      const h = ((c * 37 + r * 73 + slug.charCodeAt(0) * 19 + c * r * 11) & 0xff);
      if (h % 5 !== 0) continue;
      const tier = h % 3;
      const nx = (bandX0 + c * step).toFixed(1);
      const ny = (y0 + r * step).toFixed(1);
      tierPaths[tier].push(`M${nx} ${ny}h${dot}v${dot}h-${dot}z`);
    }
  }
  const tierOps = isDark ? ['0.14', '0.24', '0.36'] : ['0.10', '0.18', '0.28'];
  const noiseMarkup = tierPaths.map((pts, i) =>
    `<path d="${pts.join('')}" fill="${th.accent}" opacity="${tierOps[i]}"/>`
  ).join('');

  const panelBg = isDark ? '#0a0e14' : '#f0f4f8';
  const panelBdr = isDark ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <desc>Subcategory background panel top for ${escapeXml(label)}</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 ${H} L 1 16 A 15 15 0 0 1 16 1 L ${W - 16} 1 A 15 15 0 0 1 ${W - 1} 16 L ${W - 1} ${H} Z"/></clipPath>
    <linearGradient id="${id}-ml2r" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000">
        <animate attributeName="offset" values="0;0;0;1;1" keyTimes="0;0.14;0.86;0.94;1" dur="9.5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#ffffff">
        <animate attributeName="offset" values="0;0;0;1;1" keyTimes="0;0.14;0.86;0.94;1" dur="9.5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#ffffff">
        <animate attributeName="offset" values="0;1;1;1;1" keyTimes="0;0.14;0.86;0.94;1" dur="9.5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="0" stop-color="#000000">
        <animate attributeName="offset" values="0;1;1;1;1" keyTimes="0;0.14;0.86;0.94;1" dur="9.5s" repeatCount="indefinite"/>
      </stop>
    </linearGradient>
    <mask id="${id}-tmask"><rect x="${(startX - 8).toFixed(1)}" y="12" width="${(tw + 16).toFixed(1)}" height="30" fill="url(#${id}-ml2r)"/></mask>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="240" y2="0">
      <stop offset="0%" stop-color="${th.accent}"/>
      <stop offset="38%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${isDark ? '#ffffff' : th.accent}"/>
      <stop offset="62%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.accent}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${(startX - 240).toFixed(1)} 0;${(startX + tw + 40).toFixed(1)} 0" dur="4.2s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-lclip"><rect x="120" y="44" width="660" height="3"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 ${H} L 0.5 16 A 15.5 15.5 0 0 1 16 0.5 L ${W - 16} 0.5 A 15.5 15.5 0 0 1 ${W - 0.5} 16 L ${W - 0.5} ${H} Z" fill="${panelBg}"/>
    <line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
    <g clip-path="url(#${id}-clip)">${noiseMarkup}</g>
    <path d="${textPathParts.join('')}" fill="url(#${id}-shim)" mask="url(#${id}-tmask)"/>
    <line x1="120" y1="45" x2="780" y2="45" stroke="${th.hairline}" stroke-width="0.8"/>
    <g clip-path="url(#${id}-lclip)">
      <rect x="-40" y="44.25" width="160" height="1.5" fill="url(#${id}-swp)">
        <animateTransform attributeName="transform" type="translate" values="0 0;860 0" dur="6s" repeatCount="indefinite"/>
      </rect>
    </g>
    <path d="M 0.5 ${H} L 0.5 16 A 15.5 15.5 0 0 1 16 0.5 L ${W - 16} 0.5 A 15.5 15.5 0 0 1 ${W - 0.5} 16 L ${W - 0.5} ${H}" fill="none" stroke="${panelBdr}" stroke-width="1"/>
  </g>
</svg>`;
}

function renderGroupBottom(slug, label, th, themeName) {
  const W = 900;
  const H = 28;
  const id = `grpb-${slug}-${themeName}`;
  const panelBg = themeName === 'dark' ? '#0a0e14' : '#f0f4f8';
  const panelBdr = themeName === 'dark' ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(label)} footer">
  <title>${escapeXml(label)} footer</title>
  <desc>Subcategory background panel bottom for ${escapeXml(label)}</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 0 L 1 12 A 15 15 0 0 0 16 ${H - 1} L ${W - 16} ${H - 1} A 15 15 0 0 0 ${W - 1} 12 L ${W - 1} 0 Z"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 0 L 0.5 12 A 15.5 15.5 0 0 0 16 ${H - 0.5} L ${W - 16} ${H - 0.5} A 15.5 15.5 0 0 0 ${W - 0.5} 12 L ${W - 0.5} 0 Z" fill="${panelBg}"/>
    ${matrixLayer(W, H, th.accent, { cols: 30, maxOpacity: themeName === 'dark' ? 0.38 : 0.22, clipId: `${id}-clip` })}
    <path d="M 0.5 0 L 0.5 12 A 15.5 15.5 0 0 0 16 ${H - 0.5} L ${W - 16} ${H - 0.5} A 15.5 15.5 0 0 0 ${W - 0.5} 12 L ${W - 0.5} 0" fill="none" stroke="${panelBdr}" stroke-width="1"/>
  </g>
</svg>`;
}

function buildAltTexts(data) {
  const login = data.profile?.login || 'Akash-2615';
  const a12 = data.activity?.last12m || {};
  const at = data.allTime || {};
  const langs = data.languages?.byBytes || [];
  const topLang = langs[0] ? `${langs[0].name} (${langs[0].pct}%)` : 'N/A';
  const collab = data.collaboration || {};
  const starsTotal = data.stars?.total || 0;

  return {
    hero: `GitHub telemetry for ${login}, synced ${data.meta?.syncedAtIST || 'recently'}`,
    'kpi-contributions': `12-month contributions: ${a12.total ?? 0}`,
    'kpi-commits': `12-month commits: ${a12.commits ?? 0}`,
    'kpi-prs': `12-month pull requests: ${a12.prs ?? 0}`,
    'kpi-repos': `Owned public non-fork repositories: ${data.profile?.publicRepos ?? 0}`,
    'kpi-stars': `Stars earned across owned public repositories: ${starsTotal}`,
    'kpi-followers': `GitHub followers: ${data.profile?.followers ?? 0}`,
    heatmap: `53-week contribution heatmap: ${a12.total ?? 0} contributions, current streak ${at.currentStreak?.count ?? 0} days, longest streak ${at.longestStreak?.count ?? 0} days`,
    streak: `Contribution streak: current ${at.currentStreak?.count ?? 0} days, longest ${at.longestStreak?.count ?? 0} days, all-time ${at.total ?? 0} contributions`,
    'activity-mix': `12-month activity mix: ${a12.commits ?? 0} commits, ${a12.prs ?? 0} PRs, ${a12.issues ?? 0} issues, ${a12.reviews ?? 0} reviews`,
    sources: `Top commit sources over 12 months across ${data.sources?.length ?? 0} repositories`,
    'code-churn': `90-day code churn: +${data.codeChurn?.additions ?? 0} additions, -${data.codeChurn?.deletions ?? 0} deletions`,
    weekday: `Average contributions by weekday; peak day ${data.weekday?.peak ?? 'N/A'}`,
    hourly: `Commit hour-of-day distribution in IST over last 90 days`,
    monthly: `12-month contribution trend; peak month ${data.monthly?.peakMonth ?? 'N/A'}`,
    languages: `Language breakdown excluding Jupyter Notebook; top language ${topLang}`,
    'language-years': `Repositories created per year by primary language`,
    topics: `Top repository topics across owned public repositories`,
    'repo-pulse': `90-day commit activity across pinned repositories`,
    'project-timeline': `Project lifespan timeline for recently pushed repositories`,
    stars: `Cumulative stars earned over time: ${starsTotal} total`,
    'ci-status': `Latest default-branch CI check states for pinned repositories`,
    'commit-log': `Latest public commits across repositories`,
    collaboration: `Pull requests, issues, and code reviews over 12 months (${collab.prsMerged ?? 0} PRs merged)`,
    'skyline-3d': `3D skyline of ${a12.total ?? 0} contributions over the last 12 months, peak ${data.skyline?.peakCount ?? 0} on ${data.skyline?.peakDay || 'N/A'}, current streak ${at.currentStreak?.count ?? 0} days`,
    snake: `Snake animation eating the last 12 months of contributions`,
  };
}

export async function renderAll({ inputPath, outDir } = {}) {
  const srcPath = inputPath
    ? path.resolve(ROOT, inputPath)
    : path.join(ROOT, 'data/github-stats.json');
  const destDir = outDir
    ? path.resolve(ROOT, outDir)
    : path.join(ROOT, 'assets/telemetry');

  if (!fs.existsSync(srcPath)) {
    throw new Error(`Input telemetry JSON not found: ${srcPath}`);
  }
  fs.mkdirSync(destDir, { recursive: true });

  const data = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  const groups = [
    ['live', 'ACTIVITY OVERVIEW'],
    ['visuals', 'CONTRIBUTION VISUALS'],
    ['rhythm', 'CODING CADENCE'],
    ['stack', 'LANGUAGES & DOMAINS'],
    ['projects', 'REPOSITORY INSIGHTS'],
    ['community', 'COMMITS & COLLABORATION'],
  ];

  const written = [];
  const writeSvg = (name, themeName, svg) => {
    const file = `${name}-${themeName}.svg`;
    fs.writeFileSync(path.join(destDir, file), svg, 'utf8');
    written.push(file);
  };

  for (const themeName of ['dark', 'light']) {
    const th = THEMES[themeName];

    for (const [slug, label] of groups) {
      writeSvg(`group-${slug}`, themeName, renderGroupLabel(slug, label, th, themeName));
      writeSvg(`group-${slug}-bot`, themeName, renderGroupBottom(slug, label, th, themeName));
    }

    setPanelFrame(null);
    writeSvg('hero', themeName, renderHero(data, th, themeName));

    const kpis = renderKpis(data, th, themeName);
    const kpiEntries = Object.entries(kpis);
    kpiEntries.forEach(([k, _], idx) => {
      setPanelFrame({
        outW: 150,
        padL: idx === 0 ? 14 : 6,
        padR: idx === kpiEntries.length - 1 ? 14 : 6,
        padT: 14,
        padB: 14,
        edgeL: idx === 0,
        edgeR: idx === kpiEntries.length - 1,
      });
      const single = renderKpis(data, th, themeName)[k];
      writeSvg(k, themeName, single);
    });

    setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, edgeL: true, edgeR: true });
    writeSvg('heatmap', themeName, renderHeatmap(data, th, themeName));

    setPanelFrame({ outW: 450, padL: 14, padR: 8, padT: 14, padB: 14, edgeL: true, edgeR: false });
    writeSvg('streak', themeName, renderStreak(data, th, themeName));
    setPanelFrame({ outW: 450, padL: 8, padR: 14, padT: 14, padB: 14, edgeL: false, edgeR: true });
    writeSvg('activity-mix', themeName, renderActivityMix(data, th, themeName));

    setPanelFrame({ outW: 450, padL: 14, padR: 8, padT: 14, padB: 14, edgeL: true, edgeR: false });
    writeSvg('sources', themeName, renderSources(data, th, themeName));
    setPanelFrame({ outW: 450, padL: 8, padR: 14, padT: 14, padB: 14, edgeL: false, edgeR: true });
    writeSvg('code-churn', themeName, renderCodeChurn(data, th, themeName));

    setPanelFrame({ outW: 450, padL: 14, padR: 8, padT: 14, padB: 14, edgeL: true, edgeR: false });
    writeSvg('weekday', themeName, renderWeekday(data, th, themeName));
    setPanelFrame({ outW: 450, padL: 8, padR: 14, padT: 14, padB: 14, edgeL: false, edgeR: true });
    writeSvg('hourly', themeName, renderHourly(data, th, themeName));

    setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, edgeL: true, edgeR: true });
    writeSvg('monthly', themeName, renderMonthly(data, th, themeName));
    writeSvg('languages', themeName, renderLanguages(data, th, themeName));

    setPanelFrame({ outW: 450, padL: 14, padR: 8, padT: 14, padB: 14, edgeL: true, edgeR: false });
    writeSvg('language-years', themeName, renderLanguageYears(data, th, themeName));
    setPanelFrame({ outW: 450, padL: 8, padR: 14, padT: 14, padB: 14, edgeL: false, edgeR: true });
    writeSvg('topics', themeName, renderTopics(data, th, themeName));

    const pinnedKeys = Object.keys(renderPinned(data, th, themeName));
    pinnedKeys.forEach((k, idx) => {
      const col = idx % 3;
      setPanelFrame({
        outW: 300,
        padL: col === 0 ? 14 : 8,
        padR: col === 2 ? 14 : 8,
        padT: 14,
        padB: 14,
        edgeL: col === 0,
        edgeR: col === 2,
      });
      writeSvg(k, themeName, renderPinned(data, th, themeName)[k]);
    });

    setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, edgeL: true, edgeR: true });
    writeSvg('repo-pulse', themeName, renderRepoPulse(data, th, themeName));
    writeSvg('project-timeline', themeName, renderProjectTimeline(data, th, themeName));

    setPanelFrame({ outW: 450, padL: 14, padR: 8, padT: 14, padB: 14, edgeL: true, edgeR: false });
    writeSvg('stars', themeName, renderStars(data, th, themeName));
    setPanelFrame({ outW: 450, padL: 8, padR: 14, padT: 14, padB: 14, edgeL: false, edgeR: true });
    writeSvg('ci-status', themeName, renderCIStatus(data, th, themeName));

    setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, edgeL: true, edgeR: true });
    writeSvg('commit-log', themeName, renderCommitLog(data, th, themeName));
    writeSvg('collaboration', themeName, renderCollaboration(data, th, themeName));
    writeSvg('skyline-3d', themeName, renderSkyline3D(data, th, themeName));
  }

  const alt = buildAltTexts(data);
  const pinnedList = data.pinned || [];
  for (let i = 0; i < 6; i++) {
    const r = pinnedList[i];
    alt[`pinned-${i + 1}`] = r
      ? `${r.name}: ${r.primaryLanguage?.name || 'Code'}, ${r.stars || 0} stars, ${r.forks || 0} forks`
      : `Pinned repository slot ${i + 1}`;
  }
  fs.writeFileSync(path.join(destDir, 'telemetry.alt.json'), JSON.stringify(alt, null, 2), 'utf8');

  return { count: written.length, destDir, files: written };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const inputArg = process.argv.find((a) => a.startsWith('--input='));
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const res = await renderAll({
    inputPath: inputArg ? inputArg.slice('--input='.length) : undefined,
    outDir: outArg ? outArg.slice('--out='.length) : undefined,
  });
  console.log(`[render] Generated ${res.count} SVGs in ${path.relative(ROOT, res.destDir)}`);
}
