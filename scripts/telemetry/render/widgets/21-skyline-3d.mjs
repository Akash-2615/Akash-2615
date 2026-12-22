/**
 * 21-skyline-3d.mjs — 3D Isometric Contributions Skyline (900 x 380).
 * Pure SVG dimetric projection from data/github-stats.json, using global tokens only.
 */

import { createTextRenderer } from '../text.mjs';
import { svgShell, fmtNum } from '../svg.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function darkenHex(hex, amount) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const dr = Math.max(0, Math.round(r * (1 - amount)));
  const dg = Math.max(0, Math.round(g * (1 - amount)));
  const db = Math.max(0, Math.round(b * (1 - amount)));
  return `#${[dr, dg, db].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function sortSkylineCells(cells) {
  return [...cells].sort((a, b) => (a.col + a.row) - (b.col + b.row) || a.col - b.col);
}

export function computePillarHeight(count, cfg = { hMin: 6, k: 13.5, hMax: 78 }) {
  if (!count || count <= 0) return 0;
  return Math.min(cfg.hMax, +(cfg.hMin + cfg.k * Math.sqrt(count)).toFixed(1));
}

export function renderSkyline3D(data, th, themeName, { year = null } = {}) {
  const id = `t-sky-${year || '12m'}-${themeName}`;
  const W = 900;
  const H = 380;
  const tr = createTextRenderer(`sk${year || 'm'}${themeName[0]}`);
  const parts = [];

  const yrObj = year && data.skyline?.byYear?.[year] ? data.skyline.byYear[year] : null;
  const allWeeks = yrObj ? (yrObj.weeks || []) : (data.activity?.calendar?.weeks || []);
  const cfg = data.skyline?.heightMapping || { hMin: 6, k: 13.5, hMax: 78 };

  // Projection config: dimetric yScale = 0.38 (between 0.35 and 0.5), fits full 53 weeks in 900x380
  let useWeeks = allWeeks;
  let windowLabel = yrObj ? `Year ${year} · ${fmtNum(yrObj.total)} contributions` : 'last 12 months';
  const stepX = 10.2;
  const stepY = 3.88; // 0.38 * stepX

  // Auto-fallback to last 26 weeks only if grid cannot fit inside 900x380 with 16px padding
  const spanW = (useWeeks.length + 7) * stepX;
  const spanH = (useWeeks.length + 7) * stepY + cfg.hMax;
  if (useWeeks.length > 54 || spanW > W - 32 || spanH > H - 48) {
    useWeeks = allWeeks.slice(-26);
    windowLabel = yrObj ? `Year ${year} (last 26 weeks)` : 'last 26 weeks';
  }

  const numW = Math.max(1, useWeeks.length);
  const cs = data.allTime?.currentStreak || { count: 0, start: null, end: null };
  const activeDays = yrObj ? (yrObj.activeDays ?? 0) : (data.skyline?.activeDays ?? 0);
  const avg = Number(yrObj ? (yrObj.avgPerActiveDay ?? 0) : (data.skyline?.avgPerActiveDay ?? 0)).toFixed(2);

  parts.push(tr.render('inter600', 'CONTRIBUTIONS SKYLINE', 24, 28, 13, { letterSpacing: 0.08, fill: th.textPrimary }));
  parts.push(
    tr.render(
      'inter500',
      yrObj
        ? `Total: ${fmtNum(yrObj.total)} · ${activeDays} active days · avg ${avg} per active day · ${year}`
        : `Current streak: ${cs.count} day${cs.count === 1 ? '' : 's'} · avg ${avg} per active day · ${windowLabel}`,
      24,
      46,
      12,
      { fill: th.textSecondary }
    )
  );

  // Year filter pills (top-right)
  const years = Object.keys(data.skyline?.byYear || {}).sort().reverse();
  if (years.length > 0) {
    const filterKeys = ['12M', ...years];
    let px = W - 24;
    for (let i = filterKeys.length - 1; i >= 0; i--) {
      const lbl = filterKeys[i];
      const active = (lbl === '12M' && !year) || lbl === String(year);
      const pw = lbl === '12M' ? 40 : 46;
      px -= pw;
      const fill = active ? th.accentSteps[1] : th.surfBot;
      const stroke = active ? th.accent : th.hairline;
      const textFill = active ? th.textPrimary : th.textTertiary;
      parts.push(`<rect x="${px}" y="18" width="${pw}" height="22" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`);
      parts.push(tr.render('mono500', lbl, px + pw / 2, 32.5, 10, { anchor: 'middle', fill: textFill }));
      px -= 6;
    }
  }

  // Center the dimetric grid cleanly inside (16..W-16, 78..H-24)
  const gridLeftX = 7 * stepX;
  const totalGridW = (numW + 7) * stepX;
  const originX = (W - totalGridW) / 2 + gridLeftX;
  const originY = 92;

  const iso = (col, row, z = 0) => [
    +(originX + (col - row) * stepX).toFixed(1),
    +(originY + (col + row) * stepY - z).toFixed(1),
  ];

  // Collect all cells
  const cells = [];
  let lastDate = '';
  useWeeks.forEach((w, cIdx) => {
    for (const d of w.contributionDays || []) {
      if (d.date > lastDate) lastDate = d.date;
      cells.push({
        col: cIdx,
        row: d.weekday,
        date: d.date,
        count: d.contributionCount || 0,
        level: d.level ?? 0,
      });
    }
  });

  const sorted = sortSkylineCells(cells);
  const isStreakDay = (ds) => cs.count > 0 && cs.start && cs.end && ds >= cs.start && ds <= cs.end;
  const streakDates = sorted.filter((c) => isStreakDay(c.date) && c.count > 0).slice(-7).map((c) => c.date);

  // Base flat tiles merged into a single <path>
  const tilePaths = [];
  for (const c of sorted) {
    const [x0, y0] = iso(c.col, c.row);
    const [x1, y1] = iso(c.col + 0.84, c.row);
    const [x2, y2] = iso(c.col + 0.84, c.row + 0.84);
    const [x3, y3] = iso(c.col, c.row + 0.84);
    tilePaths.push(`M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z`);
  }
  parts.push(`<path d="${tilePaths.join('')}" fill="${th.accentSteps[0]}" stroke="${th.hairline}" stroke-width="0.6"/>`);

  // Month labels along the front-left edge (row = 7.45, unobstructed by pillars)
  let lastMonth = '';
  useWeeks.forEach((w, cIdx) => {
    const first = w.contributionDays?.[0];
    if (first) {
      const m = first.date.slice(0, 7);
      if (m !== lastMonth) {
        lastMonth = m;
        const mName = MONTHS[Number(m.slice(5, 7)) - 1];
        if (cIdx < useWeeks.length - 1) {
          const [mx, my] = iso(cIdx, 7.65);
          parts.push(tr.render('mono500', mName, mx, my, 9, { anchor: 'end', fill: th.textTertiary }));
        }
      }
    }
  });

  // Render pillars back-to-front (only count > 0)
  let peakCell = null;
  const totalCount = cells.reduce((s, c) => s + c.count, 0);

  if (totalCount === 0) {
    parts.push(tr.render('inter500', year ? `No contributions in ${year}` : 'No contributions in the last 12 months', W / 2, H / 2 + 24, 14, { anchor: 'middle', fill: th.textSecondary }));
  } else {
    for (const c of sorted) {
      if (c.count <= 0) continue;
      const h = computePillarHeight(c.count, cfg);
      const inStreak = isStreakDay(c.date);
      const isToday = c.date === lastDate;
      const baseHex = inStreak ? th.accent : (th.accentSteps[c.level] || th.accentSteps[1]);
      const leftHex = darkenHex(baseHex, 0.18);
      const rightHex = darkenHex(baseHex, 0.34);

      const [t0x, t0y] = iso(c.col, c.row, h);
      const [t1x, t1y] = iso(c.col + 0.84, c.row, h);
      const [t2x, t2y] = iso(c.col + 0.84, c.row + 0.84, h);
      const [t3x, t3y] = iso(c.col, c.row + 0.84, h);

      const [, b1y] = iso(c.col + 0.84, c.row, 0);
      const [b2x, b2y] = iso(c.col + 0.84, c.row + 0.84, 0);
      const [b3x, b3y] = iso(c.col, c.row + 0.84, 0);

      // Left-front face (t3 -> t2 -> b2 -> b3)
      parts.push(`<polygon points="${t3x},${t3y} ${t2x},${t2y} ${b2x},${b2y} ${b3x},${b3y}" fill="${leftHex}"/>`);
      // Right-front face (t2 -> t1 -> b1 -> b2)
      parts.push(`<polygon points="${t2x},${t2y} ${t1x},${t1y} ${t1x},${b1y} ${b2x},${b2y}" fill="${rightHex}"/>`);

      // Top face
      const streakIdx = streakDates.indexOf(c.date);
      const strokeAttr = inStreak ? ` stroke="${th.textPrimary}" stroke-width="0.9"` : '';
      if (streakIdx >= 0) {
        const begin = (streakIdx * 0.45).toFixed(2);
        parts.push(
          `<polygon points="${t0x},${t0y} ${t1x},${t1y} ${t2x},${t2y} ${t3x},${t3y}" fill="${baseHex}"${strokeAttr}>` +
            `<animate attributeName="opacity" values="0.72;1;0.72" dur="4s" begin="${begin}s" repeatCount="indefinite"/>` +
          `</polygon>`
        );
      } else {
        parts.push(`<polygon points="${t0x},${t0y} ${t1x},${t1y} ${t2x},${t2y} ${t3x},${t3y}" fill="${baseHex}"${strokeAttr}/>`);
      }

      if (isToday) {
        parts.push(
          `<polygon points="${t0x},${t0y} ${t1x},${t1y} ${t2x},${t2y} ${t3x},${t3y}" fill="none" stroke="${th.textPrimary}" stroke-width="1.3">` +
            `<animate attributeName="opacity" values="0.35;1;0.35" dur="3s" repeatCount="indefinite"/>` +
          `</polygon>`
        );
      }

      if (!peakCell || c.count > peakCell.count) {
        peakCell = { ...c, h, tx: t0x, ty: t0y };
      }
    }

    // Peak annotation leader line
    if (peakCell) {
      const dObj = new Date(`${peakCell.date}T00:00:00Z`);
      const dLbl = `${dObj.getUTCDate()} ${MONTHS[dObj.getUTCMonth()]}`;
      const peakStr = `Peak: ${peakCell.count} on ${dLbl}`;
      const lx = Math.min(W - 150, Math.max(90, peakCell.tx + 12));
      const ly = Math.max(62, peakCell.ty - 28);
      parts.push(`<polyline points="${peakCell.tx},${peakCell.ty - 2} ${lx},${ly + 4}" fill="none" stroke="${th.accent}" stroke-width="1"/>`);
      parts.push(tr.render('mono500', peakStr, lx + 4, ly + 2, 9.5, { fill: th.accent }));
    }
  }

  const defsExtra = `
    <clipPath id="${id}-clip"><rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="16"/></clipPath>`;

  // Mini legend bottom right
  const legX = W - 154;
  const legY = H - 24;
  parts.push(tr.render('mono500', 'Less', legX, legY + 7, 9, { fill: th.textTertiary }));
  th.accentSteps.forEach((col, i) => {
    parts.push(`<rect x="${legX + 28 + i * 12}" y="${legY - 1}" width="9" height="9" rx="2" fill="${col}"/>`);
  });
  parts.push(tr.render('mono500', 'More', legX + 28 + 5 * 12 + 4, legY + 7, 9, { fill: th.textTertiary }));

  // Formula footnote bottom left
  parts.push(tr.render('mono500', 'Height: hMin + k * sqrt(count) (capped)', 24, H - 17, 9, { fill: th.textTertiary }));

  const peakDesc = peakCell ? `peak ${peakCell.count} on ${peakCell.date}` : 'no contributions';
  return svgShell({
    id,
    W,
    H,
    radius: 16,
    th,
    title: `3D Contributions Skyline — ${fmtNum(totalCount)} contributions`,
    desc: `3D skyline of ${totalCount} contributions (${windowLabel}), ${peakDesc}, current streak ${cs.count} days.`,
    defsExtra,
    body: parts.join(''),
    tr,
  });
}
