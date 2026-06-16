import { render, screen, fireEvent, act } from '@testing-library/react';
import { useRestTimer } from '../../hooks/useRestTimer';
import RestTimerWidget from './RestTimerWidget';

// Harness wires the real useRestTimer hook to the widget, mirroring WorkoutPage,
// so we exercise the actual expand/minimize click path.
function Harness() {
  const timer = useRestTimer({ onRestComplete: () => {} });
  return (
    <div>
      <button type="button" onClick={() => timer.setRestTimer({ setId: 1, secondsLeft: 60, totalSeconds: 60, nextSetKey: '' })}>
        start
      </button>
      <RestTimerWidget
        restTimer={timer.restTimer}
        restTimerMinimized={timer.restTimerMinimized}
        setRestTimerMinimized={timer.setRestTimerMinimized}
        restTimerPos={timer.restTimerPos}
        restWidgetRef={timer.restWidgetRef}
        restDragRef={timer.restDragRef}
        setRestTimer={timer.setRestTimer}
        handleRestPointerDown={timer.handleRestPointerDown}
        handleRestPointerMove={timer.handleRestPointerMove}
        handleRestPointerUp={timer.handleRestPointerUp}
        onSkipRest={() => timer.setRestTimer(null)}
      />
    </div>
  );
}

describe('RestTimerWidget expand / minimize', () => {
  it('expands the collapsed disc when tapped, and minimizes again', () => {
    render(<Harness />);
    act(() => {
      fireEvent.click(screen.getByText('start'));
    });

    // Starts collapsed: the expand button is shown.
    const expandBtn = screen.getByRole('button', { name: /expand rest timer/i });
    expect(expandBtn).toBeInTheDocument();

    // Tap the disc to maximize.
    fireEvent.click(expandBtn);

    expect(screen.getByRole('button', { name: /minimize rest timer/i })).toBeInTheDocument();

    // Minimize again.
    fireEvent.click(screen.getByRole('button', { name: /minimize rest timer/i }));
    expect(screen.getByRole('button', { name: /expand rest timer/i })).toBeInTheDocument();
  });

  it('expands on a tap even when the click is suppressed (pointer-capture case)', () => {
    render(<Harness />);
    act(() => {
      fireEvent.click(screen.getByText('start'));
    });

    const disc = screen.getByRole('button', { name: /expand rest timer/i }).parentElement;

    // A tap on a touch device with pointer capture: pointerdown + pointerup, but
    // the synthesized click may never reach the inner button.
    fireEvent.pointerDown(disc, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(disc, { pointerId: 1 });

    expect(screen.getByRole('button', { name: /minimize rest timer/i })).toBeInTheDocument();
  });

  it('does NOT expand if the disc was dragged (moved flag set)', () => {
    render(<Harness />);
    act(() => {
      fireEvent.click(screen.getByText('start'));
    });

    const expandBtn = screen.getByRole('button', { name: /expand rest timer/i });

    // Simulate a drag: pointer down, move > 4px, up — then the synthesized click.
    fireEvent.pointerDown(expandBtn.parentElement, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(expandBtn.parentElement, { clientX: 140, clientY: 140, pointerId: 1 });
    fireEvent.pointerUp(expandBtn.parentElement, { pointerId: 1 });
    fireEvent.click(expandBtn);

    // Still collapsed because it was a drag, not a tap.
    expect(screen.getByRole('button', { name: /expand rest timer/i })).toBeInTheDocument();
  });
});
