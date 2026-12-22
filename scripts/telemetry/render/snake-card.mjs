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
  const H = 284;
  const tr = createTextRenderer(`sn${themeName[0]}`);
  const total12m = data.activity?.last12m?.total ?? 0;

  const { viewBox, inner } = inlineSnk(rawSvg, prefix);
  const [vx, vy, vw, vh] = viewBox;
  const padX = 24;
  const topY = 66;
  const availW = W - padX * 2;
  const availH = H - topY - 22;
  const scale = Math.min(availW / Math.max(1, vw), availH / Math.max(1, vh));
  const scaledW = vw * scale;
  const scaledH = vh * scale;
  const tx = (W - scaledW) / 2 - vx * scale;
  const ty = topY + (availH - scaledH) / 2 - vy * scale;

  const body = `
  ${tr.render('inter600', 'CONTRIBUTION SNAKE', 24, 28, 13, { letterSpacing: 0.08, fill: th.textPrimary })}
  ${tr.render('inter500', `Eating ${fmtNum(total12m)} contributions · last 12 months · restarts automatically`, 24, 46, 12, { fill: th.textSecondary })}
  <g id="${prefix}wrap" transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(5)})">
    ${inner}
  </g>`;

  setPanelFrame({ outW: 900, padL: 14, padR: 14, padT: 10, padB: 10, edgeL: true, edgeR: true });
  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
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
