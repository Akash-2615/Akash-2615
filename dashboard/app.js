const DATA_URL = 'https://raw.githubusercontent.com/Akash-2615/Akash-2615/telemetry/data/github-stats.json';
const FALLBACK_URL = '../data/sample.json';

let state = {
  data: null,
  range: '12m',
  langMode: 'bytes',
  sortKey: 'stars',
  sortDir: 'desc',
  repoQuery: '',
  commitRepo: 'all',
};

const el = (id) => document.getElementById(id);

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('telemetry-theme', theme);
  el('theme-toggle').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

const savedTheme = localStorage.getItem('telemetry-theme') || 'dark';
applyTheme(savedTheme);
el('theme-toggle').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
  if (state.data) renderAll();
});

function fmtRelTime(iso) {
  const diffMin = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const h = Math.round(diffMin / 60);
  if (h < 48) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function showBanner(msg) {
  const b = el('status-banner');
  b.textContent = msg;
  b.classList.remove('hidden');
}

async function loadData() {
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
    el('status-banner').classList.add('hidden');
  } catch {
    try {
      const fb = await fetch(FALLBACK_URL);
      state.data = await fb.json();
      showBanner('Live telemetry branch not yet published; showing offline sample snapshot.');
    } catch {
      showBanner('Unable to load telemetry data while offline.');
      return;
    }
  }
  renderAll();
}

function sliceDays(weeks, daysCount) {
  const allDays = weeks.flatMap((w) => w.contributionDays || []);
  return allDays.slice(-daysCount);
}

function renderKpis() {
  const d = state.data;
  const daysN = state.range === '30d' ? 30 : state.range === '90d' ? 90 : 365;
  const days = sliceDays(d.activity?.calendar?.weeks || [], daysN);
  const contribSum = state.range === '12m'
    ? (d.activity?.last12m?.total ?? 0)
    : days.reduce((a, x) => a + (x.contributionCount || 0), 0);

  const items = [
    { lbl: `Contributions (${state.range})`, val: contribSum },
    { lbl: 'Commits (12m)', val: d.activity?.last12m?.commits ?? 0 },
    { lbl: 'Pull requests (12m)', val: d.activity?.last12m?.prs ?? 0 },
    { lbl: 'Public repos', val: d.profile?.publicRepos ?? 0 },
    { lbl: 'Stars earned', val: d.stars?.total ?? 0 },
    { lbl: 'Followers', val: d.profile?.followers ?? 0 },
  ];

  el('kpi-grid').innerHTML = items
    .map((k) => `<div class="kpi"><div class="kpi-val">${Number(k.val).toLocaleString('en-US')}</div><div class="kpi-lbl">${k.lbl}</div></div>`)
    .join('');
}

function renderHeatmap() {
  const weeks = state.data.activity?.calendar?.weeks || [];
  const cs = state.data.allTime?.currentStreak?.count ?? 0;
  const ls = state.data.allTime?.longestStreak?.count ?? 0;
  el('heatmap-meta').textContent = `Current streak: ${cs}d · Longest: ${ls}d`;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const palette = isDark
    ? ['#161b22', '#173854', '#1f5e8c', '#3589c9', '#58b6ff']
    : ['#ebedf0', '#cce5ff', '#80bdff', '#2b82e3', '#0969da'];

  const cell = 11;
  const step = 14;
  const W = weeks.length * step + 8;
  const H = 7 * step + 8;
  const rects = [];

  weeks.forEach((w, ci) => {
    (w.contributionDays || []).forEach((day) => {
      const x = ci * step + 4;
      const y = day.weekday * step + 4;
      const fill = palette[day.level ?? 0] || palette[0];
      rects.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${fill}" tabindex="0" ` +
        `data-date="${day.date}" data-count="${day.contributionCount}" ` +
        `aria-label="${day.date}: ${day.contributionCount} contributions"/>`
      );
    });
  });

  const wrap = el('heatmap-wrap');
  wrap.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution heatmap">${rects.join('')}</svg>`;

  const tip = el('heatmap-tooltip');
  const showTip = (e) => {
    const t = e.target;
    if (t.tagName !== 'rect') return;
    tip.textContent = `${t.dataset.date} — ${t.dataset.count} contributions`;
    tip.classList.remove('hidden');
    const r = t.getBoundingClientRect();
    tip.style.left = `${Math.min(window.innerWidth - 220, r.left)}px`;
    tip.style.top = `${Math.max(8, r.top - 32)}px`;
  };
  const hideTip = () => tip.classList.add('hidden');
  wrap.addEventListener('mouseover', showTip);
  wrap.addEventListener('focusin', showTip);
  wrap.addEventListener('mouseout', hideTip);
  wrap.addEventListener('focusout', hideTip);
}

function renderLanguages() {
  const langs = state.langMode === 'bytes'
    ? (state.data.languages?.byBytes || [])
    : (state.data.languages?.byRepos || []);
  const maxPct = Math.max(1, ...langs.map((l) => l.pct || 0));
  el('lang-wrap').innerHTML = langs.slice(0, 7).map((l) => `
    <div class="bar-row">
      <span>${l.name}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${((l.pct || 0) / maxPct) * 100}%;background:${l.color || 'var(--accent)'}"></div></div>
      <span class="muted">${l.pct}%</span>
    </div>
  `).join('');
}

