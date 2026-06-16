function PlaceholderPage({ eyebrow, title, description }) {
  return (
    <div className="surface-card animate-fadeUp p-6 sm:p-8">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary sm:text-base">
        {description}
      </p>
    </div>
  );
}

export default PlaceholderPage;
