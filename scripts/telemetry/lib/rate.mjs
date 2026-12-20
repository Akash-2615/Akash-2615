/**
 * rate.mjs — GraphQL rate-limit tracker and budget guard.
 */

export function createRateTracker({ minRemaining = 50, log = console.log } = {}) {
  const entries = [];
  let lastRemaining = 5000;

  return {
    record(rateLimit, label = 'query') {
      if (!rateLimit) return;
      const { cost = 0, remaining = lastRemaining, resetAt = '' } = rateLimit;
      lastRemaining = remaining;
      entries.push({ label, cost, remaining, resetAt });
      log(`[rate] ${label}: cost=${cost} remaining=${remaining} resetAt=${resetAt}`);
      if (remaining < minRemaining) {
        throw new Error(`Rate limit budget guard triggered: remaining=${remaining} < ${minRemaining}`);
      }
    },
    get remaining() {
      return lastRemaining;
    },
    get history() {
      return entries.slice();
    },
  };
}