function renderRhythm() {
  const peakDay = state.data.weekday?.peak || 'N/A';
  const peakHr = state.data.hourly?.peakWindow || 'N/A';
  el('rhythm-meta').textContent = `Peak day: ${peakDay} · Peak hours: ${peakHr}`;
  const hrs = state.data.hourly?.bins || [];
  const max = Math.max(1, ...hrs.map((b) => b.count || 0));
  el('rhythm-wrap').innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:3px;height:110px;padding-top:12px;">
      ${hrs.map((b) => {
        const h = Math.max(4, Math.round(((b.count || 0) / max) * 90));
        return `<div title="${String(b.hour).padStart(2, '0')}:00 IST — ${b.count} commits" style="flex:1;height:${h}px;background:var(--accent);opacity:${b.count ? 0.85 : 0.2};border-radius:3px 3px 0 0;"></div>`;
      }).join('')}
    </div>
    <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--tert);margin-top:4px;">
      <span>00h</span><span>06h</span><span>12h</span><span>18h</span><span>23h</span>
    </div>
  `;
}

function renderTimeline() {
  const repos = (state.data.repos || []).slice(0, 10);
  if (!repos.length) {
    el('timeline-wrap').innerHTML = '<p class="muted">No public repositories.</p>';
    return;
  }
  const minT = Math.min(...repos.map((r) => Date.parse(r.createdAt)));
  const maxT = Math.max(Date.now(), ...repos.map((r) => Date.parse(r.pushedAt)));
  const span = Math.max(1, maxT - minT);

  el('timeline-wrap').innerHTML = repos.map((r) => {
    const left = ((Date.parse(r.createdAt) - minT) / span) * 100;
    const width = Math.max(2, ((Date.parse(r.pushedAt) - Date.parse(r.createdAt)) / span) * 100);
    return `
      <div class="bar-row" style="grid-template-columns:180px 1fr;">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.name}</span>
        <div class="bar-track" style="position:relative;">
          <div title="${r.name}: ${r.createdAt.slice(0, 10)} → ${r.pushedAt.slice(0, 10)}" style="position:absolute;left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;height:100%;background:var(--accent);border-radius:999px;"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderRepos() {
  const q = state.repoQuery.trim().toLowerCase();
  const rows = (state.data.repos || [])
    .filter((r) => !q || r.name.toLowerCase().includes(q) || (r.primaryLanguage?.name || '').toLowerCase().includes(q))
    .map((r) => ({ ...r, lang: r.primaryLanguage?.name || '—', c90: r.commits90 ?? 0 }));

  rows.sort((a, b) => {
    const dir = state.sortDir === 'asc' ? 1 : -1;
    if (state.sortKey === 'stars') return (a.stars - b.stars) * dir;
    if (state.sortKey === 'commits90') return (a.c90 - b.c90) * dir;
    if (state.sortKey === 'pushedAt') return (Date.parse(a.pushedAt) - Date.parse(b.pushedAt)) * dir;
    if (state.sortKey === 'language') return a.lang.localeCompare(b.lang) * dir;
    return a.name.localeCompare(b.name) * dir;
  });

  el('repo-tbody').innerHTML = rows.slice(0, 25).map((r) => `
    <tr>
      <td><a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.name}</a></td>
      <td>${r.lang}</td>
      <td>${r.stars}</td>
      <td>${r.c90}</td>
      <td class="muted">${r.pushedAt.slice(0, 10)}</td>
    </tr>
  `).join('');
}

function renderCommits() {
  const commits = state.data.history?.latestCommits || [];
  const select = el('commit-repo-filter');
  const repos = [...new Set(commits.map((c) => c.repo))];
  if (select.options.length === 1) {
    repos.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      select.appendChild(opt);
    });
  }
  const filtered = state.commitRepo === 'all' ? commits : commits.filter((c) => c.repo === state.commitRepo);
  el('commit-list').innerHTML = filtered.length
    ? filtered.map((c) => `
        <li>
          <a class="sha" href="${c.url}" target="_blank" rel="noopener noreferrer">${c.oid.slice(0, 7)}</a>
          <span class="chip">${c.repo}</span>
          <span>${c.messageHeadline}</span>
          <span class="muted" style="margin-left:auto;">${fmtRelTime(c.committedDate)}</span>
        </li>
      `).join('')
    : '<li class="muted">No public commits in this filter.</li>';
}

function renderAll() {
  const synced = state.data.meta?.syncedAt ? fmtRelTime(state.data.meta.syncedAt) : 'recently';
  el('sync-text').textContent = `Live · synced ${synced}`;
  renderKpis();
  renderHeatmap();
  renderLanguages();
  renderRhythm();
  renderTimeline();
  renderRepos();
  renderCommits();
}

document.querySelectorAll('[data-range]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-range]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.range = btn.dataset.range;
    if (state.data) renderKpis();
  });
});

document.querySelectorAll('[data-lang-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-lang-mode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.langMode = btn.dataset.langMode;
    if (state.data) renderLanguages();
  });
});

document.querySelectorAll('[data-sort]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.sort;
    state.sortDir = state.sortKey === k && state.sortDir === 'desc' ? 'asc' : 'desc';
    state.sortKey = k;
    if (state.data) renderRepos();
  });
});

el('repo-search').addEventListener('input', (e) => {
  state.repoQuery = e.target.value;
  if (state.data) renderRepos();
});

el('commit-repo-filter').addEventListener('change', (e) => {
  state.commitRepo = e.target.value;
  if (state.data) renderCommits();
});

loadData();
setInterval(loadData, 5 * 60 * 1000);
