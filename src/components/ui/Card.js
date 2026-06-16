import { classNames } from '../../utils/classNames';

function Card({
  children,
  title,
  subtitle,
  action,
  className = '',
  contentClassName = '',
}) {
  return (
    <section className={classNames('surface-card overflow-hidden', className)}>
      {(title || subtitle || action) && (
        <div className="flex flex-col gap-4 border-b border-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6">
          <div className="min-w-0">
            {title ? (
              <h2 className="font-display text-lg font-semibold tracking-tight text-text-primary">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="w-full shrink-0 sm:w-auto">{action}</div> : null}
        </div>
      )}
      <div className={classNames('px-5 py-5 sm:px-6', contentClassName)}>{children}</div>
    </section>
  );
}

export default Card;
