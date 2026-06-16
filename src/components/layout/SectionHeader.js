function SectionHeader({ title, description, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div>
        <h3 className="font-display text-lg font-semibold tracking-tight text-text-primary">
          {title}
        </h3>
        {description ? <p className="mt-1 text-sm text-text-secondary">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export default SectionHeader;
