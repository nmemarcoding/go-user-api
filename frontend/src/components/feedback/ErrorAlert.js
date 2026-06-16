import Button from '../ui/Button';

function ErrorAlert({ title = 'Something went wrong', description, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-red-900 shadow-sm" role="alert" aria-live="assertive">
      <p className="text-sm font-bold">{title}</p>
      {description ? <p className="mt-1 text-sm leading-6 text-red-800">{description}</p> : null}
      {onRetry ? (
        <div className="mt-4">
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default ErrorAlert;
