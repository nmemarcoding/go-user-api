const DRIVE_FILE_ID_PATTERNS = [
  /drive\.google\.com\/file\/d\/([^/]+)\//i,
  /drive\.google\.com\/open\?id=([^&]+)/i,
  /drive\.google\.com\/uc\?(?:.*&)?id=([^&]+)/i,
  /drive\.usercontent\.google\.com\/download\?(?:.*&)?id=([^&]+)/i,
];

export const normalizeImageUrl = (url) => {
  const rawUrl = String(url || '').trim();
  if (!rawUrl) {
    return '';
  }

  const unquoted = rawUrl.replace(/^["']+|["']+$/g, '');
  return unquoted.replace(/&amp;/g, '&');
};

export const getDriveImageCandidates = (url) => {
  const normalizedUrl = normalizeImageUrl(url);
  if (!normalizedUrl) {
    return [];
  }

  const candidates = [normalizedUrl];
  const driveFileId = getGoogleDriveFileId(normalizedUrl);

  if (driveFileId) {
    candidates.push(`https://drive.google.com/uc?export=view&id=${encodeURIComponent(driveFileId)}`);
    candidates.push(`https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveFileId)}`);
    candidates.push(`https://drive.google.com/thumbnail?id=${encodeURIComponent(driveFileId)}&sz=w1600`);
    candidates.push(`https://lh3.googleusercontent.com/d/${encodeURIComponent(driveFileId)}=w1600`);
    candidates.push(`https://lh3.googleusercontent.com/d/${encodeURIComponent(driveFileId)}=s1600`);
  }

  return Array.from(new Set(candidates));
};

export const getImageSrc = (url) => {
  const candidates = getDriveImageCandidates(url);
  if (!candidates.length) {
    return '';
  }
  return candidates[0];
};

export const getGoogleDriveFileId = (url) => {
  const rawUrl = normalizeImageUrl(url);
  if (!rawUrl) {
    return '';
  }

  try {
    const parsed = new URL(rawUrl);
    const searchId = parsed.searchParams.get('id');
    if (searchId) {
      return searchId;
    }

    const pathname = parsed.pathname || '';
    for (const pattern of DRIVE_FILE_ID_PATTERNS) {
      const match = pathname.match(pattern) || rawUrl.match(pattern);
      if (match?.[1]) {
        return match[1];
      }
    }
  } catch {
    for (const pattern of DRIVE_FILE_ID_PATTERNS) {
      const match = rawUrl.match(pattern);
      if (match?.[1]) {
        return match[1];
      }
    }
  }

  return '';
};
