/**
 * http.mjs — GitHub API HTTP client with strict allowlist (api.github.com only).
 */

const ALLOWED_HOSTS = new Set(['api.github.com']);

export function assertAllowedUrl(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    throw new Error(`Disallowed URL host: ${parsed.hostname} (only api.github.com is permitted)`);
  }
  return parsed;
}

export async function githubFetch(url, options = {}, { retries = 3, baseDelayMs = 600, fetchImpl = fetch } = {}) {
  assertAllowedUrl(url);
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchImpl(url, {
        ...options,
        headers: {
          'User-Agent': 'Akash-2615-Telemetry-V3',
          Accept: 'application/vnd.github+json',
          ...(options.headers || {}),
        },
      });
      if (res.status === 403 || res.status === 429 || res.status >= 500) {
        const text = await res.text().catch(() => '');
        if (attempt < retries) {
          const delay = baseDelayMs * Math.pow(2, attempt);
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        throw new Error(`GitHub API HTTP ${res.status}: ${text.slice(0, 240)}`);
      }
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`GitHub API HTTP ${res.status}: ${text.slice(0, 240)}`);
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries && !/Disallowed URL/.test(err.message)) {
        const delay = baseDelayMs * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export async function graphqlQuery(query, variables, token, rateTracker, opts = {}) {
  if (!token) throw new Error('GH_STATS_TOKEN is required for live GraphQL queries');
  const res = await githubFetch(
    'https://api.github.com/graphql',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    },
    opts
  );
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  if (rateTracker && json.data?.rateLimit) {
    rateTracker.record(json.data.rateLimit, opts.label || 'query');
  }
  return json.data;
}
