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

function renderGroupLabel(slug, label, th, themeName) {
  const W = 900;
  const H = 56;
  const id = `grp-${slug}-${themeName}`;
  const fontSize = 20;
  const letterSpacingPx = 2.6;
  const cx = W / 2;
  let tw = 0;
  let titleMarkup = '';

  if (TNR_FONT) {
    const glyphs = TNR_FONT.stringToGlyphs(label);
    const scale = fontSize / TNR_FONT.unitsPerEm;
    for (let i = 0; i < glyphs.length; i++) {
      tw += glyphs[i].advanceWidth * scale;
      if (i < glyphs.length - 1) {
        tw += TNR_FONT.getKerningValue(glyphs[i], glyphs[i + 1]) * scale + letterSpacingPx;
      }
    }
    let curX = cx - tw / 2;
    const dParts = [];
    for (let i = 0; i < glyphs.length; i++) {
      dParts.push(glyphs[i].getPath(curX, 36, fontSize).toPathData(2));
      curX += glyphs[i].advanceWidth * scale;
      if (i < glyphs.length - 1) {
        curX += TNR_FONT.getKerningValue(glyphs[i], glyphs[i + 1]) * scale + letterSpacingPx;
      }
    }
    titleMarkup = `<path d="${dParts.join(' ')}" fill="url(#${id}-shim)"/>`;
  } else {
    tw = measureText('inter600', label, fontSize, { letterSpacing: 0.14 });
    titleMarkup = `<text x="${cx}" y="34" text-anchor="middle" font-family="'Times New Roman', Times, Georgia, serif" font-weight="700" font-size="${fontSize}" letter-spacing="2.6" fill="url(#${id}-shim)">${escapeXml(label)}</text>`;
  }

  const gap = 22;
  const x1L = 24;
  const x2L = Math.max(x1L + 20, cx - tw / 2 - gap);
  const x1R = Math.min(W - 24 - 20, cx + tw / 2 + gap);
  const x2R = W - 24;
  const txStart = cx - tw / 2 - 8;
  const curStart = cx - tw / 2 - 2;
  const curEnd = cx + tw / 2 + 4;
  const panelBg = themeName === 'dark' ? '#0a0e14' : '#f0f4f8';
  const panelBdr = themeName === 'dark' ? 'rgba(88,182,255,0.22)' : 'rgba(9,105,218,0.22)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <desc>Subcategory background panel top for ${escapeXml(label)}</desc>
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="${id}-clip"><path d="M 1 ${H} L 1 16 A 15 15 0 0 1 16 1 L ${W - 16} 1 A 15 15 0 0 1 ${W - 1} 16 L ${W - 1} ${H} Z"/></clipPath>
    <clipPath id="${id}-tclip">
      <rect x="${txStart.toFixed(1)}" y="10" width="${(tw + 16).toFixed(1)}" height="32">
        <animate attributeName="width" values="0;${(tw + 16).toFixed(1)};${(tw + 16).toFixed(1)};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="${(txStart - 220).toFixed(1)} 0;${(txStart + tw + 40).toFixed(1)} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-swp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-lclip"><rect x="120" y="42" width="660" height="3"/></clipPath>
  </defs>
  <g class="accent-cycle">
    <path d="M 0.5 ${H} L 0.5 16 A 15.5 15.5 0 0 1 16 0.5 L ${W - 16} 0.5 A 15.5 15.5 0 0 1 ${W - 0.5} 16 L ${W - 0.5} ${H} Z" fill="${panelBg}"/>
    ${matrixLayer(W, H, th.accent, { cols: 30, maxOpacity: themeName === 'dark' ? 0.38 : 0.22, clipId: `${id}-clip` })}
    <line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.topHi}" stroke-width="1"/>
    <line x1="${x1L}" y1="27" x2="${x2L.toFixed(1)}" y2="27" stroke="${th.hairline}" stroke-width="1"/>
    <g clip-path="url(#${id}-tclip)">${titleMarkup}</g>
    <rect x="${curStart.toFixed(1)}" y="17" width="2" height="18" fill="${th.accent}">
      <animate attributeName="x" values="${curStart.toFixed(1)};${curEnd.toFixed(1)};${curEnd.toFixed(1)};${curStart.toFixed(1)}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>
    </rect>
    <line x1="${x1R.toFixed(1)}" y1="27" x2="${x2R}" y2="27" stroke="${th.hairline}" stroke-width="1"/>
    <line x1="120" y1="43" x2="780" y2="43" stroke="${th.hairline}" stroke-width="0.8"/>
    <g clip-path="url(#${id}-lclip)">
      <rect x="-40" y="42.25" width="160" height="1.5" fill="url(#${id}-swp)">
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
