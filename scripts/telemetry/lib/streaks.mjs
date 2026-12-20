/**
 * streaks.mjs — Streak, active-day, and quartile level computations.
 */

export function computeStreaks(days, todayIST) {
  // days: sorted array of { date: 'YYYY-MM-DD', contributionCount: number }
  const map = new Map();
  for (const d of days) {
    map.set(d.date, (map.get(d.date) || 0) + (d.contributionCount || 0));
  }
  const sortedDates = [...map.keys()].sort();
  if (sortedDates.length === 0) {
    return {
      total: 0,
      activeDays: 0,
      firstContributionDate: null,
      currentStreak: { count: 0, start: null, end: null },
      longestStreak: { count: 0, start: null, end: null },
    };
  }

  let total = 0;
  let activeDays = 0;
  let firstContributionDate = null;

  let longest = { count: 0, start: null, end: null };
  let runCount = 0;
  let runStart = null;
  let prevDate = null;

  for (const date of sortedDates) {
    const count = map.get(date);
    total += count;
    if (count > 0) {
      activeDays++;
      if (!firstContributionDate) firstContributionDate = date;
      const isConsecutive = prevDate && isNextDay(prevDate, date);
      if (isConsecutive && runCount > 0) {
        runCount++;
      } else {
        runCount = 1;
        runStart = date;
      }
      if (runCount >= longest.count) {
        longest = { count: runCount, start: runStart, end: date };
      }
    } else {
      runCount = 0;
      runStart = null;
    }
    prevDate = date;
  }

  // Current streak: consecutive active days ending todayIST, or yesterday if todayIST is 0
  let current = { count: 0, start: null, end: null };
  let cursor = todayIST;
  if ((map.get(cursor) || 0) === 0) {
    const yesterday = prevDayStr(cursor);
    if ((map.get(yesterday) || 0) > 0) {
      cursor = yesterday;
    }
  }
  if ((map.get(cursor) || 0) > 0) {
    const end = cursor;
    let start = cursor;
    let count = 0;
    while ((map.get(cursor) || 0) > 0) {
      count++;
      start = cursor;
      cursor = prevDayStr(cursor);
    }
    current = { count, start, end };
  }

  return {
    total,
    activeDays,
    firstContributionDate,
    currentStreak: current,
    longestStreak: longest,
  };
}

function isNextDay(d1, d2) {
  const t1 = Date.parse(`${d1}T00:00:00Z`);
  const t2 = Date.parse(`${d2}T00:00:00Z`);
  return t2 - t1 === 86400000;
}

function prevDayStr(d) {
  const t = Date.parse(`${d}T00:00:00Z`) - 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

export function assignQuartileLevels(days) {
  const nonZero = days
    .map((d) => d.contributionCount || 0)
    .filter((c) => c > 0)
    .sort((a, b) => a - b);

  if (nonZero.length === 0) {
    return days.map((d) => ({ ...d, level: 0 }));
  }

  const q = (p) => nonZero[Math.min(nonZero.length - 1, Math.floor(p * (nonZero.length - 1)))];
  const q1 = q(0.25);
  const q2 = q(0.5);
  const q3 = q(0.75);

  return days.map((d) => {
    const c = d.contributionCount || 0;
    let level = 0;
    if (c > 0) {
      if (c <= q1) level = 1;
      else if (c <= q2) level = 2;
      else if (c <= q3) level = 3;
      else level = 4;
    }
    return { ...d, level };
  });
}
