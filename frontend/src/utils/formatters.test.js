import {
  parseTimestamp,
  formatNumber,
  formatWeight,
  formatSignedNumber,
  formatDate,
  formatShortDate,
  formatDateWithOffset,
  formatDateTime,
  formatDuration,
  formatDateForInput,
  formatCommaList,
  getLatestDateLabel,
} from './formatters';

describe('formatNumber', () => {
  it('should format numbers with default fraction digits', () => {
    expect(formatNumber(123.456)).toBe('123.5');
  });

  it('should format numbers with specified fraction digits', () => {
    expect(formatNumber(123.456, 2)).toBe('123.46');
  });

  it('should handle zero fraction digits', () => {
    expect(formatNumber(123.456, 0)).toBe('123');
  });

  it('should return dash for null', () => {
    expect(formatNumber(null)).toBe('—');
  });

  it('should return dash for undefined', () => {
    expect(formatNumber(undefined)).toBe('—');
  });

  it('should return dash for NaN', () => {
    expect(formatNumber(NaN)).toBe('—');
  });

  it('should format string numbers', () => {
    expect(formatNumber('123.456', 1)).toBe('123.5');
  });
});

describe('formatWeight', () => {
  it('should format weight with unit', () => {
    expect(formatWeight(85.5, 'kg')).toBe('85.5 kg');
  });

  it('should format weight without unit', () => {
    expect(formatWeight(85.5, '')).toBe('85.5');
  });

  it('should return dash for null weight', () => {
    expect(formatWeight(null, 'kg')).toBe('—');
  });

  it('should handle fraction digits', () => {
    expect(formatWeight(85.56, 'kg', 2)).toBe('85.56 kg');
  });
});

describe('formatSignedNumber', () => {
  it('should add plus sign to positive numbers', () => {
    expect(formatSignedNumber(5, 'kg')).toBe('+5 kg');
  });

  it('should add minus sign to negative numbers', () => {
    expect(formatSignedNumber(-5, 'kg')).toBe('-5 kg');
  });

  it('should handle zero', () => {
    expect(formatSignedNumber(0, 'kg')).toBe('0 kg');
  });

  it('should return dash for null', () => {
    expect(formatSignedNumber(null, 'kg')).toBe('—');
  });
});

describe('formatDate', () => {
  it('should format date correctly', () => {
    const result = formatDate('2024-04-26');
    expect(result).toContain('Apr');
    expect(result).toContain('26');
  });

  it('should handle date string', () => {
    const result = formatDate('2024-04-26');
    expect(result).toContain('Apr');
    expect(result).toContain('26');
  });

  it('should return dash for null', () => {
    expect(formatDate(null)).toBe('—');
  });

  it('should accept custom options', () => {
    const result = formatDate('2024-04-26', { weekday: 'long' });
    expect(result).toContain('Apr');
  });
});

describe('formatShortDate', () => {
  it('should format short date without year', () => {
    const result = formatShortDate('2024-04-26');
    expect(result).toContain('Apr');
    expect(result).toContain('26');
    expect(result).not.toContain('2024');
  });

  it('should return dash for null', () => {
    expect(formatShortDate(null)).toBe('—');
  });
});

describe('formatDateWithOffset', () => {
  it('should add days to date', () => {
    const result = formatDateWithOffset('2024-04-26', 5);
    expect(result).toContain('May');
    expect(result).toContain('1');
  });

  it('should subtract days from date', () => {
    const result = formatDateWithOffset('2024-04-26', -5);
    expect(result).toContain('Apr');
    expect(result).toContain('21');
  });

  it('should return dash for null', () => {
    expect(formatDateWithOffset(null, 5)).toBe('—');
  });
});

describe('formatDateTime', () => {
  it('should format date and time', () => {
    const result = formatDateTime('2024-04-26T14:30:00');
    expect(result).toContain('Apr');
    expect(result).toContain('26');
  });

  it('should return dash for null', () => {
    expect(formatDateTime(null)).toBe('—');
  });
});

