import { useEffect, useMemo, useState } from 'react';
import { getDriveImageCandidates, normalizeImageUrl } from '../../utils/images';

function RemoteImage({ src, alt = '', className = '', ...props }) {
  const candidates = useMemo(() => getDriveImageCandidates(src), [src]);
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [src]);

  if (!candidates.length) {
    return null;
  }

  const currentSrc = candidates[candidateIndex] || normalizeImageUrl(src);

  const handleError = () => {
    setCandidateIndex((currentIndex) => {
      const nextIndex = currentIndex + 1;
      return nextIndex < candidates.length ? nextIndex : currentIndex;
    });
  };

  return <img src={currentSrc} alt={alt} className={className} onError={handleError} referrerPolicy="no-referrer" loading="lazy" {...props} />;
}

export default RemoteImage;
