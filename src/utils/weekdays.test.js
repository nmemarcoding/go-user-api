import { WEEKDAY_OPTIONS, getWeekdayOptionById, getWeekdayShortLabel } from './weekdays';

describe('WEEKDAY_OPTIONS', () => {
  it('should have 7 weekday options', () => {
    expect(WEEKDAY_OPTIONS).toHaveLength(7);
  });

  it('should have correct structure for each weekday', () => {
    expect(WEEKDAY_OPTIONS[0]).toEqual({
      id: 1,
      code: 'mon',
      shortLabel: 'Mon',
      label: 'Monday',
    });
  });

  it('should include all days of the week', () => {
    const codes = WEEKDAY_OPTIONS.map((w) => w.code);
    expect(codes).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
  });
});

describe('getWeekdayOptionById', () => {
  it('should return weekday option by id', () => {
    const result = getWeekdayOptionById(1);
    expect(result).toEqual({
      id: 1,
      code: 'mon',
      shortLabel: 'Mon',
      label: 'Monday',
    });
  });

  it('should handle string id', () => {
    const result = getWeekdayOptionById('1');
    expect(result.code).toBe('mon');
  });

  it('should return null for invalid id', () => {
    expect(getWeekdayOptionById(8)).toBeNull();
    expect(getWeekdayOptionById(0)).toBeNull();
  });

  it('should handle all weekday ids', () => {
    for (let i = 1; i <= 7; i++) {
      expect(getWeekdayOptionById(i)).not.toBeNull();
    }
  });
});

describe('getWeekdayShortLabel', () => {
  it('should return short label for valid id', () => {
    expect(getWeekdayShortLabel(1)).toBe('Mon');
    expect(getWeekdayShortLabel(7)).toBe('Sun');
  });

  it('should handle string id', () => {
    expect(getWeekdayShortLabel('1')).toBe('Mon');
  });

  it('should return fallback for invalid id', () => {
    expect(getWeekdayShortLabel(8)).toBe('Day 8');
    expect(getWeekdayShortLabel(999)).toBe('Day 999');
  });

  it('should handle all valid weekday ids', () => {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    labels.forEach((label, index) => {
      expect(getWeekdayShortLabel(index + 1)).toBe(label);
    });
  });
});
