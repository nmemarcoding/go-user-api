import { classNames } from '../../utils/classNames';

function Select({ id, label, labelClassName = "text-sm", helperText, error, className = '', children, ...props }) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      {label ? (
        <label htmlFor={id} className={`mb-1 sm:mb-2 block font-semibold text-text-primary ${labelClassName}`}>
          {label}
        </label>
      ) : null}
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
        className={classNames(
          'block w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary shadow-insetSoft transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-surfaceMuted',
          error && 'border-danger focus:border-danger focus:ring-red-200',
          className
        )}
        {...props}
      >
        {children}
      </select>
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

export default Select;
