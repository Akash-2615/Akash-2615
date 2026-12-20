/**
 * 13-topics.mjs — Top repository topics with spotlight tour (440 x 220).
 */

import { createTextRenderer, measureText } from '../text.mjs';
import { svgShell } from '../svg.mjs';

export function renderTopics(data, th, themeName) {
  const id = `t-tp-${themeName}`;
  const W = 440;
  const H = 220;
  const tr = createTextRenderer(`tp${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'DOMAIN MIX · TOP TOPICS', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const topics = (data.topics || []).slice(0, 12);
  if (topics.length < 3) {
    parts.push(`<rect x="22" y="56" width="${W - 44}" height="120" rx="12" fill="${th.wellBg}" stroke="${th.hairline}" stroke-width="1" stroke-dasharray="4 4"/>`);
    parts.push(tr.render('inter500', 'Add topics to your repositories to see your domain mix', W / 2, 120, 12, { anchor: 'middle', fill: th.textSecondary }));
  } else {
    let px = 22;
    let py = 52;
    const pillH = 28;
    const gapX = 8;
    const gapY = 10;
    const tourDur = 9;

    topics.forEach((tp, idx) => {
      const label = `${tp.name} · ${tp.count}`;
      const pw = Math.ceil(measureText('inter500', label, 11.5)) + 24;
      if (px + pw > W - 22 && px > 22) {
        px = 22;
        py += pillH + gapY;
      }
      if (py + pillH > H - 18) return;
      const t0 = ((idx % 6) / 6).toFixed(3);
      const t1 = Math.min(1, +t0 + 0.08).toFixed(3);
      const t2 = Math.min(1, +t0 + 0.22).toFixed(3);

      parts.push(`<rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="14" fill="${th.wellBg}" stroke="${th.pillBdr}" stroke-width="1"/>`);
      parts.push(
        `<rect x="${px}" y="${py}" width="${pw}" height="${pillH}" rx="14" fill="none" stroke="${th.accent}" stroke-width="1.2" opacity="0.15">` +
          `<animate attributeName="opacity" values="0.15;0.15;0.85;0.15;0.15" keyTimes="0;${t0};${t1};${t2};1" dur="${tourDur}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
      parts.push(tr.render('inter500', tp.name, px + 11, py + 18, 11.5, { fill: th.textPrimary }));
      parts.push(tr.render('mono500', String(tp.count), px + pw - 11, py + 18, 10, { anchor: 'end', fill: th.accent }));
      px += pw + gapX;
    });
  }

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: 'Domain Mix — Top Repository Topics',
    desc: topics.map((t) => `${t.name} (${t.count})`).join(', ') || 'No topics yet',
    body: parts.join(''),
    tr,
  });
}
