import { getServerOffsetMinutes } from './serverClock';

// The API returns timestamps in UTC but sometimes without a timezone designator
// (no trailing "Z" or "+HH:MM" offset). Plain `new Date("2026-06-16T02:00:00")`
// parses such strings as *local* time, so events end up shifted by the viewer's
// UTC offset. Append "Z" to timezone-less datetimes so they're parsed as UTC.
const normalizeTimestamp = (value) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  const hasTimeZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed);
  if (hasTimeZone) {
    return trimmed;
  }

  const isoLike = trimmed.replace(' ', 'T');
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(isoLike)) {
    return `${isoLike}Z`;
  }

  return trimmed;
};

const parseDateValue = (value) => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'string') {
    const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      const localDate = new Date(Number(year), Number(month) - 1, Number(day));
      return Number.isNaN(localDate.getTime()) ? null : localDate;
    }
  }

  const parsedDate = new Date(normalizeTimestamp(value));
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

// WORKAROUND for a backend that stores timestamps in the database server's local
// time but serializes them as UTC ("...Z"). Set VITE_API_SERVER_TZ to that
// server's IANA timezone (e.g. "America/Los_Angeles") and we reinterpret the
// wall-clock components in that zone to recover the true instant. Leave it unset
// to disable (no change). The proper fix is on the backend (store/serialize UTC).
const SERVER_TZ =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_SERVER_TZ) || '';

const reinterpretWallClockInZone = (date, timeZone) => {
  // `date`'s UTC fields equal the server's wall-clock components (because the
  // value came in tagged as UTC). Find that zone's offset for those components
  // and shift the instant accordingly. Handles DST automatically.
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = Object.fromEntries(
    dtf
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)])
  );
  const zoneWallAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  const offsetMs = zoneWallAsUtc - date.getTime();
  return new Date(date.getTime() - offsetMs);
};

// Shared UTC-aware timestamp parser. Returns a Date or null.
// Correction priority: (1) the runtime-calibrated server offset (auto-adapts if
// the server's timezone changes), then (2) the configured VITE_API_SERVER_TZ
// zone, then (3) no correction.
export const parseTimestamp = (value) => {
  const date = parseDateValue(value);
  if (!date) {
    return null;
  }

  const offsetMinutes = getServerOffsetMinutes();
  if (offsetMinutes !== null) {
    return offsetMinutes === 0 ? date : new Date(date.getTime() + offsetMinutes * 60000);
  }

  if (SERVER_TZ) {
    try {
      return reinterpretWallClockInZone(date, SERVER_TZ);
    } catch {
      return date;
    }
  }

  return date;
};

export const formatNumber = (value, fractionDigits = 1) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits > 0 ? 0 : 0,
  }).format(Number(value));
};

export const formatWeight = (value, unit, fractionDigits = 1) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  return `${formatNumber(value, fractionDigits)} ${unit || ''}`.trim();
};

export const formatSignedNumber = (value, unit, fractionDigits = 1) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  const sign = Number(value) > 0 ? '+' : '';
  return `${sign}${formatNumber(value, fractionDigits)} ${unit || ''}`.trim();
};

export const formatDate = (value, options = {}) => {
  const date = parseDateValue(value);
  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  }).format(date);
};

export const formatShortDate = (value) => {
  const date = parseDateValue(value);
  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const formatDateWithOffset = (value, days = 0, options = {}) => {
  const date = parseDateValue(value);
  if (!date) {
    return '—';
  }

  const shiftedDate = new Date(date);
  shiftedDate.setUTCDate(shiftedDate.getUTCDate() + days);

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(shiftedDate);
};

export const formatDateTime = (value) => {
  const date = parseDateValue(value);
  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined || Number.isNaN(Number(seconds))) {
    return '—';
  }

  const total = Math.max(0, Math.round(Number(seconds)));
  const minutes = Math.floor(total / 60);
  const remainderSeconds = total % 60;

  if (minutes === 0) {
    return `${remainderSeconds}s`;
  }

  if (remainderSeconds === 0) {
    return `${minutes}m`;
  }

  return `${minutes}m ${remainderSeconds}s`;
};

export const formatDateForInput = (value = new Date()) => {
  const date = parseDateValue(value);
  if (!date) {
    return '';
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatCommaList = (items = []) => {
  const filtered = items.filter(Boolean);
  if (filtered.length === 0) {
    return '—';
  }

  return filtered.join(', ');
};

export const getLatestDateLabel = (items = [], field = 'recorded_on') => {
  if (!Array.isArray(items) || items.length === 0) {
    return '—';
  }

  const latest = [...items]
    .filter((item) => item?.[field])
    .sort((a, b) => {
      const right = parseDateValue(b[field]);
      const left = parseDateValue(a[field]);
      return (right?.getTime() || 0) - (left?.getTime() || 0);
    })[0];

  return latest ? formatShortDate(latest[field]) : '—';
};
