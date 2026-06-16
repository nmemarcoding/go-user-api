function Loader({ label = 'Loading', fullScreen = false }) {
  const containerClass = fullScreen
    ? 'flex min-h-screen items-center justify-center bg-background px-4'
    : 'flex items-center gap-3';

  return (
    <div className={containerClass} role="status" aria-live="polite" aria-busy="true">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      <span className="text-sm font-medium text-text-secondary">{label}</span>
    </div>
  );
}

export default Loader;
