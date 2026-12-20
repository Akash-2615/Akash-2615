/**
 * cache.mjs — Incremental cache & publish decision helpers.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';

export function computeContentHash(statsJson) {
  const clone = structuredClone(statsJson);
  if (clone.meta) {
    delete clone.meta.syncedAt;
    delete clone.meta.syncedAtIST;
    delete clone.meta.durationMs;
    delete clone.meta.rateLimitRemaining;
    delete clone.meta.contentHash;
  }
  return crypto.createHash('sha256').update(JSON.stringify(clone)).digest('hex').slice(0, 16);
}

export function decidePublish({ prevStats, nextStats, now = new Date(), heartbeatHours = 6 }) {
  if (!nextStats || nextStats.meta?.sample || nextStats.meta?.status !== 'ok') {
    return { publish: false, reason: 'sample-or-invalid' };
  }
  const nextHash = computeContentHash(nextStats);
  if (!prevStats) {
    return { publish: true, reason: 'initial-publish', nextHash };
  }
  const prevHash = prevStats.meta?.contentHash || computeContentHash(prevStats);
  if (nextHash !== prevHash) {
    return { publish: true, reason: 'data-changed', nextHash };
  }
  const prevMs = Date.parse(prevStats.meta?.syncedAt || '');
  if (!Number.isNaN(prevMs)) {
    const ageHours = (now.getTime() - prevMs) / 3600000;
    if (ageHours >= heartbeatHours) {
      return { publish: true, reason: 'heartbeat-expired', nextHash };
    }
  }
  return { publish: false, reason: 'unchanged-within-heartbeat', nextHash };
}

export function loadJsonSafe(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}
