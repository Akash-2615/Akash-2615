import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertAllowedUrl } from '../scripts/telemetry/lib/http.mjs';
import { toISTDateStr, toISTHour, getWindowsIST } from '../scripts/telemetry/lib/time.mjs';
import { computeStreaks, assignQuartileLevels } from '../scripts/telemetry/lib/streaks.mjs';
import {
  computeWeekdayStats,
  aggregateSources,
  aggregateLanguages,
  aggregateHistory90,
  aggregateStars,
} from '../scripts/telemetry/lib/stats.mjs';
import { validateTelemetryData } from '../scripts/telemetry/lib/schema.mjs';
import { decidePublish } from '../scripts/telemetry/lib/cache.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('HTTP allowlist permits api.github.com and rejects others', () => {
  assert.doesNotThrow(() => assertAllowedUrl('https://api.github.com/graphql'));
  assert.throws(() => assertAllowedUrl('https://akash-aiml-engineer.vercel.app/'), /Disallowed URL host/);
  assert.throws(() => assertAllowedUrl('http://api.github.com/graphql'), /Disallowed URL host/);
});

test('No third-party stat/vercel/pagespeed URLs exist in scripts/telemetry', () => {
  const forbidden = /(vercel\.app|pagespeed|wakatime|shields\.io|readme-stats|streak-stats|capsule-render)/i;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(mjs|js|json|graphql)$/.test(entry.name)) {
        const txt = fs.readFileSync(full, 'utf8');
        assert.equal(forbidden.test(txt), false, `Forbidden reference in ${full}`);
      }
    }
  };
  walk(path.join(ROOT, 'scripts/telemetry'));
  if (fs.existsSync(path.join(ROOT, 'dashboard'))) walk(path.join(ROOT, 'dashboard'));
});

test('IST timezone boundary at 18:30 UTC rolls over to next IST day', () => {
  assert.equal(toISTDateStr('2026-12-19T18:29:59Z'), '2026-12-19');
  assert.equal(toISTDateStr('2026-12-19T18:30:00Z'), '2026-12-20');
  assert.equal(toISTHour('2026-12-19T18:30:00Z'), 0);
  const w = getWindowsIST(new Date('2026-12-20T15:00:00Z'));
  assert.equal(w.todayIST, '2026-12-20');
});

test('Streaks handle empty calendar, yesterday-active today-empty, and leap year', () => {
  const empty = computeStreaks([], '2026-12-20');
  assert.equal(empty.total, 0);
  assert.equal(empty.currentStreak.count, 0);

  const days = [
    { date: '2024-02-28', contributionCount: 2 },
    { date: '2024-02-29', contributionCount: 3 },
    { date: '2024-03-01', contributionCount: 1 },
    { date: '2026-12-18', contributionCount: 2 },
    { date: '2026-12-19', contributionCount: 4 },
    { date: '2026-12-20', contributionCount: 0 },
  ];
  const res = computeStreaks(days, '2026-12-20');
  assert.equal(res.longestStreak.count, 3);
  assert.equal(res.longestStreak.start, '2024-02-28');
  assert.equal(res.longestStreak.end, '2024-03-01');
  assert.equal(res.currentStreak.count, 2);
  assert.equal(res.currentStreak.start, '2026-12-18');
  assert.equal(res.currentStreak.end, '2026-12-19');
});

test('Quartile levels assign 0..4 properly', () => {
  const leveled = assignQuartileLevels([
    { date: '2026-01-01', contributionCount: 0 },
    { date: '2026-01-02', contributionCount: 1 },
    { date: '2026-01-03', contributionCount: 3 },
    { date: '2026-01-04', contributionCount: 6 },
    { date: '2026-01-05', contributionCount: 12 },
  ]);
  assert.deepEqual(leveled.map((d) => d.level), [0, 1, 2, 3, 4]);
});

