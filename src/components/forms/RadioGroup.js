function RadioGroup({ label, helperText, error, options = [], value, onChange, name }) {
  return (
    <div>
      {label ? <p className="mb-2 block text-sm font-semibold text-text-primary">{label}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-sm shadow-insetSoft transition hover:border-brand-300"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="h-4 w-4 border-border text-brand-600 focus:ring-brand-500"
            />
            <span className="font-medium text-text-primary">{option.label}</span>
          </label>
        ))}
      </div>
      {helperText ? <p className="mt-2 text-sm text-text-muted">{helperText}</p> : null}
      {error ? <p className="mt-2 text-sm font-medium text-danger">{error}</p> : null}
    </div>
  );
}

export default RadioGroup;
