import useToastStore from '../toastStore';

describe('toastStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useToastStore.setState({ toasts: [] });
  });
  afterEach(() => vi.useRealTimers());

  it('addToast adds a toast and auto-removes after the duration', () => {
    const id = useToastStore.getState().addToast('success', 'Saved', 'Done', 5000);
    expect(useToastStore.getState().toasts).toHaveLength(1);
    expect(typeof id).toBe('number');

    vi.advanceTimersByTime(5000);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('addToast with duration 0 does not auto-remove', () => {
    useToastStore.getState().addToast('info', 'Sticky', '', 0);
    vi.advanceTimersByTime(10000);
    expect(useToastStore.getState().toasts).toHaveLength(1);
  });

  it('removeToast removes a specific toast', () => {
    const id = useToastStore.getState().addToast('info', 'A', '', 0);
    vi.advanceTimersByTime(1); // ensure the next toast gets a distinct Date.now() id
    useToastStore.getState().addToast('info', 'B', '', 0);
    useToastStore.getState().removeToast(id);
    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0].title).toBe('B');
  });

  it('clearToasts empties the list', () => {
    useToastStore.getState().addToast('info', 'A', '', 0);
    useToastStore.getState().clearToasts();
    expect(useToastStore.getState().toasts).toEqual([]);
  });
});
