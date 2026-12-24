/**
 * 01-hero.mjs — Hero telemetry header (900 x 96) with live IST sync pill.
 */

import { createTextRenderer, measureText } from '../text.mjs';
import { svgShell } from '../svg.mjs';
import { glowFilterDef, breathingGlowBorder } from '../../../lib/matrix.mjs';

export function renderHero(data, th, themeName) {
  const id = `t-hero-${themeName}`;
  const W = 900;
  const H = 96;
  const tr = createTextRenderer(`h${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('inter600', 'LIVE TELEMETRY', 24, 28, 12.5, { letterSpacing: 0.08, fill: th.accent }));

  const heroTitle = 'GITHUB TELEMETRY';
  const titleSize = 24;
  const titleW = Math.ceil(measureText('timesBold', heroTitle, titleSize, { letterSpacing: 0.02 }));
  const clipX = 18;
  const cursorStart = 24;
  const cursorEnd = 24 + titleW + 4;

  const extraDefs = `
    <clipPath id="${id}-tclip">
      <rect x="${clipX}" y="34" width="${titleW + 14}" height="32">
        <animate attributeName="width" values="0;${titleW + 14};${titleW + 14};0" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
    <linearGradient id="${id}-shim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
      <stop offset="0%" stop-color="${th.textPrimary}"/>
      <stop offset="35%" stop-color="${th.textPrimary}"/>
      <stop offset="50%" stop-color="${th.accent}"/>
      <stop offset="65%" stop-color="${th.textPrimary}"/>
      <stop offset="100%" stop-color="${th.textPrimary}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-200 0;${cursorEnd + 40} 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
    ${glowFilterDef(`${id}-pglow`)}`;

  parts.push(`<g clip-path="url(#${id}-tclip)">${tr.render('timesBold', heroTitle, 24, 59, titleSize, { letterSpacing: 0.02, fill: `url(#${id}-shim)` })}</g>`);
  parts.push(`<rect x="${cursorStart}" y="39" width="2.2" height="21" rx="1" fill="${th.accent}">` +
    `<animate attributeName="x" values="${cursorStart};${cursorEnd};${cursorEnd};${cursorStart}" keyTimes="0;0.10;0.96;1" dur="10s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="1;0;1;0;1;0;1;0;1;0;1;0;1;0;1;0;1" dur="10s" repeatCount="indefinite"/>` +
    `</rect>`);
  parts.push(tr.render('inter500', 'Refreshes every 30 minutes · public GitHub data', 24, 80, 12, { fill: th.textSecondary }));

  const pillText = data.meta.sample ? `${data.meta.syncedAtIST} (sample)` : data.meta.syncedAtIST;
  const pw = Math.ceil(measureText('mono500', pillText, 11)) + 34;
  const px = W - 24 - pw;
  const py = 26;

  parts.push(`<rect x="${px}" y="${py}" width="${pw}" height="28" rx="14" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>`);
  parts.push(breathingGlowBorder(px, py, pw, 28, 14, th.accent, `${id}-pglow`, 0));
  parts.push(
    `<circle cx="${px + 14}" cy="${py + 14}" r="3.5" fill="${th.green}">` +
      `<animate attributeName="opacity" values="0.45;1;0.45" dur="3s" repeatCount="indefinite"/>` +
    `</circle>`
  );
  parts.push(tr.render('mono500', pillText, px + 24, py + 17.5, 11, { fill: th.textPrimary }));
  parts.push(tr.render('mono500', `UTC+05:30 · ${data.profile.login}`, W - 24, 76, 10.5, { anchor: 'end', fill: th.textTertiary }));

  // Signature motion: sync line sweep every 8s along top edge
  parts.push(
    `<line x1="16" y1="1.5" x2="${W - 16}" y2="1.5" stroke="${th.accent}" stroke-width="1.5" stroke-dasharray="72 1000" opacity="0.75">` +
      `<animate attributeName="stroke-dashoffset" values="72;-868" dur="8s" repeatCount="indefinite"/>` +
    `</line>`
  );

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    extraDefs,
    title: `GitHub Telemetry — ${data.profile.login}`,
    desc: `${data.meta.syncedAtIST}. Refreshes every 30 minutes from public GitHub data.`,
    body: parts.join(''),
    tr,
  });
}
