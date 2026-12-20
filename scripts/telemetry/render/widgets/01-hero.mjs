/**
 * 01-hero.mjs — Hero telemetry header (900 x 96) with live IST sync pill.
 */

import { createTextRenderer, measureText } from '../text.mjs';
import { svgShell } from '../svg.mjs';

export function renderHero(data, th, themeName) {
  const id = `t-hero-${themeName}`;
  const W = 900;
  const H = 96;
  const tr = createTextRenderer(`h${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'LIVE TELEMETRY', 24, 30, 10.5, { letterSpacing: 0.16, fill: th.accent }));
  parts.push(tr.render('inter600', 'GitHub telemetry', 24, 58, 22, { fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'Refreshes every 30 minutes · public GitHub data', 24, 78, 12, { fill: th.textSecondary }));

  const pillText = data.meta.sample ? `${data.meta.syncedAtIST} (sample)` : data.meta.syncedAtIST;
  const pw = Math.ceil(measureText('mono500', pillText, 11)) + 34;
  const px = W - 24 - pw;
  const py = 26;

  parts.push(`<rect x="${px}" y="${py}" width="${pw}" height="28" rx="14" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1"/>`);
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
    title: `GitHub Telemetry — ${data.profile.login}`,
    desc: `${data.meta.syncedAtIST}. Refreshes every 30 minutes from public GitHub data.`,
    body: parts.join(''),
    tr,
  });
}
