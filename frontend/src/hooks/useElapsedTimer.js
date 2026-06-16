import { useEffect, useState } from 'react';

// Tracks the number of whole seconds elapsed since `startedAt` (an ISO string or
// timestamp). Ticks once per second and resets when `startedAt` changes. Returns
// 0 while there is no start time.
export function useElapsedTimer(startedAt) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      return undefined;
    }

    const startTime = new Date(startedAt).getTime();

    const tick = () => {
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  return elapsedSeconds;
}
