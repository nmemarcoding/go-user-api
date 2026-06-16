import { classNames } from '../../utils/classNames';

function Textarea({ id, label, helperText, error, className = '', ...props }) {
  return (
    <div>
      {label ? (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold text-text-primary">
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        className={classNames(
          'block w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary shadow-insetSoft transition placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-surfaceMuted',
          error && 'border-danger focus:border-danger focus:ring-red-200',
          className
        )}
        {...props}
      />
      {helperText ? <p className="mt-2 text-sm text-text-muted">{helperText}</p> : null}
      {error ? <p className="mt-2 text-sm font-medium text-danger">{error}</p> : null}
    </div>
  );
}

export default Textarea;
