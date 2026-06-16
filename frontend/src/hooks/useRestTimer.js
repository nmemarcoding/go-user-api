import { useEffect, useRef, useState } from 'react';

// Encapsulates the floating rest-timer used during a workout session:
//  - countdown state and the self-correcting interval that drives it
//  - auto-expanding the collapsed disc for the final 10 seconds
//  - keeping the floating widget inside the viewport when it resizes
//  - pointer drag handlers so the user can park the widget anywhere
//
// `onRestComplete(nextSetKey)` fires when the countdown naturally reaches zero so
// the caller can highlight the next pending set.
export function useRestTimer({ onRestComplete } = {}) {
  const [restTimer, setRestTimer] = useState(null);
  const [restTimerMinimized, setRestTimerMinimized] = useState(true);
  const [restTimerPos, setRestTimerPos] = useState(null);

  const restTimerStartRef = useRef(null);
  const restTimerTotalRef = useRef(null);
  const restTimerSetIdRef = useRef(null);
  const restWidgetRef = useRef(null);
  const restAutoExpandedRef = useRef(null);
  const restDragRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    width: 0,
    height: 0,
  });

  const onRestCompleteRef = useRef(onRestComplete);
  onRestCompleteRef.current = onRestComplete;

  // Auto-expand the timer to the big circle for the final countdown so the user
  // notices rest is almost over. Only fires once per rest (keyed by set id).
  useEffect(() => {
    if (!restTimer) {
      restAutoExpandedRef.current = null;
      return;
    }
    if (
      restTimer.secondsLeft <= 10 &&
      restTimer.secondsLeft > 0 &&
      restAutoExpandedRef.current !== restTimer.setId
    ) {
      restAutoExpandedRef.current = restTimer.setId;
      setRestTimerMinimized(false);
    }
  }, [restTimer]);

  // Keep the floating timer inside the viewport when its size changes
  // (e.g. expanding the small disc near the right/bottom edge).
  useEffect(() => {
    if (!restTimerPos) {
      return;
    }
    const el = restWidgetRef.current;
    if (!el) {
      return;
    }
    const { width, height } = el.getBoundingClientRect();
    const margin = 8;
    const maxX = window.innerWidth - width - margin;
    const maxY = window.innerHeight - height - margin;
    setRestTimerPos((pos) => {
      if (!pos) {
        return pos;
      }
      const x = Math.min(Math.max(margin, pos.x), Math.max(margin, maxX));
      const y = Math.min(Math.max(margin, pos.y), Math.max(margin, maxY));
      if (x === pos.x && y === pos.y) {
        return pos;
      }
      return { x, y };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restTimerMinimized, restTimer]);

  // Drag handlers for the floating rest timer — let the user park it anywhere.
  const handleRestPointerDown = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    restDragRef.current = {
      dragging: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleRestPointerMove = (event) => {
    const drag = restDragRef.current;
    if (!drag.dragging) {
      return;
    }
    if (!drag.moved && Math.abs(event.clientX - drag.startX) < 4 && Math.abs(event.clientY - drag.startY) < 4) {
      return;
    }
    drag.moved = true;
    const margin = 8;
    const maxX = window.innerWidth - drag.width - margin;
    const maxY = window.innerHeight - drag.height - margin;
    const x = Math.min(Math.max(margin, event.clientX - drag.offsetX), Math.max(margin, maxX));
    const y = Math.min(Math.max(margin, event.clientY - drag.offsetY), Math.max(margin, maxY));
    setRestTimerPos({ x, y });
  };

  const handleRestPointerUp = () => {
    restDragRef.current.dragging = false;
  };

  // The countdown itself. Uses wall-clock timestamps (not naive decrements) so it
  // stays accurate even if the interval is throttled in the background.
  useEffect(() => {
    if (!restTimer?.secondsLeft && restTimer?.secondsLeft !== 0) {
      restTimerStartRef.current = null;
      restTimerTotalRef.current = null;
      restTimerSetIdRef.current = null;
      return undefined;
    }

    if (restTimer.secondsLeft <= 0) {
      restTimerStartRef.current = null;
      restTimerTotalRef.current = null;
      restTimerSetIdRef.current = null;
      setRestTimer(null);
      return undefined;
    }

    if (restTimerSetIdRef.current !== restTimer.setId) {
      restTimerStartRef.current = Date.now();
      restTimerTotalRef.current = restTimer.secondsLeft;
      restTimerSetIdRef.current = restTimer.setId;
    } else if (restTimerStartRef.current && restTimerTotalRef.current) {
      const elapsedMs = Date.now() - restTimerStartRef.current;
      const elapsedSeconds = Math.floor(elapsedMs / 1000);
      const expectedRemaining = restTimerTotalRef.current - elapsedSeconds;
      if (Math.abs(restTimer.secondsLeft - expectedRemaining) > 1) {
        restTimerTotalRef.current = restTimer.secondsLeft + elapsedSeconds;
      }
    }

    const timer = window.setInterval(() => {
      const startTime = restTimerStartRef.current;
      const totalSeconds = restTimerTotalRef.current;

      if (!startTime || !totalSeconds) {
        return;
      }

      const elapsedMs = Date.now() - startTime;
      const elapsedSeconds = Math.floor(elapsedMs / 1000);
      const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);

      if (remainingSeconds <= 0) {
        setRestTimer((current) => {
          if (current?.nextSetKey) {
            onRestCompleteRef.current?.(current.nextSetKey);
          }
          restTimerStartRef.current = null;
          restTimerTotalRef.current = null;
          return null;
        });
      } else {
        setRestTimer((current) => {
          if (!current) return null;
          return {
            ...current,
            secondsLeft: remainingSeconds,
          };
        });
      }
    }, 500);

    return () => {
      window.clearInterval(timer);
    };
  }, [restTimer]);

  return {
    restTimer,
    setRestTimer,
    restTimerMinimized,
    setRestTimerMinimized,
    restTimerPos,
    restWidgetRef,
    restDragRef,
    handleRestPointerDown,
    handleRestPointerMove,
    handleRestPointerUp,
  };
}
