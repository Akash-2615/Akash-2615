/**
 * snake-card.mjs — Inlines Platane/snk output inside the themed telemetry card chrome.
 *
 * Exports:
 *   inlineSnk(rawSvg, prefix)
 *   renderSnakeCard(rawSvg, data, th, themeName)
 *
 * CLI:
 *   node scripts/telemetry/render/snake-card.mjs \
 *     --stats=data/github-stats.json \
 *     --dark=dist/snake-dark.svg --light=dist/snake-light.svg \
 *     --prev=prev/assets/telemetry --out=assets/telemetry
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './tokens.mjs';
import { createTextRenderer } from './text.mjs';
import { svgShell, fmtNum, setPanelFrame } from './svg.mjs';

export function inlineSnk(rawSvg, prefix) {
  const openMatch = rawSvg.match(/<svg\b([^>]*)>/i);
  if (!openMatch) throw new Error('Invalid snake SVG: missing <svg> tag');
  const attrs = openMatch[1];

  let vb = [0, 0, 880, 192];
  const vbMatch = attrs.match(/viewBox=["']([^"']+)["']/i);
  if (vbMatch) {
    vb = vbMatch[1].trim().split(/[\s,]+/).map(Number);
  } else {
    const wM = attrs.match(/\bwidth=["']([\d.]+)/i);
    const hM = attrs.match(/\bheight=["']([\d.]+)/i);
    if (wM && hM) vb = [0, 0, Number(wM[1]), Number(hM[1])];
  }

  let inner = rawSvg
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');

  // Collect class names defined in <style> blocks
  const classNames = new Set();
  const keyframeNames = new Set();
  inner = inner.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_m, css) => {
    for (const cm of css.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
      classNames.add(cm[1]);
    }
    for (const km of css.matchAll(/@keyframes\s+([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
      keyframeNames.add(km[1]);
    }
    return _m;
  });

  // Collect id names
  const idNames = new Set();
  for (const im of inner.matchAll(/\bid=["']([^"']+)["']/g)) {
    idNames.add(im[1]);
  }

  // Prefix keyframes and :root inside <style>
  inner = inner.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_m, sa, css) => {
    let outCss = css.replace(/:root\b/g, `#${prefix}wrap`);
    for (const cls of classNames) {
      outCss = outCss.replace(new RegExp(`\\.${cls}\\b`, 'g'), `.${prefix}${cls}`);
    }
    for (const kf of keyframeNames) {
      outCss = outCss.replace(new RegExp(`\\b${kf}\\b`, 'g'), `${prefix}${kf}`);
    }
    return `<style${sa}>${outCss}</style>`;
  });

  // Prefix class="..." attributes
  if (classNames.size > 0) {
    inner = inner.replace(/\bclass=["']([^"']+)["']/g, (_m, val) => {
      const next = val
        .split(/\s+/)
        .map((c) => (classNames.has(c) ? `${prefix}${c}` : c))
        .join(' ');
      return `class="${next}"`;
    });
  }

  // Prefix ids and references
  for (const idName of idNames) {
    const escaped = idName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    inner = inner
      .replace(new RegExp(`\\bid=["']${escaped}["']`, 'g'), `id="${prefix}${idName}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${prefix}${idName})`)
      .replace(new RegExp(`href=["']#${escaped}["']`, 'g'), `href="#${prefix}${idName}"`);
  }

  return { viewBox: vb, inner };
}

export function renderSnakeCard(rawSvg, data, th, themeName) {
  const id = `t-snk-${themeName}`;
  const prefix = `snk${themeName[0]}_`;
  const W = 900;
  const H = 306;
  const tr = createTextRenderer(`sn${themeName[0]}`);
  const total12m = data.activity?.last12m?.total ?? 0;
  const activeDays = data.allTime?.activeDays ?? data.skyline?.activeDays ?? 0;
  const streak = data.allTime?.currentStreak?.days ?? 0;

  const { viewBox, inner } = inlineSnk(rawSvg, prefix);
  const [vx, vy, vw, vh] = viewBox;
  const padX = 32;
  const topY = 72;
  const availW = W - padX * 2;
  const availH = 186;
  const scale = Math.min(availW / Math.max(1, vw), availH / Math.max(1, vh));
  const scaledW = vw * scale;
  const scaledH = vh * scale;
  const tx = (W - scaledW) / 2 - vx * scale;
  const ty = topY + (availH - scaledH) / 2 - vy * scale;

  const arenaX = 20;
  const arenaY = 64;
  const arenaW = W - 40;
  const arenaH = 202;
  const brk = 10;

  const hm = th.hmLevels || ['#161b22', '#173854', '#1f5e8c', '#3589c9', '#58b6ff'];
  const swX0 = 782;
  const swatches = hm.map((c, i) =>
    `<rect x="${swX0 + i * 13}" y="279" width="9" height="9" rx="2" fill="${c}" stroke="${th.hairline}" stroke-width="0.6"/>`
  ).join('');

  const statBadge = streak > 0 ? `STREAK ${streak}D` : `${activeDays} ACTIVE D`;

  const extraDefs = `
  <clipPath id="${id}-aclip"><rect x="${arenaX}" y="${arenaY}" width="${arenaW}" height="${arenaH}" rx="12"/></clipPath>
  <linearGradient id="${id}-scan" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${th.accent}" stop-opacity="0"/>
    <stop offset="50%" stop-color="${th.accent}" stop-opacity="0.14"/>
    <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
  </linearGradient>`;

  const body = `
  ${tr.render('inter600', 'CONTRIBUTION SNAKE', 24, 28, 13, { letterSpacing: 0.08, fill: th.textPrimary })}
  ${tr.render('inter500', `Eating ${fmtNum(total12m)} contributions · last 12 months · restarts automatically`, 24, 46, 12, { fill: th.textSecondary })}
  <rect x="646" y="18" width="112" height="22" rx="11" fill="${th.accent}" fill-opacity="0.10" stroke="${th.accent}" stroke-opacity="0.35" stroke-width="1"/>
  ${tr.render('mono500', statBadge, 702, 32.5, 9.5, { anchor: 'middle', letterSpacing: 0.06, fill: th.accent })}
  <rect x="766" y="18" width="110" height="22" rx="11" fill="${th.green}" fill-opacity="0.10" stroke="${th.green}" stroke-opacity="0.35" stroke-width="1"/>
  <circle cx="780" cy="29" r="3.2" fill="${th.green}">
    <animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite"/>
  </circle>
  ${tr.render('mono500', 'AUTO LOOP', 827, 32.5, 9.5, { anchor: 'middle', letterSpacing: 0.06, fill: th.textPrimary })}
  <line x1="24" y1="55" x2="${W - 24}" y2="55" stroke="${th.hairline}" stroke-width="1"/>
  <circle cx="24" cy="55" r="1.8" fill="${th.accent}" opacity="0.85">
    <animate attributeName="cx" values="24;${W - 24}" dur="6s" repeatCount="indefinite"/>
  </circle>
  <rect x="${arenaX}" y="${arenaY}" width="${arenaW}" height="${arenaH}" rx="12" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>
  <g clip-path="url(#${id}-aclip)">
    <rect x="${arenaX}" y="${arenaY - 40}" width="${arenaW}" height="36" fill="url(#${id}-scan)">
      <animateTransform attributeName="transform" type="translate" values="0 0;0 ${arenaH + 44}" dur="7s" repeatCount="indefinite"/>
    </rect>
  </g>
  <path d="M${arenaX} ${arenaY + brk + 4}V${arenaY + 4}Q${arenaX} ${arenaY} ${arenaX + 4} ${arenaY}H${arenaX + brk + 4} M${arenaX + arenaW - brk - 4} ${arenaY}H${arenaX + arenaW - 4}Q${arenaX + arenaW} ${arenaY} ${arenaX + arenaW} ${arenaY + 4}V${arenaY + brk + 4} M${arenaX} ${arenaY + arenaH - brk - 4}V${arenaY + arenaH - 4}Q${arenaX} ${arenaY + arenaH} ${arenaX + 4} ${arenaY + arenaH}H${arenaX + brk + 4} M${arenaX + arenaW - brk - 4} ${arenaY + arenaH}H${arenaX + arenaW - 4}Q${arenaX + arenaW} ${arenaY + arenaH} ${arenaX + arenaW} ${arenaY + arenaH - 4}V${arenaY + arenaH - brk - 4}" fill="none" stroke="${th.accent}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
  <g id="${prefix}wrap" transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(5)})">
    ${inner}
  </g>
  ${tr.render('mono500', `53 × 7 CONTRIBUTION ARENA · ${fmtNum(total12m)} TOTAL`, 24, 287, 9.5, { letterSpacing: 0.06, fill: th.textTertiary })}
  ${tr.render('mono500', 'Less', 748, 287, 9.5, { fill: th.textTertiary })}
  ${swatches}
  ${tr.render('mono500', 'More', 852, 287, 9.5, { fill: th.textTertiary })}`;

  setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 14, padB: 14, edgeL: true, edgeR: true });
  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    extraDefs,
    title: `Contribution Snake — ${fmtNum(total12m)} contributions`,
    desc: `Snake animation eating the last 12 months of contributions (${fmtNum(total12m)} total).`,
    body,
    tr,
  });
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const arg = (k, def) => {
    const found = process.argv.find((a) => a.startsWith(`--${k}=`));
    return found ? found.slice(k.length + 3) : def;
  };
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
  const statsPath = path.resolve(ROOT, arg('stats', 'data/github-stats.json'));
  const prevDir = path.resolve(ROOT, arg('prev', 'prev/assets/telemetry'));
  const outDir = path.resolve(ROOT, arg('out', 'assets/telemetry'));
  fs.mkdirSync(outDir, { recursive: true });

  const data = JSON.parse(fs.readFileSync(statsPath, 'utf8'));
  const inputs = {
    dark: path.resolve(ROOT, arg('dark', 'dist/snake-dark.svg')),
    light: path.resolve(ROOT, arg('light', 'dist/snake-light.svg')),
  };

  for (const themeName of ['dark', 'light']) {
    const inFile = inputs[themeName];
    const outFile = path.join(outDir, `snake-${themeName}.svg`);
    const prevFile = path.join(prevDir, `snake-${themeName}.svg`);

    if (fs.existsSync(inFile) && fs.statSync(inFile).size > 100) {
      const raw = fs.readFileSync(inFile, 'utf8');
      const composed = renderSnakeCard(raw, data, THEMES[themeName], themeName);
      if (Buffer.byteLength(composed, 'utf8') > 153600) {
        throw new Error(`snake-${themeName}.svg exceeds 150 KB budget`);
      }
      fs.writeFileSync(outFile, composed, 'utf8');
      console.log(`[snake-card] Wrote ${path.relative(ROOT, outFile)} (${fs.statSync(outFile).size} bytes)`);
    } else if (fs.existsSync(prevFile)) {
      fs.copyFileSync(prevFile, outFile);
      console.warn(`[snake-card] WARN: ${inFile} missing; reused previous ${path.relative(ROOT, prevFile)}`);
    } else {
      console.warn(`[snake-card] WARN: ${inFile} missing and no previous snake-${themeName}.svg found; skipping.`);
    }
  }
}
