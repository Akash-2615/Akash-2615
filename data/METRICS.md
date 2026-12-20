# GitHub Telemetry — Metric Definitions & Methodology

All telemetry data is sourced exclusively from `api.github.com` (GraphQL) into a single file `data/github-stats.json`, validated against `data/schema.json`.

## Timezone & Windows
- **Timezone:** `Asia/Kolkata` (`IST = UTC+05:30`, no Daylight Saving Time). All calendar days, streaks, hourly histograms, and sync timestamps are computed in IST.
- **`last12m`:** 365-day window ending today in IST (`[today - 364d, today]`).
- **`prev12m`:** The 365-day window immediately preceding `last12m`.
- **`since90`:** 90-day window ending today in IST (`[today - 89d, today]`).

## Cadence & Caching
- **Sync schedule:** Automated GitHub Actions workflow runs every 30 minutes (`*/30 * * * *`), plus `workflow_dispatch` and `push` on telemetry scripts. Note: GitHub Actions scheduled cron triggers can lag by up to ~15 minutes under load.
- **Incremental cache (`data/cache.json`):** Closed calendar years prior to the previous year are immutable and cached; per-repo history/stars are refetched only when a repository's `pushedAt` timestamp changes.
- **Publish rule:** Assets on the `telemetry` branch are updated only when the data hash (excluding `meta.syncedAt`) changes or when the last publish is older than 6 hours (heartbeat).

## Metric Definitions
- **Contributions (12 mo):** `contributionsCollection.contributionCalendar.totalContributions` over `last12m` (commits + PRs + issues + reviews + restricted private contributions if token has `repo`).
- **Commits (12 mo):** `totalCommitContributions` over `last12m`.
- **Pull requests / Issues / Reviews (12 mo):** `totalPullRequestContributions`, `totalIssueContributions`, and `totalPullRequestReviewContributions` over `last12m`.
- **Repositories:** Owned, public, non-fork repositories (`isFork: false`).
- **Stars earned:** Sum of `stargazers.totalCount` across owned public non-fork repositories.
- **Current & Longest Streak:** Consecutive IST calendar days with `contributionCount >= 1` across all years since account `createdAt`. Current streak counts consecutive active days ending today IST (or ending yesterday IST if today currently has 0 contributions).
- **Heatmap Quartile Levels (`0..4`):** `0` = zero contributions; `1..4` = quartiles of non-zero daily contribution counts in `last12m`.
- **Weekday Averages:** For each weekday `Sun..Sat`, `sum(contributions on that weekday in last12m) / count(that weekday in last12m)`.
- **Monthly Trend:** Sum of daily contributions per calendar month across the last 12 months, compared against the corresponding month in `prev12m`.
- **Commit Sources:** `commitContributionsByRepository(maxRepositories: 100)`. Public repositories keep their names; all private repositories are masked and collapsed into a single `Private repositories` aggregate.
- **Code Churn & Hourly Histogram (90 d):** Default-branch commits authored by the user since `since90` across public non-fork repos pushed in the last 90 days (up to 100 commits per repo; if `totalCount > 100`, marked `approx: true` and totals scaled proportionally).
- **Languages:**
  - *By code size:* Sum of byte sizes across owned public non-fork repos **excluding `Jupyter Notebook`** (`EXCLUDE_LANGUAGES`), top 6 + `Other`.
  - *By repositories:* Count of owned public non-fork repos by `primaryLanguage` (notebooks included).
- **Privacy:** Private repository names, descriptions, and commit messages are never fetched or emitted.

## Skyline (`skyline-3d`) & Snake (`snake`)
- **`skyline.peakDay` / `skyline.peakCount`**: Calendar day in `last12m` with the maximum `contributionCount`.
- **`skyline.activeDays`**: Count of days in `last12m` with `contributionCount > 0`.
- **`skyline.avgPerActiveDay`**: `activity.last12m.total / skyline.activeDays` rounded to 2 decimal places (`0` if `activeDays === 0`).
- **`skyline.heightMapping`**: Non-linear pillar height `min(hMax, hMin + k * sqrt(count))` with `hMin = 6`, `k = 13.5`, `hMax = 78` so high-activity outlier days do not dwarf normal active days.
- **`snake`**: Generated each sync from the last 12 months of GitHub contributions using `Platane/snk` (`svg-only`) styled with the design-system accent ramp and framed inside `assets/telemetry/snake-{dark,light}.svg`.
