/**
 * fetch.mjs — Orchestrates GitHub GraphQL telemetry fetch, metric computation,
 * incremental caching, schema validation, and publish decision.
 *
 * Usage:
 *   node scripts/telemetry/fetch.mjs            # live fetch (requires GH_STATS_TOKEN)
 *   node scripts/telemetry/fetch.mjs --offline  # offline mode using data/sample.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { graphqlQuery } from './lib/http.mjs';
import { createRateTracker } from './lib/rate.mjs';
import {
  getWindowsIST,
  formatISTSyncTime,
  istDayStartIso,
  istDayEndIso,
  toISTDateStr,
} from './lib/time.mjs';
import { computeStreaks, assignQuartileLevels } from './lib/streaks.mjs';
import {
  computeWeekdayStats,
  computeMonthlyStats,
  aggregateSources,
  aggregateLanguages,
  aggregateTopics,
  aggregateHistory90,
  aggregateStars,
  aggregateCollaboration,
  aggregateCI,
  computeSkylineMetrics,
} from './lib/stats.mjs';
import { validateTelemetryData } from './lib/schema.mjs';
import { computeContentHash, decidePublish, loadJsonSafe } from './lib/cache.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const QUERIES_DIR = path.join(__dirname, 'queries');
const DATA_DIR = path.join(ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const LOGIN = process.env.GH_LOGIN || 'Akash-2615';
const OFFLINE = process.argv.includes('--offline');

function loadQuery(name) {
  return fs.readFileSync(path.join(QUERIES_DIR, `${name}.graphql`), 'utf8');
}

function flattenCalendar(calendar) {
  const days = [];
  for (const w of calendar?.weeks || []) {
    for (const d of w.contributionDays || []) {
      days.push({ date: d.date, contributionCount: d.contributionCount, weekday: d.weekday });
    }
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

function buildDynamicHistoryBatchQuery(reposBatch) {
  const aliases = reposBatch.map((r, i) => `
  r${i}: repository(owner: "${LOGIN}", name: ${JSON.stringify(r.name)}) {
    defaultBranchRef {
      target {
        ... on Commit {
          history(since: $since, author: { id: $userId }, first: 100) {
            totalCount
            nodes {
              oid
              messageHeadline
              committedDate
              additions
              deletions
              url
            }
          }
        }
      }
    }
  }`).join('\n');
  return `query HistoryBatchDyn($userId: ID!, $since: GitTimestamp!) {\n  rateLimit { cost remaining resetAt }\n${aliases}\n}`;
}

async function runLive() {
  const t0 = Date.now();
  const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GH_STATS_TOKEN is required for live mode (or pass --offline)');
  }

  const rate = createRateTracker({ minRemaining: 50 });
  const now = new Date();
  const win = getWindowsIST(now);
  const cachePath = path.join(DATA_DIR, 'cache.json');
  const cache = loadJsonSafe(cachePath, { years: {}, repoHistory: {}, repoStars: {} });

  // 1. Profile + last12m + prev12m
  const profData = await graphqlQuery(
    loadQuery('profile'),
    {
      login: LOGIN,
      from12m: win.last12m.fromIso,
      to12m: win.last12m.toIso,
      fromPrev: win.prev12m.fromIso,
      toPrev: win.prev12m.toIso,
    },
    token,
    rate,
    { label: 'profile' }
  );
  const u = profData.user;

  // 2. All-time calendar years (cache closed years < currentYear - 1)
  const startYear = Number(u.createdAt.slice(0, 4));
  const curYear = Number(win.todayIST.slice(0, 4));
  const allDaysMap = new Map();
  const byYear = {};
  const calYearQuery = loadQuery('calendar-year');

  function groupWeeks(days) {
    const weeks = [];
    let cur = [];
    for (const d of days) {
      const wd = d.weekday ?? new Date(`${d.date}T00:00:00Z`).getUTCDay();
      if (wd === 0 && cur.length > 0) {
        weeks.push({ contributionDays: cur });
        cur = [];
      }
      cur.push({ ...d, weekday: wd });
    }
    if (cur.length > 0) weeks.push({ contributionDays: cur });
    return weeks;
  }

  for (let yr = startYear; yr <= curYear; yr++) {
    const isClosedOld = yr < curYear - 1;
    let yearDays = isClosedOld ? cache.years?.[yr] : null;
    if (!yearDays) {
      const from = istDayStartIso(`${yr}-01-01`);
      const to = yr === curYear ? win.last12m.toIso : istDayEndIso(`${yr}-12-31`);
      const yData = await graphqlQuery(calYearQuery, { login: LOGIN, from, to }, token, rate, { label: `calendar-${yr}` });
      yearDays = flattenCalendar(yData.user.contributionsCollection.contributionCalendar);
      if (isClosedOld) cache.years[yr] = yearDays;
    }
    const leveledYr = assignQuartileLevels(yearDays);
    const mYr = computeSkylineMetrics(yearDays);
    byYear[String(yr)] = {
      total: yearDays.reduce((s, d) => s + (d.contributionCount || 0), 0),
      peakDay: mYr.peakDay,
      peakCount: mYr.peakCount,
      activeDays: mYr.activeDays,
      avgPerActiveDay: mYr.avgPerActiveDay,
      weeks: groupWeeks(leveledYr),
    };
    for (const d of yearDays) {
      allDaysMap.set(d.date, d);
    }
  }
  const allDays = [...allDaysMap.values()].sort((a, b) => a.date.localeCompare(b.date));
  const allTimeStreaks = computeStreaks(allDays, win.todayIST);

  // 3. Owned public non-fork repos (paginated)
  const reposQuery = loadQuery('repos');
  const rawRepos = [];
  let after = null;
  let hasNext = true;
  let pageIdx = 0;
  while (hasNext) {
    const rData = await graphqlQuery(reposQuery, { login: LOGIN, after }, token, rate, { label: `repos-p${++pageIdx}` });
    const conn = rData.user.repositories;
    rawRepos.push(...(conn.nodes || []));
    hasNext = conn.pageInfo?.hasNextPage || false;
    after = conn.pageInfo?.endCursor || null;
  }

  const repos = rawRepos.map((r) => ({
    name: r.name,
    url: r.url,
    description: r.description || null,
    createdAt: r.createdAt,
    pushedAt: r.pushedAt,
    isArchived: Boolean(r.isArchived),
    stars: r.stargazerCount || 0,
    forks: r.forkCount || 0,
    primaryLanguage: r.primaryLanguage ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color || '#58b6ff' } : null,
    languages: (r.languages?.edges || []).map((e) => ({
      name: e.node.name,
      color: e.node.color || '#58b6ff',
      size: e.size || 0,
    })),
    topics: (r.repositoryTopics?.nodes || []).map((t) => t.topic?.name).filter(Boolean),
    ciState: r.defaultBranchRef?.target?.statusCheckRollup?.state || 'NONE',
  }));

  // 4. Pinned repos (fallback to 6 most recently pushed)
  const pinnedRaw = (u.pinnedItems?.nodes || []).filter((n) => n && n.name);
  const pinnedSource = pinnedRaw.length > 0
    ? pinnedRaw.map((r) => ({
        name: r.name,
        url: r.url,
        description: r.description || null,
        primaryLanguage: r.primaryLanguage ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color || '#58b6ff' } : null,
        stars: r.stargazerCount || 0,
        forks: r.forkCount || 0,
        pushedAt: r.pushedAt,
        ciState: r.defaultBranchRef?.target?.statusCheckRollup?.state || 'NONE',
      }))
    : repos.slice(0, 6).map((r) => ({
        name: r.name,
        url: r.url,
        description: r.description,
        primaryLanguage: r.primaryLanguage,
        stars: r.stars,
        forks: r.forks,
        pushedAt: r.pushedAt,
        ciState: r.ciState,
      }));

  // 5. Batched 90-day commit history for repos pushed in last 90 days (or pinned)
  const pinnedNames = pinnedSource.map((p) => p.name);
  const historyTargets = repos.filter((r) => toISTDateStr(r.pushedAt) >= win.since90.start || pinnedNames.includes(r.name));
  const toFetchHistory = [];
  const repoHistories = [];

  for (const r of historyTargets) {
    const cached = cache.repoHistory?.[r.name];
    if (cached && cached.pushedAt === r.pushedAt && cached.since90 === win.since90.start) {
      repoHistories.push(cached);
    } else {
      toFetchHistory.push(r);
    }
  }

  for (let i = 0; i < toFetchHistory.length; i += 8) {
    const batch = toFetchHistory.slice(i, i + 8);
    const dynQuery = buildDynamicHistoryBatchQuery(batch);
    const hData = await graphqlQuery(dynQuery, { userId: u.id, since: win.since90.fromIso }, token, rate, { label: `history-b${Math.floor(i / 8) + 1}` });
    batch.forEach((r, idx) => {
      const h = hData[`r${idx}`]?.defaultBranchRef?.target?.history || { totalCount: 0, nodes: [] };
      const entry = {
        name: r.name,
        url: r.url,
        pushedAt: r.pushedAt,
        since90: win.since90.start,
        totalCount: h.totalCount || 0,
        nodes: h.nodes || [],
      };
      cache.repoHistory[r.name] = entry;
      repoHistories.push(entry);
    });
  }

  // 6. Stars timestamps for starred repos (cached by star count)
  const starsQuery = loadQuery('stars');
  const stargazerDatesByRepo = {};
  for (const r of repos.filter((x) => x.stars > 0)) {
    const cached = cache.repoStars?.[r.name];
    if (cached && cached.stars === r.stars) {
      stargazerDatesByRepo[r.name] = cached.dates;
    } else {
      const dates = [];
      let sAfter = null;
      let sMore = true;
      while (sMore) {
        const sData = await graphqlQuery(starsQuery, { owner: LOGIN, name: r.name, after: sAfter }, token, rate, { label: `stars-${r.name}` });
        const sg = sData.repository?.stargazers;
        for (const e of sg?.edges || []) dates.push(e.starredAt);
        sMore = sg?.pageInfo?.hasNextPage || false;
        sAfter = sg?.pageInfo?.endCursor || null;
      }
      cache.repoStars[r.name] = { stars: r.stars, dates };
      stargazerDatesByRepo[r.name] = dates;
    }
  }

  // 7. PRs & Issues collaboration
  const collabData = await graphqlQuery(loadQuery('prs-issues'), { login: LOGIN }, token, rate, { label: 'prs-issues' });

  // Assemble final JSON
  const last12Days = flattenCalendar(u.last12m.contributionCalendar);
  const prev12Days = flattenCalendar(u.prev12m.contributionCalendar);
  const leveledDays = assignQuartileLevels(last12Days);
  const dayMap = new Map(leveledDays.map((d) => [d.date, d]));
  const weeksLeveled = (u.last12m.contributionCalendar.weeks || []).map((w) => ({
    contributionDays: (w.contributionDays || []).map((d) => dayMap.get(d.date) || { ...d, level: 0 }),
  }));

  const activeDays12m = last12Days.filter((d) => d.contributionCount > 0).length;
  const activeDays12mPct = last12Days.length > 0 ? +((activeDays12m / last12Days.length) * 100).toFixed(1) : 0;

  const statsJson = {
    meta: {
      syncedAt: now.toISOString(),
      syncedAtIST: formatISTSyncTime(now),
      timezone: 'Asia/Kolkata',
      durationMs: Date.now() - t0,
      rateLimitRemaining: rate.remaining,
      status: 'ok',
      sample: false,
    },
    profile: {
      login: u.login,
      name: u.name || u.login,
      url: u.url,
      followers: u.followers?.totalCount || 0,
      following: u.following?.totalCount || 0,
      publicRepos: u.repositories?.totalCount || repos.length,
      contributedTo: u.repositoriesContributedTo?.totalCount || 0,
      createdAt: u.createdAt,
    },
    activity: {
      last12m: {
        total: u.last12m.contributionCalendar.totalContributions || 0,
        commits: u.last12m.totalCommitContributions || 0,
        prs: u.last12m.totalPullRequestContributions || 0,
        issues: u.last12m.totalIssueContributions || 0,
        reviews: u.last12m.totalPullRequestReviewContributions || 0,
        restricted: u.last12m.restrictedContributionsCount || 0,
      },
      prev12m: {
        total: u.prev12m.contributionCalendar.totalContributions || 0,
        commits: u.prev12m.totalCommitContributions || 0,
        prs: u.prev12m.totalPullRequestContributions || 0,
        issues: u.prev12m.totalIssueContributions || 0,
        reviews: u.prev12m.totalPullRequestReviewContributions || 0,
        restricted: u.prev12m.restrictedContributionsCount || 0,
      },
      calendar: {
        totalContributions: u.last12m.contributionCalendar.totalContributions || 0,
        weeks: weeksLeveled,
      },
    },
    sources: aggregateSources(u.last12m.commitContributionsByRepository, u.last12m.totalCommitContributions || 0),
    allTime: {
      total: Math.max(allTimeStreaks.total, u.last12m.contributionCalendar.totalContributions || 0),
      activeDays: allTimeStreaks.activeDays,
      firstContributionDate: allTimeStreaks.firstContributionDate,
      activeDays12mPct,
      currentStreak: allTimeStreaks.currentStreak,
      longestStreak: allTimeStreaks.longestStreak,
    },
    weekday: computeWeekdayStats(last12Days),
    monthly: computeMonthlyStats(last12Days, prev12Days, win.todayIST),
    repos,
    pinned: pinnedSource,
    history: aggregateHistory90(repoHistories, pinnedNames, win.since90.start, win.todayIST),
    stars: aggregateStars(repos, stargazerDatesByRepo, win.todayIST),
    collaboration: aggregateCollaboration(
      collabData.user.pullRequests?.nodes || [],
      collabData.user.issues?.nodes || [],
      u.last12m.totalPullRequestReviewContributions || 0,
      u.repositoriesContributedTo?.totalCount || 0,
      win.last12m.fromIso
    ),
    topics: aggregateTopics(repos),
    languages: aggregateLanguages(repos),
    ci: aggregateCI(pinnedSource),
    skyline: { ...computeSkylineMetrics(last12Days), byYear },
  };

  statsJson.meta.contentHash = computeContentHash(statsJson);
  validateTelemetryData(statsJson);

  const prevStats = loadJsonSafe(path.join(ROOT, 'prev', 'data', 'github-stats.json'))
    || loadJsonSafe(path.join(DATA_DIR, 'github-stats.json'));
  const decision = decidePublish({ prevStats, nextStats: statsJson, now });
  console.log(`[publish] publish=${decision.publish} reason=${decision.reason} hash=${statsJson.meta.contentHash}`);

  fs.writeFileSync(path.join(DATA_DIR, 'github-stats.json'), JSON.stringify(statsJson, null, 2) + '\n');
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n');
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `publish=${decision.publish}\nreason=${decision.reason}\n`);
  }
}

function runOffline() {
  const samplePath = path.join(DATA_DIR, 'sample.json');
  const sample = JSON.parse(fs.readFileSync(samplePath, 'utf8'));
  validateTelemetryData(sample);
  const decision = decidePublish({ prevStats: null, nextStats: sample });
  console.log(`[offline] Validated data/sample.json (sample=${sample.meta.sample}, publish=${decision.publish}, reason=${decision.reason})`);
  fs.writeFileSync(path.join(DATA_DIR, 'github-stats.json'), JSON.stringify(sample, null, 2) + '\n');
}

if (OFFLINE) {
  runOffline();
} else {
  runLive().catch((err) => {
    console.error('[fetch] FATAL:', err);
    process.exit(1);
  });
}
