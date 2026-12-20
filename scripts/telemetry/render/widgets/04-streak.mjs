/**
 * 04-streak.mjs — All-time & streak ring (440 x 210).
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

export function renderStreak(data, th, themeName) {
  const id = `t-st-${themeName}`;
  const W = 440;
  const H = 210;
  const tr = createTextRenderer(`st${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'STREAK & ALL-TIME', 22, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const cur = data.allTime.currentStreak.count;
  const longest = Math.max(1, data.allTime.longestStreak.count);
  const ratio = Math.min(1, cur / longest);

  const cx = 86;
  const cy = 104;
  const r = 46;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const dash = +(circ * ratio).toFixed(2);

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.trackBg}" stroke-width="8"/>`);
  if (dash > 0) {
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 ${cx} ${cy})"/>`);
    // Signature motion: ring glint
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round" stroke-dasharray="16 ${circ}" transform="rotate(-90 ${cx} ${cy})">` +
        `<animate attributeName="stroke-dashoffset" values="0;-${dash}" dur="6s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.1;0.8;1" dur="6s" repeatCount="indefinite"/>` +
      `</circle>`
    );
  }
  parts.push(tr.render('inter600', String(cur), cx, cy + 7, 26, { anchor: 'middle', fill: th.textPrimary }));
  parts.push(tr.render('inter500', cur === 1 ? 'day streak' : 'days streak', cx, cy + 23, 10.5, { anchor: 'middle', fill: th.textSecondary }));

  // Right details
  const rx = 160;
  parts.push(tr.render('inter600', `${cur} / ${data.allTime.longestStreak.count} days`, rx, 76, 18, { fill: th.textPrimary }));
  parts.push(tr.render('inter500', 'Current vs longest streak', rx, 95, 12, { fill: th.textSecondary }));
  parts.push(`<line x1="${rx}" y1="112" x2="${W - 22}" y2="112" stroke="${th.hairline}" stroke-width="1"/>`);
  parts.push(tr.render('inter600', `${fmtNum(data.allTime.total)} all-time contributions`, rx, 134, 13.5, { fill: th.textPrimary }));
  const since = data.allTime.firstContributionDate || 'account creation';
  parts.push(tr.render('inter500', `${fmtNum(data.allTime.activeDays)} active days since ${since}`, rx, 154, 11.5, { fill: th.textSecondary }));

  const footer = `12-month active rate: ${data.allTime.activeDays12mPct}%`;
  parts.push(tr.render('mono500', footer, 22, H - 18, 10, { fill: th.textTertiary }));

  return svgShell({
    id,
    W,
    H,
    radius: 14,
    th,
    title: `Streak & All-Time — ${cur} day current streak, ${fmtNum(data.allTime.total)} total`,
    desc: `${fmtNum(data.allTime.activeDays)} active days since ${since}`,
    body: parts.join(''),
    tr,
  });
}
