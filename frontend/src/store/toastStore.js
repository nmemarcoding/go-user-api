import { create } from 'zustand';

const useToastStore = create((set) => ({
  toasts: [],

  addToast: (tone = 'info', title = '', message = '', duration = 5000) => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, tone, title, message }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }));
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

export default useToastStore;
