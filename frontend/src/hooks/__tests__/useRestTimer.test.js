import { act, renderHook } from '@testing-library/react';
import { useRestTimer } from '../useRestTimer';

const pointerEvent = (over = {}) => ({
  clientX: 100,
  clientY: 100,
  pointerId: 1,
  currentTarget: {
    getBoundingClientRect: () => ({ left: 10, top: 10, width: 80, height: 80 }),
    setPointerCapture: vi.fn(),
  },
  ...over,
});

describe('useRestTimer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('counts down and calls onRestComplete when it reaches zero', () => {
    const onRestComplete = vi.fn();
    const { result } = renderHook(() => useRestTimer({ onRestComplete }));

    act(() => {
      result.current.setRestTimer({ setId: 1, secondsLeft: 3, totalSeconds: 3, nextSetKey: 'next-set' });
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.restTimer.secondsLeft).toBe(2);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.restTimer).toBeNull();
    expect(onRestComplete).toHaveBeenCalledWith('next-set');
  });

  it('auto-expands the widget for the final 10 seconds', () => {
    const { result } = renderHook(() => useRestTimer({}));
    expect(result.current.restTimerMinimized).toBe(true);

    act(() => {
      result.current.setRestTimer({ setId: 9, secondsLeft: 8, totalSeconds: 60, nextSetKey: '' });
    });

    expect(result.current.restTimerMinimized).toBe(false);
  });

  it('tracks pointer drag to reposition the widget', () => {
    const { result } = renderHook(() => useRestTimer({}));

    act(() => {
      result.current.handleRestPointerDown(pointerEvent());
    });
    expect(result.current.restDragRef.current.dragging).toBe(true);

    act(() => {
      result.current.handleRestPointerMove(pointerEvent({ clientX: 220, clientY: 240 }));
    });
    expect(result.current.restDragRef.current.moved).toBe(true);
    expect(result.current.restTimerPos).not.toBeNull();

    act(() => {
      result.current.handleRestPointerUp();
    });
    expect(result.current.restDragRef.current.dragging).toBe(false);
  });

  it('ignores pointer movement below the drag threshold', () => {
    const { result } = renderHook(() => useRestTimer({}));
    act(() => {
      result.current.handleRestPointerDown(pointerEvent());
    });
    act(() => {
      result.current.handleRestPointerMove(pointerEvent({ clientX: 101, clientY: 101 }));
    });
    expect(result.current.restDragRef.current.moved).toBe(false);
    expect(result.current.restTimerPos).toBeNull();
  });
});
