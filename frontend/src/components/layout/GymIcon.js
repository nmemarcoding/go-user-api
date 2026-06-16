function GymIcon({ name, className = 'h-7 w-7' }) {
  const stroke = 'currentColor';

  if (name === 'workout') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round">
        <path d="M4 13v6M9 10v12M23 10v12M28 13v6M9 16h14" />
      </svg>
    );
  }

  if (name === 'exercises') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="22" r="3" />
        <circle cx="19" cy="8" r="3" />
        <path d="M11 20l7-9M12 22h9l4 4M21 11l5 3" />
      </svg>
    );
  }

  if (name === 'library') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="5" width="14" height="22" rx="3" />
        <path d="M13 11h6M13 16h6M13 21h6" />
      </svg>
    );
  }

  if (name === 'progress') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 25V15M16 25V9M25 25V5M7 15l9-6 9-4" />
      </svg>
    );
  }

  if (name === 'settings') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4l3 2 4-.5 1.5 3.6 3.2 2.4-1.4 3.8 1.4 3.8-3.2 2.4-1.5 3.6-4-.5-3 2-3-2-4 .5-1.5-3.6-3.2-2.4 1.4-3.8-1.4-3.8 3.2-2.4L9 5.5l4 .5 3-2z" />
        <circle cx="16" cy="16" r="4" />
      </svg>
    );
  }

  return <span className={className} />;
}

export default GymIcon;