describe('formatDuration', () => {
  it('should format seconds only', () => {
    expect(formatDuration(30)).toBe('30s');
  });

  it('should format minutes only', () => {
    expect(formatDuration(120)).toBe('2m');
  });

  it('should format minutes and seconds', () => {
    expect(formatDuration(150)).toBe('2m 30s');
  });

  it('should handle zero', () => {
    expect(formatDuration(0)).toBe('0s');
  });

  it('should return dash for null', () => {
    expect(formatDuration(null)).toBe('—');
  });

  it('should round seconds', () => {
    expect(formatDuration(30.6)).toBe('31s');
  });

  it('should handle negative values as zero', () => {
    expect(formatDuration(-10)).toBe('0s');
  });
});

describe('formatDateForInput', () => {
  it('should format date for input field', () => {
    const result = formatDateForInput('2024-04-26');
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('should return empty string for null', () => {
    expect(formatDateForInput(null)).toBe('');
  });

  it('should pad month and day with zeros', () => {
    expect(formatDateForInput('2024-01-05')).toBe('2024-01-05');
  });
});

describe('formatCommaList', () => {
  it('should join items with comma', () => {
    expect(formatCommaList(['apple', 'banana', 'orange'])).toBe('apple, banana, orange');
  });

  it('should filter out falsy values', () => {
    expect(formatCommaList(['apple', null, 'banana', false, 'orange'])).toBe(
      'apple, banana, orange'
    );
  });

  it('should return dash for empty array', () => {
    expect(formatCommaList([])).toBe('—');
  });

  it('should return dash for undefined', () => {
    expect(formatCommaList()).toBe('—');
  });

  it('should handle single item', () => {
    expect(formatCommaList(['apple'])).toBe('apple');
  });
});

describe('getLatestDateLabel', () => {
  it('should return label of latest date', () => {
    const items = [
      { recorded_on: '2024-04-20' },
      { recorded_on: '2024-04-26' },
      { recorded_on: '2024-04-23' },
    ];
    const result = getLatestDateLabel(items);
    expect(result).toContain('Apr 26');
  });

  it('should use custom field name', () => {
    const items = [
      { createdAt: '2024-04-20' },
      { createdAt: '2024-04-26' },
    ];
    const result = getLatestDateLabel(items, 'createdAt');
    expect(result).toContain('Apr 26');
  });

  it('should return dash for empty array', () => {
    expect(getLatestDateLabel([])).toBe('—');
  });

  it('should return dash for null', () => {
    expect(getLatestDateLabel(null)).toBe('—');
  });

  it('should skip items without date field', () => {
    const items = [
      { recorded_on: null },
      { recorded_on: '2024-04-26' },
    ];
    const result = getLatestDateLabel(items);
    expect(result).toContain('Apr 26');
  });
});

describe('parseTimestamp (UTC normalization)', () => {
  it('treats a timezone-less datetime as UTC', () => {
    const date = parseTimestamp('2026-06-16T02:00:00');
    expect(date.getUTCHours()).toBe(2);
    expect(date.toISOString()).toBe('2026-06-16T02:00:00.000Z');
  });

  it('treats a space-separated timestamp as UTC', () => {
    expect(parseTimestamp('2026-06-16 09:30:00').toISOString()).toBe('2026-06-16T09:30:00.000Z');
  });

  it('respects an explicit Z or offset', () => {
    expect(parseTimestamp('2026-06-16T02:00:00Z').toISOString()).toBe('2026-06-16T02:00:00.000Z');
    expect(parseTimestamp('2026-06-16T07:30:00+05:30').toISOString()).toBe('2026-06-16T02:00:00.000Z');
  });

  it('returns null for empty/invalid input', () => {
    expect(parseTimestamp('')).toBeNull();
    expect(parseTimestamp('nonsense')).toBeNull();
  });
});
