/**
 * 03-heatmap.mjs — 53x7 contribution heatmap (900 x 240) with IST summary.
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function renderHeatmap(data, th, themeName) {
  const id = `t-hm-${themeName}`;
  const W = 900;
  const H = 240;
  const tr = createTextRenderer(`hm${themeName[0]}`);
  const parts = [];

  parts.push(tr.render('mono500', 'CONTRIBUTION CALENDAR · 12 MONTHS', 24, 28, 10.5, { letterSpacing: 0.14, fill: th.textTertiary }));

  const weeks = data.activity.calendar.weeks || [];
  const startX = 48;
  const startY = 54;
  const cell = 9.5;
  const gap = 2.5;
  const step = cell + gap;

  // Weekday labels (Mon, Wed, Fri)
  const wdLabels = [{ r: 1, t: 'Mon' }, { r: 3, t: 'Wed' }, { r: 5, t: 'Fri' }];
  for (const w of wdLabels) {
    parts.push(tr.render('mono500', w.t, 24, startY + w.r * step + 8, 9.5, { fill: th.textTertiary }));
  }

  // Month labels
  let lastMonth = '';
  weeks.forEach((w, cIdx) => {
    const first = w.contributionDays?.[0];
    if (first) {
      const m = first.date.slice(0, 7);
      if (m !== lastMonth) {
        lastMonth = m;
        const mName = MONTHS[Number(m.slice(5, 7)) - 1];
        if (cIdx < weeks.length - 1) {
          parts.push(tr.render('mono500', mName, startX + cIdx * step, startY - 8, 9.5, { fill: th.textTertiary }));
        }
      }
    }
  });

  const cs = data.allTime.currentStreak;
  const isStreakDay = (ds) => cs.count > 0 && cs.start && cs.end && ds >= cs.start && ds <= cs.end;
  const todayStr = data.meta.syncedAt.slice(0, 10);

  let lastDate = '';
  weeks.forEach((w) => {
    for (const d of w.contributionDays || []) {
      if (d.date > lastDate) lastDate = d.date;
    }
  });

  const byLevel = [[], [], [], [], []];
  weeks.forEach((w, cIdx) => {
    for (const d of w.contributionDays || []) {
      const cx = (startX + cIdx * step).toFixed(1);
      const cy = (startY + d.weekday * step).toFixed(1);
      const lvl = d.level ?? 0;
      const fill = th.accentSteps[lvl] || th.accentSteps[0];
      const inStreak = isStreakDay(d.date);
      const isToday = d.date === lastDate || d.date === todayStr;

      if (isToday) {
        parts.push(
          `<use href="#c" x="${cx}" y="${cy}" fill="${fill}" stroke="${th.textPrimary}" stroke-width="1.2">` +
            `<animate attributeName="opacity" values="0.65;1;0.65" dur="3s" repeatCount="indefinite"/>` +
          `</use>`
        );
      } else if (inStreak) {
        parts.push(`<use href="#c" x="${cx}" y="${cy}" fill="${fill}" stroke="${th.accent}" stroke-width="1"/>`);
      } else {
        byLevel[lvl].push(`<use href="#c" x="${cx}" y="${cy}"/>`);
      }
    }
  });
  byLevel.forEach((items, lvl) => {
    if (items.length) parts.push(`<g fill="${th.accentSteps[lvl]}">${items.join('')}</g>`);
  });

  // Signature motion: one vertical highlight band crossing the grid every 8s
  const gridW = weeks.length * step;
  const gridH = 7 * step;
  parts.push(
    `<rect x="${startX}" y="${startY}" width="18" height="${gridH}" rx="3" fill="${th.accent}" opacity="0.16">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${gridW.toFixed(0)} 0" dur="8s" repeatCount="indefinite"/>` +
    `</rect>`
  );

  // Legend bottom-left
  const legY = 178;
  parts.push(tr.render('mono500', 'Less', startX, legY + 8, 9.5, { fill: th.textTertiary }));
  th.accentSteps.forEach((col, i) => {
    parts.push(`<rect x="${startX + 30 + i * 13}" y="${legY}" width="9.5" height="9.5" rx="2" fill="${col}"/>`);
  });
  parts.push(tr.render('mono500', 'More', startX + 30 + 5 * 13 + 4, legY + 8, 9.5, { fill: th.textTertiary }));

  // Right summary column
  const rx = 716;
  parts.push(`<line x1="696" y1="24" x2="696" y2="${H - 24}" stroke="${th.hairline}" stroke-width="1"/>`);

  const stats = [
    { lbl: '12-MONTH TOTAL', val: fmtNum(data.activity.last12m.total), sub: `${data.allTime.activeDays12mPct}% active days` },
    { lbl: 'CURRENT STREAK', val: `${cs.count} day${cs.count === 1 ? '' : 's'}`, sub: cs.start ? `${cs.start} – ${cs.end}` : 'No active streak' },
    { lbl: 'LONGEST STREAK', val: `${data.allTime.longestStreak.count} days`, sub: data.allTime.longestStreak.start ? `${data.allTime.longestStreak.start} – ${data.allTime.longestStreak.end}` : '—' },
  ];
  stats.forEach((st, idx) => {
    const sy = 44 + idx * 62;
    parts.push(tr.render('mono500', st.lbl, rx, sy, 9.5, { letterSpacing: 0.08, fill: th.textTertiary }));
    parts.push(tr.render('inter600', st.val, rx, sy + 23, 20, { fill: th.textPrimary }));
    parts.push(tr.render('mono500', st.sub, rx, sy + 38, 9.5, { fill: th.textSecondary }));
  });

  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: `Contribution Calendar — ${fmtNum(data.activity.last12m.total)} contributions in 12 months`,
    desc: `Current streak ${cs.count} days, longest streak ${data.allTime.longestStreak.count} days.`,
    defsExtra: `<rect id="c" width="${cell}" height="${cell}" rx="2"/>`,
    body: parts.join(''),
    tr,
  });
}
