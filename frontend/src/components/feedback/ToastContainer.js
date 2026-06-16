import Toast from './Toast';
import useToastStore from '../../store/toastStore';

function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  return (
    <div className="fixed bottom-0 right-0 z-50 space-y-3 p-4 sm:p-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start justify-between gap-3 max-w-sm animate-slide-up"
        >
          <Toast tone={toast.tone} title={toast.title} message={toast.message} />
          <button
            onClick={() => removeToast(toast.id)}
            className="mt-1 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
