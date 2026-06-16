// Floating, draggable rest-timer overlay. Presentational: all timer state and
// pointer handlers come from `useRestTimer` via props. Renders nothing when there
// is no active rest timer.
function RestTimerWidget({
  restTimer,
  restTimerMinimized,
  setRestTimerMinimized,
  restTimerPos,
  restWidgetRef,
  restDragRef,
  setRestTimer,
  onSkipRest,
  handleRestPointerDown,
  handleRestPointerMove,
  handleRestPointerUp,
}) {
  if (!restTimer) {
    return null;
  }

  return (
    <div
      ref={restWidgetRef}
      className="fixed z-50 touch-none select-none"
      style={
        restTimerPos
          ? { left: restTimerPos.x, top: restTimerPos.y }
          : { left: '50%', top: 12, transform: 'translateX(-50%)' }
      }
      onPointerDown={handleRestPointerDown}
      onPointerMove={handleRestPointerMove}
      onPointerUp={(event) => {
        handleRestPointerUp(event);
        // Expand on a genuine tap (not a drag). We do this on pointerup rather
        // than relying on the disc's onClick because, while the container holds
        // the pointer capture used for dragging, touch devices may dispatch the
        // synthesized click to the container instead of the inner button.
        if (restTimerMinimized && !restDragRef.current.moved) {
          setRestTimerMinimized(false);
        }
      }}
      onPointerCancel={handleRestPointerUp}
    >
      {restTimerMinimized ? (
        /* Collapsed disc — circular badge. Drag to move, tap to expand. */
        <button
          type="button"
          onClick={() => {
            if (restDragRef.current.moved) {
              return;
            }
            setRestTimerMinimized(false);
          }}
          className="relative flex h-20 w-20 cursor-grab items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-brand-400 to-brand-500 text-navy shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/5 active:cursor-grabbing"
          aria-label="Expand rest timer"
        >
          {/* Circular countdown ring traces the disc edge */}
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="none" strokeWidth="2.5" className="stroke-navy/15" />
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="stroke-navy transition-[stroke-dashoffset] duration-500 ease-linear"
              strokeDasharray={2 * Math.PI * 18}
              strokeDashoffset={
                2 *
                Math.PI *
                18 *
                (1 -
                  (restTimer.totalSeconds
                    ? Math.max(0, Math.min(1, restTimer.secondsLeft / restTimer.totalSeconds))
                    : 0))
              }
            />
          </svg>
          <span
            className={`text-xl font-black tabular-nums leading-none ${
              restTimer.secondsLeft <= 10 ? 'animate-countPulse text-danger' : ''
            }`}
          >
            {Math.floor(restTimer.secondsLeft / 60)}:
            {String(restTimer.secondsLeft % 60).padStart(2, '0')}
          </span>
        </button>
      ) : (
        /* Circular floating timer — the whole popup is a disc. Drag to move, no backdrop. */
        <div className="relative flex h-72 w-72 max-w-[calc(100vw-1.5rem)] cursor-grab items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-brand-400 to-brand-500 text-navy shadow-[0_18px_44px_-12px_rgba(0,0,0,0.5)] ring-1 ring-black/5 active:cursor-grabbing">
          {/* Progress ring traces the disc edge */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" fill="none" strokeWidth="2" className="stroke-navy/15" />
            <circle
              cx="20"
              cy="20"
              r="18.5"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-navy transition-[stroke-dashoffset] duration-500 ease-linear"
              strokeDasharray={2 * Math.PI * 18.5}
              strokeDashoffset={
                2 *
                Math.PI *
                18.5 *
                (1 -
                  (restTimer.totalSeconds
                    ? Math.max(0, Math.min(1, restTimer.secondsLeft / restTimer.totalSeconds))
                    : 0))
              }
            />
          </svg>

          {/* Minimize button */}
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => setRestTimerMinimized(true)}
            className="absolute left-1/2 top-7 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-navy/10 text-lg font-black leading-none text-navy/70 transition-colors hover:bg-navy/20"
            aria-label="Minimize rest timer"
          >
            –
          </button>

          {/* Center content */}
          <div className="flex flex-col items-center leading-none">
            <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-navy/60">Resting</span>
            <span
              className={`mt-2 text-6xl font-black tabular-nums leading-none ${
                restTimer.secondsLeft <= 10 ? 'animate-countPulse text-danger' : ''
              }`}
            >
              {Math.floor(restTimer.secondsLeft / 60)}:
              {String(restTimer.secondsLeft % 60).padStart(2, '0')}
            </span>

            {/* Adjust controls */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() =>
                  setRestTimer((current) =>
                    current ? { ...current, secondsLeft: Math.max(0, current.secondsLeft - 5) } : null
                  )
                }
                className="flex h-9 w-12 items-center justify-center rounded-full bg-navy/10 text-xs font-black text-navy transition-colors hover:bg-navy/20"
                aria-label="Decrease rest timer by 5 seconds"
              >
                −5s
              </button>
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() =>
                  setRestTimer((current) =>
                    current
                      ? {
                          ...current,
                          secondsLeft: current.secondsLeft + 5,
                          totalSeconds: Math.max(current.totalSeconds || 0, current.secondsLeft + 5),
                        }
                      : null
                  )
                }
                className="flex h-9 w-12 items-center justify-center rounded-full bg-navy/10 text-xs font-black text-navy transition-colors hover:bg-navy/20"
                aria-label="Increase rest timer by 5 seconds"
              >
                +5s
              </button>
            </div>
          </div>

          {/* Skip rest pinned near the bottom of the disc */}
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onSkipRest}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-navy px-5 py-2 text-[0.6rem] font-black uppercase tracking-[0.2em] text-brand-400 transition-opacity hover:opacity-90"
          >
            Skip rest
          </button>
        </div>
      )}
    </div>
  );
}

export default RestTimerWidget;
