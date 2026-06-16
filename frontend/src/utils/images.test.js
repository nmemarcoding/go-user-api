import {
  getDriveImageCandidates,
  getGoogleDriveFileId,
  getImageSrc,
  normalizeImageUrl,
} from './images';

describe('image utils', () => {
  it('normalizeImageUrl trims, unquotes and decodes ampersands', () => {
    expect(normalizeImageUrl('  "https://x.com/a.jpg"  ')).toBe('https://x.com/a.jpg');
    expect(normalizeImageUrl('https://x.com/a?b=1&amp;c=2')).toBe('https://x.com/a?b=1&c=2');
    expect(normalizeImageUrl('')).toBe('');
    expect(normalizeImageUrl(null)).toBe('');
  });

  it('getGoogleDriveFileId extracts ids from the various Drive URL shapes', () => {
    expect(getGoogleDriveFileId('https://drive.google.com/file/d/ABC123/view')).toBe('ABC123');
    expect(getGoogleDriveFileId('https://drive.google.com/open?id=XYZ')).toBe('XYZ');
    expect(getGoogleDriveFileId('https://drive.google.com/uc?export=view&id=QWE')).toBe('QWE');
    expect(getGoogleDriveFileId('https://example.com/a.jpg')).toBe('');
    expect(getGoogleDriveFileId('')).toBe('');
  });

  it('getDriveImageCandidates returns the url alone for non-Drive images', () => {
    expect(getDriveImageCandidates('https://example.com/a.jpg')).toEqual(['https://example.com/a.jpg']);
    expect(getDriveImageCandidates('')).toEqual([]);
  });

  it('getDriveImageCandidates expands Drive urls into multiple fallbacks', () => {
    const candidates = getDriveImageCandidates('https://drive.google.com/file/d/ABC123/view');
    expect(candidates.length).toBeGreaterThan(1);
    expect(candidates.some((c) => c.includes('ABC123'))).toBe(true);
  });

  it('getImageSrc returns the first candidate or empty string', () => {
    expect(getImageSrc('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(getImageSrc('')).toBe('');
  });
});
