/**
 * stats.mjs — Pure aggregation functions for GitHub telemetry metrics.
 */

import { toISTDateStr, toISTHour, addDaysDateStr } from './time.mjs';

export const EXCLUDE_LANGUAGES = ['Jupyter Notebook'];

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeWeekdayStats(days) {
  const sums = Array(7).fill(0);
  const counts = Array(7).fill(0);
  for (const d of days) {
    const wd = d.weekday ?? new Date(`${d.date}T00:00:00Z`).getUTCDay();
    sums[wd] += d.contributionCount || 0;
    counts[wd] += 1;
  }
  const result = sums.map((total, wd) => ({
    weekday: wd,
    name: WEEKDAY_NAMES[wd],
    short: WEEKDAY_SHORT[wd],
    total,
    avg: counts[wd] > 0 ? +(total / counts[wd]).toFixed(2) : 0,
  }));
  let peak = result[0];
  for (const r of result) {
    if (r.avg > peak.avg) peak = r;
  }
  return { days: result, peakWeekday: peak.name };
}

export function computeMonthlyStats(last12Days, prev12Days, todayIST) {
  // Build 12 calendar months ending with todayIST's month
  const [endY, endM] = todayIST.slice(0, 7).split('-').map(Number);
  const monthsList = [];
  for (let i = 11; i >= 0; i--) {
    const totalM = endY * 12 + (endM - 1) - i;
    const y = Math.floor(totalM / 12);
    const m = (totalM % 12) + 1;
    const ym = `${y}-${String(m).padStart(2, '0')}`;
    const label = `${MONTHS_SHORT[m - 1]} '${String(y).slice(2)}`;
    monthsList.push({ ym, label, total: 0, prevTotal: 0, delta: 0 });
  }
  const byYm = new Map(monthsList.map((m) => [m.ym, m]));
  for (const d of last12Days) {
    const entry = byYm.get(d.date.slice(0, 7));
    if (entry) entry.total += d.contributionCount || 0;
  }
  for (const d of prev12Days) {
    const [py, pm] = d.date.slice(0, 7).split('-').map(Number);
    const shiftedYm = `${py + 1}-${String(pm).padStart(2, '0')}`;
    const entry = byYm.get(shiftedYm);
    if (entry) entry.prevTotal += d.contributionCount || 0;
  }
  let peak = monthsList[0];
  let runningTotal = 0;
  for (const m of monthsList) {
    m.delta = m.total - m.prevTotal;
    runningTotal += m.total;
    if (m.total > peak.total) peak = m;
  }
  return { months: monthsList, peakMonth: peak.label, runningTotal };
}

export function aggregateSources(rawSources, totalCommits12m) {
  const publicRepos = [];
  let privateCommits = 0;
  for (const s of rawSources || []) {
    const count = s.contributions?.totalCount || 0;
    if (count === 0) continue;
    if (s.repository?.isPrivate) {
      privateCommits += count;
    } else if (s.repository) {
      publicRepos.push({
        nameWithOwner: s.repository.nameWithOwner,
        url: s.repository.url,
        isPrivate: false,
        primaryLanguage: s.repository.primaryLanguage
          ? { name: s.repository.primaryLanguage.name, color: s.repository.primaryLanguage.color || '#58b6ff' }
          : null,
        commits: count,
        share: totalCommits12m > 0 ? +((count / totalCommits12m) * 100).toFixed(1) : 0,
      });
    }
  }
  if (privateCommits > 0) {
    publicRepos.push({
      nameWithOwner: 'Private repositories',
      url: null,
      isPrivate: true,
      primaryLanguage: null,
      commits: privateCommits,
      share: totalCommits12m > 0 ? +((privateCommits / totalCommits12m) * 100).toFixed(1) : 0,
    });
  }
  return publicRepos.sort((a, b) => b.commits - a.commits);
}

