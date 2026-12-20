/**
 * time.mjs — Pure Asia/Kolkata (IST = UTC+05:30, no DST) date & window helpers.
 */

export const IST_OFFSET_MS = 330 * 60 * 1000; // +05:30
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toISTDate(dateOrIso) {
  const ms = typeof dateOrIso === 'string' || typeof dateOrIso === 'number'
    ? new Date(dateOrIso).getTime()
    : dateOrIso.getTime();
  return new Date(ms + IST_OFFSET_MS);
}

export function toISTDateStr(dateOrIso) {
  const d = toISTDate(dateOrIso);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toISTHour(iso) {
  return toISTDate(iso).getUTCHours();
}

export function formatISTSyncTime(dateOrIso) {
  const d = toISTDate(dateOrIso);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[d.getUTCMonth()];
  const yr = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `Synced ${day} ${mon} ${yr}, ${hh}:${mm} IST`;
}

export function parseDateStrUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDaysDateStr(dateStr, deltaDays) {
  const ms = parseDateStrUtc(dateStr) + deltaDays * 86400000;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function istDayStartIso(dateStr) {
  const utcMs = parseDateStrUtc(dateStr) - IST_OFFSET_MS;
  return new Date(utcMs).toISOString();
}

export function istDayEndIso(dateStr) {
  const utcMs = parseDateStrUtc(dateStr) + 86400000 - 1 - IST_OFFSET_MS;
  return new Date(utcMs).toISOString();
}

export function getWindowsIST(now = new Date()) {
  const todayIST = toISTDateStr(now);
  const last12mStart = addDaysDateStr(todayIST, -364);
  const prev12mEnd = addDaysDateStr(last12mStart, -1);
  const prev12mStart = addDaysDateStr(prev12mEnd, -364);
  const since90Start = addDaysDateStr(todayIST, -89);
  return {
    todayIST,
    last12m: { start: last12mStart, end: todayIST, fromIso: istDayStartIso(last12mStart), toIso: istDayEndIso(todayIST) },
    prev12m: { start: prev12mStart, end: prev12mEnd, fromIso: istDayStartIso(prev12mStart), toIso: istDayEndIso(prev12mEnd) },
    since90: { start: since90Start, fromIso: istDayStartIso(since90Start) },
  };
}

export function relativeTimeFrom(iso, now = new Date()) {
  const diffSec = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const mos = Math.floor(days / 30);
  if (mos < 12) return `${mos}mo ago`;
  return `${Math.floor(mos / 12)}y ago`;
}