test('Private repositories are masked and collapsed into one entry', () => {
  const sources = aggregateSources([
    { repository: { nameWithOwner: 'Akash-2615/pub', isPrivate: false, url: 'https://github.com/Akash-2615/pub', primaryLanguage: null }, contributions: { totalCount: 10 } },
    { repository: { nameWithOwner: 'Akash-2615/secret-a', isPrivate: true, url: 'https://github.com/Akash-2615/secret-a', primaryLanguage: null }, contributions: { totalCount: 4 } },
    { repository: { nameWithOwner: 'Akash-2615/secret-b', isPrivate: true, url: 'https://github.com/Akash-2615/secret-b', primaryLanguage: null }, contributions: { totalCount: 6 } },
  ], 20);
  assert.equal(sources.length, 2);
  const priv = sources.find((s) => s.isPrivate);
  assert.equal(priv.nameWithOwner, 'Private repositories');
  assert.equal(priv.url, null);
  assert.equal(priv.commits, 10);
});

test('Languages exclude Jupyter Notebook from code size but keep in repo counts', () => {
  const langs = aggregateLanguages([
    { createdAt: '2026-01-01T00:00:00Z', primaryLanguage: { name: 'Jupyter Notebook', color: '#DA5B0B' }, languages: [{ name: 'Jupyter Notebook', color: '#DA5B0B', size: 9000 }, { name: 'Python', color: '#3572A5', size: 1000 }] },
  ]);
  assert.equal(langs.byCodeSize.some((l) => l.name === 'Jupyter Notebook'), false);
  assert.equal(langs.byCodeSize[0].name, 'Python');
  assert.equal(langs.byCodeSize[0].pct, 100);
  assert.equal(langs.byRepoCount[0].name, 'Jupyter Notebook');
});

test('History marks approx=true when totalCount > 100 and scales additions/deletions', () => {
  const nodes = Array.from({ length: 100 }, (_, i) => ({
    oid: `abc${i}`,
    messageHeadline: `commit ${i}`,
    committedDate: '2026-12-19T12:00:00Z',
    additions: 10,
    deletions: 2,
    url: 'https://github.com/Akash-2615/r/commit/abc',
  }));
  const h = aggregateHistory90([{ name: 'r', url: 'https://github.com/Akash-2615/r', pushedAt: '2026-12-19T12:00:00Z', totalCount: 200, nodes }], ['r'], '2026-09-22', '2026-12-20');
  assert.equal(h.approx, true);
  assert.equal(h.totalCommits90, 200);
  assert.equal(h.additions90, 2000);
});

test('Stars cumulative end equals total stars earned', () => {
  const stars = aggregateStars([{ name: 'a', url: 'https://github.com/Akash-2615/a', stars: 3, primaryLanguage: null }], { a: ['2026-12-01T00:00:00Z', '2026-12-10T00:00:00Z', '2026-12-19T00:00:00Z'] }, '2026-12-20');
  assert.equal(stars.total, 3);
  assert.equal(stars.series[stars.series.length - 1].total, 3);
  assert.equal(stars.last30d, 3);
});

test('Publish decision handles unchanged, changed, heartbeat > 6h, and sample', () => {
  const sample = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sample.json'), 'utf8'));
  assert.equal(decidePublish({ prevStats: null, nextStats: sample }).publish, false);

  const liveA = structuredClone(sample);
  liveA.meta.sample = false;
  liveA.meta.status = 'ok';
  delete liveA.meta.contentHash;
  liveA.meta.syncedAt = '2026-12-20T06:00:00.000Z';

  const liveSame = structuredClone(liveA);
  liveSame.meta.syncedAt = '2026-12-20T08:00:00.000Z';
  assert.equal(decidePublish({ prevStats: liveA, nextStats: liveSame, now: new Date('2026-12-20T08:00:00.000Z') }).publish, false);

  const liveHeartbeat = structuredClone(liveA);
  liveHeartbeat.meta.syncedAt = '2026-12-20T13:00:00.000Z';
  assert.equal(decidePublish({ prevStats: liveA, nextStats: liveHeartbeat, now: new Date('2026-12-20T13:00:00.000Z') }).publish, true);

  const liveChanged = structuredClone(liveSame);
  liveChanged.profile.followers += 1;
  assert.equal(decidePublish({ prevStats: liveA, nextStats: liveChanged, now: new Date('2026-12-20T08:00:00.000Z') }).publish, true);
});

