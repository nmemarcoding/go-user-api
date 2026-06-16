function Toast({ tone = 'success', title, message }) {
  const toneClasses = {
    success: 'border-green-200 bg-green-50 text-green-800',
    error: 'border-red-200 bg-red-50 text-red-800',
    info: 'border-blue-200 bg-blue-50 text-blue-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
  };

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${toneClasses[tone]}`} role="status" aria-live="polite" aria-atomic="true">
      {title ? <p className="font-semibold">{title}</p> : null}
      {message ? <p className="mt-1 leading-6">{message}</p> : null}
    </div>
  );
}

export default Toast;
