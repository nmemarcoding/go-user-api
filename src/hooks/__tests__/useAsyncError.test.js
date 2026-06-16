import { renderHook } from '@testing-library/react';
import useToastStore from '../../store/toastStore';
import useAsyncError from '../useAsyncError';

describe('useAsyncError', () => {
  let addToastSpy;

  beforeEach(() => {
    addToastSpy = vi.spyOn(useToastStore.getState(), 'addToast').mockImplementation(() => {});
  });

  afterEach(() => addToastSpy.mockRestore());

  it('uses the response message and status in the title', () => {
    const { result } = renderHook(() => useAsyncError());
    result.current({ response: { status: 404, data: { message: 'Not found' } } });
    expect(addToastSpy).toHaveBeenCalledWith('error', 'Error 404', 'Not found');
  });

  it('falls back to the error message and a generic title', () => {
    const { result } = renderHook(() => useAsyncError());
    result.current(new Error('Boom'));
    expect(addToastSpy).toHaveBeenCalledWith('error', 'Error', 'Boom');
  });

  it('uses the provided default message when nothing else is available', () => {
    const { result } = renderHook(() => useAsyncError());
    result.current({}, 'Custom default');
    expect(addToastSpy).toHaveBeenCalledWith('error', 'Error', 'Custom default');
  });
});