test('Schema validates sample.json and all fixtures', () => {
  const sample = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sample.json'), 'utf8'));
  assert.equal(validateTelemetryData(sample), true);
  for (const f of fs.readdirSync(path.join(ROOT, 'data/fixtures'))) {
    if (f.endsWith('.json')) {
      const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/fixtures', f), 'utf8'));
      assert.equal(validateTelemetryData(fx), true, `Fixture ${f} failed schema validation`);
    }
  }
});

test('Skyline painter algorithm draws nearer pillars after farther pillars', async () => {
  const { sortSkylineCells } = await import('../scripts/telemetry/render/widgets/21-skyline-3d.mjs');
  const cells = [
    { col: 10, row: 5, count: 3 },
    { col: 2, row: 1, count: 2 },
    { col: 10, row: 4, count: 1 },
    { col: 52, row: 6, count: 5 },
  ];
  const sorted = sortSkylineCells(cells);
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const depthI = sorted[i].col + sorted[i].row;
      const depthJ = sorted[j].col + sorted[j].row;
      assert.ok(depthI <= depthJ, `Farther cell (${depthI}) should precede nearer (${depthJ})`);
    }
  }
});

test('Skyline-3D uses only global design tokens and shaded variants', async () => {
  const { THEMES } = await import('../scripts/telemetry/render/tokens.mjs');
  const { renderSkyline3D, darkenHex } = await import('../scripts/telemetry/render/widgets/21-skyline-3d.mjs');
  const sample = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sample.json'), 'utf8'));

  for (const themeName of ['dark', 'light']) {
    const th = THEMES[themeName];
    const allowed = new Set(
      [th.surfTop, th.surfBot, '#0a0e14', '#f0f4f8', th.textPrimary, th.textSecondary, th.textTertiary, th.accent, ...th.accentSteps]
        .flatMap((c) => [c.toLowerCase(), darkenHex(c, 0.18).toLowerCase(), darkenHex(c, 0.34).toLowerCase()])
    );
    const svg = renderSkyline3D(sample, th, themeName);
    const hexes = svg.match(/#[0-9a-fA-F]{6}\b/g) || [];
    for (const hx of hexes) {
      assert.ok(allowed.has(hx.toLowerCase()), `Unexpected hex ${hx} in skyline-3d-${themeName}.svg`);
    }
  }
});

test('inlineSnk prefixes classes, ids, keyframes, and :root cleanly', async () => {
  const { inlineSnk, renderSnakeCard } = await import('../scripts/telemetry/render/snake-card.mjs');
  const { THEMES } = await import('../scripts/telemetry/render/tokens.mjs');
  const raw = fs.readFileSync(path.join(ROOT, 'tests/fixtures/snk-sample.svg'), 'utf8');
  const sample = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sample.json'), 'utf8'));

  const inlined = inlineSnk(raw, 'snkd_');
  assert.ok(!inlined.inner.includes(':root'), ':root should be scoped');
  assert.ok(inlined.inner.includes('#snkd_wrap'), 'should scope to #snkd_wrap');
  assert.ok(inlined.inner.includes('.snkd_s0') && inlined.inner.includes('snkd_s0a'), 'classes & keyframes should be prefixed');

  const card = renderSnakeCard(raw, sample, THEMES.dark, 'dark');
  assert.ok(card.includes('<title>Contribution Snake — 222 contributions</title>'));
  assert.ok(card.includes('Eating the last 12 months of contributions') || card.includes('222 total'));
});
