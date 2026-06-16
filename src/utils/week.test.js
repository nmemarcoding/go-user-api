import { getCurrentWeekRange } from './week';

describe('getCurrentWeekRange', () => {
  it('returns the Sunday→Saturday range for a mid-week date', () => {
    // 2026-06-15 is a Monday.
    const range = getCurrentWeekRange(new Date('2026-06-15T10:00:00'));
    expect(range).toEqual({ startDate: '2026-06-14', endDate: '2026-06-20' });
  });

  it('keeps a Sunday as the start of its own week', () => {
    const range = getCurrentWeekRange(new Date('2026-06-14T23:00:00'));
    expect(range).toEqual({ startDate: '2026-06-14', endDate: '2026-06-20' });
  });

  it('keeps a Saturday as the end of its week', () => {
    const range = getCurrentWeekRange(new Date('2026-06-20T01:00:00'));
    expect(range).toEqual({ startDate: '2026-06-14', endDate: '2026-06-20' });
  });
});