export function aggregateLanguages(repos, excludeList = EXCLUDE_LANGUAGES) {
  const excludedSet = new Set(excludeList);
  const byteTotals = new Map();
  const repoCounts = new Map();
  const yearMap = new Map();

  for (const r of repos) {
    for (const lang of r.languages || []) {
      if (excludedSet.has(lang.name)) continue;
      const cur = byteTotals.get(lang.name) || { name: lang.name, color: lang.color || '#58b6ff', bytes: 0 };
      cur.bytes += lang.size || 0;
      byteTotals.set(lang.name, cur);
    }
    if (r.primaryLanguage?.name) {
      const pName = r.primaryLanguage.name;
      const cur = repoCounts.get(pName) || { name: pName, color: r.primaryLanguage.color || '#58b6ff', count: 0 };
      cur.count += 1;
      repoCounts.set(pName, cur);

      const yr = Number(r.createdAt.slice(0, 4));
      if (!yearMap.has(yr)) yearMap.set(yr, new Map());
      const ym = yearMap.get(yr);
      const yc = ym.get(pName) || { name: pName, color: r.primaryLanguage.color || '#58b6ff', count: 0 };
      yc.count += 1;
      ym.set(pName, yc);
    }
  }

  const sortedBytes = [...byteTotals.values()].sort((a, b) => b.bytes - a.bytes);
  const totalBytes = sortedBytes.reduce((s, x) => s + x.bytes, 0);
  const top6 = sortedBytes.slice(0, 6);
  const otherBytes = sortedBytes.slice(6).reduce((s, x) => s + x.bytes, 0);
  if (otherBytes > 0) {
    top6.push({ name: 'Other', color: '#6b7685', bytes: otherBytes });
  }
  const byCodeSize = top6.map((x) => ({
    ...x,
    pct: totalBytes > 0 ? +((x.bytes / totalBytes) * 100).toFixed(1) : 0,
  }));

  const sortedRepos = [...repoCounts.values()].sort((a, b) => b.count - a.count);
  const totalReposWithLang = sortedRepos.reduce((s, x) => s + x.count, 0);
  const byRepoCount = sortedRepos.slice(0, 7).map((x) => ({
    ...x,
    pct: totalReposWithLang > 0 ? +((x.count / totalReposWithLang) * 100).toFixed(1) : 0,
  }));

  const byYear = [...yearMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, segMap]) => {
      const segments = [...segMap.values()].sort((a, b) => b.count - a.count);
      const total = segments.reduce((s, x) => s + x.count, 0);
      return { year, total, segments };
    });

  return { excluded: excludeList, byCodeSize, byRepoCount, byYear };
}

