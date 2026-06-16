import { createAdminNotification } from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiError';

export const createBroadcastSlice = (set) => ({
  broadcastNotification: null,
  broadcastLoading: false,
  broadcastError: null,

  createAdminNotification: async (notificationData) => {
    set({ broadcastLoading: true, broadcastError: null });
    try {
      const response = await createAdminNotification(notificationData);
      set({
        broadcastNotification: response.notification,
        broadcastLoading: false,
        broadcastError: null,
      });
      return response;
    } catch (error) {
      set({
        broadcastLoading: false,
        broadcastError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  resetBroadcastForm: () =>
    set({
      broadcastNotification: null,
      broadcastError: null,
    }),
});
