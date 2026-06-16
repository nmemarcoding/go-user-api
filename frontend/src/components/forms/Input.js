import { classNames } from '../../utils/classNames';

function FieldShell({ id, label, labelClassName = "text-sm", helperText, error, children }) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      {label ? (
        <label htmlFor={id} className={`mb-1 sm:mb-2 block font-semibold text-text-primary ${labelClassName}`}>
          {label}
        </label>
      ) : null}
      {children}
      {helperText ? (
        <p id={helperId} className="mt-2 text-sm text-text-muted">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Input({
  id,
  label,
  helperText,
  error,
  className = '',
  ...props
}) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <FieldShell id={id} label={label} labelClassName="text-xs sm:text-sm" helperText={helperText} error={error}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
        className={classNames(
          'block w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary shadow-insetSoft transition placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-surfaceMuted',
          error && 'border-danger focus:border-danger focus:ring-red-200',
          className
        )}
        {...props}
      />
    </FieldShell>
  );
}

export default Input;