export function aggregateTopics(repos, limit = 12) {
  const counts = new Map();
  for (const r of repos) {
    for (const t of r.topics || []) {
      counts.set(t, (counts.get(t) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function aggregateHistory90(repoHistories, pinnedNames, since90, todayIST) {
  // repoHistories: [{ name, url, pushedAt, totalCount, nodes: [{ oid, messageHeadline, committedDate, additions, deletions, url }] }]
  const weekStarts = [];
  for (let w = 11; w >= 0; w--) {
    weekStarts.push(addDaysDateStr(todayIST, -w * 7 - 6));
  }
  const weeklyMap = new Map(weekStarts.map((ws) => [ws, { weekStart: ws, additions: 0, deletions: 0, commits: 0 }]));
  const hourlyIST = Array(24).fill(0);
  let approx = false;
  let totalCommits90 = 0;
  let additions90 = 0;
  let deletions90 = 0;
  const allCommits = [];
  const perRepoRaw = [];

  for (const rh of repoHistories) {
    const nodes = rh.nodes || [];
    const totalCount = rh.totalCount ?? nodes.length;
    const scale = totalCount > nodes.length && nodes.length > 0 ? totalCount / nodes.length : 1;
    if (totalCount > nodes.length) approx = true;

    const repoCommits = totalCount;
    totalCommits90 += repoCommits;
    const weekly12 = Array(12).fill(0);

    for (const n of nodes) {
      const ds = toISTDateStr(n.committedDate);
      const hr = toISTHour(n.committedDate);
      hourlyIST[hr] += 1;

      const add = Math.round((n.additions || 0) * scale);
      const del = Math.round((n.deletions || 0) * scale);
      additions90 += add;
      deletions90 += del;

      // Find week bucket 0..11
      const diffDays = Math.floor((Date.parse(`${todayIST}T00:00:00Z`) - Date.parse(`${ds}T00:00:00Z`)) / 86400000);
      const wIdxFromEnd = Math.floor(Math.max(0, diffDays) / 7);
      if (wIdxFromEnd < 12) {
        const idx = 11 - wIdxFromEnd;
        weekly12[idx] += Math.round(scale);
        const wEntry = weeklyMap.get(weekStarts[idx]);
        if (wEntry) {
          wEntry.additions += add;
          wEntry.deletions += del;
          wEntry.commits += Math.round(scale);
        }
      }

      allCommits.push({
        sha7: (n.oid || '').slice(0, 7),
        headline: (n.messageHeadline || '').trim(),
        repo: rh.name,
        repoUrl: rh.url,
        url: n.url,
        committedDate: n.committedDate,
      });
    }

    perRepoRaw.push({
      name: rh.name,
      url: rh.url,
      commits90: repoCommits,
      weekly12,
      pushedAt: rh.pushedAt,
    });
  }

  // Peak 2-hour window in IST
  let bestHr = 0;
  let bestSum = -1;
  for (let h = 0; h < 24; h++) {
    const s = hourlyIST[h] + hourlyIST[(h + 1) % 24];
    if (s > bestSum) {
      bestSum = s;
      bestHr = h;
    }
  }
  const fmtH = (h) => `${String(h).padStart(2, '0')}:00`;
  const peakHourWindow = bestSum > 0 ? `${fmtH(bestHr)}–${fmtH((bestHr + 2) % 24)} IST` : 'No recent commits';

  const weekly = weekStarts.map((ws) => weeklyMap.get(ws));
  let busiest = null;
  let busiestScore = 0;
  for (const w of weekly) {
    const sc = w.additions + w.deletions;
    if (sc > busiestScore) {
      busiestScore = sc;
      busiest = w.weekStart;
    }
  }

  const pinnedSet = new Set(pinnedNames);
  const perRepo = perRepoRaw
    .filter((r) => pinnedSet.has(r.name) || r.commits90 > 0)
    .sort((a, b) => b.commits90 - a.commits90)
    .map((r) => ({
      ...r,
      share: totalCommits90 > 0 ? +((r.commits90 / totalCommits90) * 100).toFixed(1) : 0,
    }));

  // Ensure every pinned repo appears in perRepo
  for (const pName of pinnedNames) {
    if (!perRepo.some((r) => r.name === pName)) {
      const found = perRepoRaw.find((r) => r.name === pName);
      perRepo.push(
        found
          ? { ...found, share: 0 }
          : { name: pName, url: `https://github.com/Akash-2615/${pName}`, commits90: 0, share: 0, weekly12: Array(12).fill(0), pushedAt: since90 }
      );
    }
  }

  const latestCommits = allCommits
    .sort((a, b) => b.committedDate.localeCompare(a.committedDate))
    .slice(0, 5);

  return {
    since90,
    approx,
    totalCommits90,
    additions90,
    deletions90,
    netChurn90: additions90 - deletions90,
    busiestWeek: busiest,
    weekly,
    hourlyIST,
    peakHourWindow,
    perRepo,
    latestCommits,
  };
}

export function aggregateStars(repos, stargazerDatesByRepo, todayIST) {
  const total = repos.reduce((s, r) => s + (r.stars || 0), 0);
  const cutoff30 = addDaysDateStr(todayIST, -29);
  const dateCounts = new Map();
  let last30d = 0;

  for (const [, dates] of Object.entries(stargazerDatesByRepo || {})) {
    for (const iso of dates) {
      const ds = toISTDateStr(iso);
      dateCounts.set(ds, (dateCounts.get(ds) || 0) + 1);
      if (ds >= cutoff30 && ds <= todayIST) last30d++;
    }
  }

  const sortedDates = [...dateCounts.keys()].sort();
  let cum = 0;
  const series = sortedDates.map((date) => {
    cum += dateCounts.get(date);
    return { date, total: cum };
  });
  // Ensure cumulative end matches total owned stars if paginated < total
  if (series.length === 0 && total > 0) {
    series.push({ date: todayIST, total });
  } else if (series.length > 0 && series[series.length - 1].total < total) {
    series[series.length - 1].total = total;
  }

  const topRepos = repos
    .filter((r) => r.stars > 0)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 5)
    .map((r) => ({
      name: r.name,
      url: r.url,
      stars: r.stars,
      primaryLanguage: r.primaryLanguage,
    }));

  return { total, last30d, series, topRepos };
}

export function aggregateCollaboration(prs, issues, reviewsGiven12m, contributedRepos, fromIso12m) {
  let prsOpened12m = 0;
  let prsMerged12m = 0;
  let prsOpen12m = 0;
  const mergeHours = [];

  for (const pr of prs || []) {
    if (pr.createdAt < fromIso12m) continue;
    prsOpened12m++;
    if (pr.state === 'MERGED' || pr.mergedAt) {
      prsMerged12m++;
      if (pr.mergedAt) {
        const hrs = (new Date(pr.mergedAt).getTime() - new Date(pr.createdAt).getTime()) / 3600000;
        if (hrs >= 0) mergeHours.push(hrs);
      }
    } else if (pr.state === 'OPEN') {
      prsOpen12m++;
    }
  }

  mergeHours.sort((a, b) => a - b);
  const medianMergeHours =
    mergeHours.length === 0
      ? null
      : +(mergeHours.length % 2 === 1
          ? mergeHours[(mergeHours.length - 1) / 2]
          : (mergeHours[mergeHours.length / 2 - 1] + mergeHours[mergeHours.length / 2]) / 2
        ).toFixed(1);

  const mergeRatePct = prsOpened12m > 0 ? +((prsMerged12m / prsOpened12m) * 100).toFixed(1) : 0;

  let issuesOpened12m = 0;
  let issuesClosed12m = 0;
  for (const iss of issues || []) {
    if (iss.createdAt < fromIso12m) continue;
    issuesOpened12m++;
    if (iss.state === 'CLOSED' || iss.closedAt) issuesClosed12m++;
  }

  return {
    prsOpened12m,
    prsMerged12m,
    prsOpen12m,
    mergeRatePct,
    medianMergeHours,
    issuesOpened12m,
    issuesClosed12m,
    reviewsGiven12m,
    contributedRepos,
  };
}

export function computeSkylineMetrics(last12Days) {
  let peakDay = null;
  let peakCount = 0;
  let activeDays = 0;
  let total = 0;

  for (const d of last12Days || []) {
    const c = d.contributionCount || 0;
    total += c;
    if (c > 0) activeDays++;
    if (c > peakCount) {
      peakCount = c;
      peakDay = d.date;
    }
  }

  const avgPerActiveDay = activeDays > 0 ? +(total / activeDays).toFixed(2) : 0;
  return {
    peakDay,
    peakCount,
    activeDays,
    avgPerActiveDay,
    heightMapping: {
      hMin: 6,
      k: 13.5,
      hMax: 78,
      formula: 'min(hMax, hMin + k * sqrt(count))',
    },
  };
}

export function aggregateCI(pinnedRepos) {
  const counts = { passing: 0, failing: 0, pending: 0, none: 0 };
  const items = pinnedRepos.map((r) => {
    const state = r.ciState || 'NONE';
    if (state === 'SUCCESS') counts.passing++;
    else if (state === 'FAILURE' || state === 'ERROR') counts.failing++;
    else if (state === 'PENDING') counts.pending++;
    else counts.none++;
    return { name: r.name, url: r.url, state };
  });
  return { items, counts };
}
