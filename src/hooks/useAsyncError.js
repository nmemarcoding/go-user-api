import { useCallback } from 'react';
import useToastStore from '../store/toastStore';

function useAsyncError() {
  const addToast = useToastStore((state) => state.addToast);

  const handleError = useCallback(
    (error, defaultMessage = 'An error occurred') => {
      const message =
        error?.response?.data?.message || error?.message || defaultMessage;
      const title = error?.response?.status ? `Error ${error.response.status}` : 'Error';
      addToast('error', title, message);
    },
    [addToast]
  );

  return handleError;
}

export default useAsyncError;
