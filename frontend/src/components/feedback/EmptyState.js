import Button from '../ui/Button';

function EmptyState({
  title = 'Nothing to show yet',
  message = 'Once data is available, it will appear here.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="surface-card px-6 py-10 text-center" aria-live="polite">
      <p className="font-display text-xl font-semibold text-text-primary">{title}</p>
      <p className="mt-2 text-sm leading-6 text-text-secondary">{message}</p>
      {actionLabel && onAction ? (
        <div className="mt-5">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default EmptyState;
