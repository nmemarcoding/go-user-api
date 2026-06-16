import { classNames } from '../../utils/classNames';

const variantStyles = {
  primary:
    'bg-brand-400 text-navy shadow-soft hover:bg-brand-500 focus-visible:ring-brand-400',
  secondary:
    'border border-border bg-surface text-text-primary shadow-soft hover:bg-surfaceMuted focus-visible:ring-brand-400',
  ghost:
    'bg-transparent text-text-primary hover:bg-surfaceMuted focus-visible:ring-brand-400',
  danger:
    'bg-danger text-white shadow-soft hover:bg-red-600 focus-visible:ring-danger',
};

function Button({
  children,
  as: Component = 'button',
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  iconOnly = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;
  const componentProps = {
    ...props,
    className: classNames(
      'inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60',
      fullWidth && 'w-full',
      iconOnly && 'aspect-square px-0',
      variantStyles[variant],
      className
    ),
  };

  return (
    <Component
      {...componentProps}
      {...(Component === 'button' ? { type, disabled: isDisabled } : { 'aria-disabled': isDisabled })}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      <span className={iconOnly ? 'sr-only' : ''}>{children}</span>
    </Component>
  );
}

export default Button;
