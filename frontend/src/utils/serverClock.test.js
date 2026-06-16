import { calibrateServerClock, getServerOffsetMinutes, setServerOffsetMinutes } from './serverClock';
import { parseTimestamp } from './formatters';

describe('serverClock', () => {
  beforeEach(() => localStorage.clear());

  it('returns null when uncalibrated', () => {
    expect(getServerOffsetMinutes()).toBeNull();
  });

  it('learns the offset from a true-UTC Date header and a fresh server timestamp', () => {
    // Server is UTC-7: true now is 16:00Z, but it wrote local 09:00 tagged as Z.
    calibrateServerClock('Mon, 16 Jun 2026 16:00:00 GMT', '2026-06-16T09:00:00Z');
    expect(getServerOffsetMinutes()).toBe(420); // +7h
  });

  it('snaps to 15 minutes and treats a naive timestamp as UTC', () => {
    calibrateServerClock('Mon, 16 Jun 2026 16:00:00 GMT', '2026-06-16 09:00:00');
    expect(getServerOffsetMinutes()).toBe(420);
  });

  it('rejects implausibly large offsets (filters non-fresh timestamps)', () => {
    calibrateServerClock('Mon, 16 Jun 2026 16:00:00 GMT', '2026-06-10T09:00:00Z');
    expect(getServerOffsetMinutes()).toBeNull();
  });

  it('ignores missing inputs', () => {
    calibrateServerClock('', '2026-06-16T09:00:00Z');
    calibrateServerClock('Mon, 16 Jun 2026 16:00:00 GMT', '');
    expect(getServerOffsetMinutes()).toBeNull();
  });

  it('parseTimestamp applies the calibrated offset', () => {
    setServerOffsetMinutes(420);
    expect(parseTimestamp('2026-06-16T09:00:00Z').toISOString()).toBe('2026-06-16T16:00:00.000Z');
  });

  it('parseTimestamp leaves timestamps unchanged at offset 0', () => {
    setServerOffsetMinutes(0);
    expect(parseTimestamp('2026-06-16T09:00:00Z').toISOString()).toBe('2026-06-16T09:00:00.000Z');
  });
});
