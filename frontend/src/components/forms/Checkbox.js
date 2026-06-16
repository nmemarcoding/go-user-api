import { classNames } from '../../utils/classNames';

function Checkbox({ id, label, helperText, error, className = '', ...props }) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className={classNames(
            'mt-1 h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500',
            className
          )}
          {...props}
        />
        <span>
          {label ? <span className="block text-sm font-semibold text-text-primary">{label}</span> : null}
          {helperText ? <span className="mt-1 block text-sm text-text-muted">{helperText}</span> : null}
          {error ? <span className="mt-1 block text-sm font-medium text-danger">{error}</span> : null}
        </span>
      </label>
    </div>
  );
}

export default Checkbox;
