// Self-calibrating correction for a backend that serializes its local-time
// timestamps as UTC ("...Z"). We learn the server's UTC offset at runtime by
// comparing the HTTP `Date` response header (true UTC "now") with a timestamp
// the server just generated (a fresh created_at/updated_at, which is "now" in
// the server's local clock). The difference is the offset to add to every
// backend timestamp. This auto-adapts if the server's timezone ever changes.

const STORAGE_KEY = 'server_utc_offset_minutes';
const MAX_OFFSET_MINUTES = 14 * 60; // sanity bound; also filters non-fresh timestamps

// Treat a timezone-less datetime as UTC (matches the backend's serialization).
const ensureUtc = (value) => {
  if (typeof value !== 'string') {
    return value;
  }
  const trimmed = value.trim();
  if (/([zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed)) {
    return trimmed;
  }
  const isoLike = trimmed.replace(' ', 'T');
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(isoLike) ? `${isoLike}Z` : trimmed;
};

// Returns the cached offset (minutes to ADD to backend timestamps) or null.
export const getServerOffsetMinutes = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

export const setServerOffsetMinutes = (minutes) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(minutes));
  } catch {
    /* ignore storage failures */
  }
};

// serverDateHeader: the response's HTTP `Date` header (true UTC now, RFC 1123).
// freshTimestamp: a timestamp the server just set (≈ now in its mislabeled-UTC
// format). Computes and caches the offset, snapping to 15 minutes and rejecting
// values that are too large to be a real timezone offset (which also rejects
// stale timestamps that aren't actually "now").
export const calibrateServerClock = (serverDateHeader, freshTimestamp) => {
  if (!serverDateHeader || !freshTimestamp) {
    return;
  }

  const trueNowMs = new Date(serverDateHeader).getTime();
  const buggyMs = new Date(ensureUtc(freshTimestamp)).getTime();
  if (!Number.isFinite(trueNowMs) || !Number.isFinite(buggyMs)) {
    return;
  }

  const offsetMinutes = Math.round((trueNowMs - buggyMs) / 60000 / 15) * 15;
  if (Math.abs(offsetMinutes) > MAX_OFFSET_MINUTES) {
    return;
  }

  setServerOffsetMinutes(offsetMinutes);
};
