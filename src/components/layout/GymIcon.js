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

  if (name === 'dashboard') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="5" width="9" height="9" rx="2" />
        <rect x="18" y="5" width="9" height="9" rx="2" />
        <rect x="5" y="18" width="9" height="9" rx="2" />
        <rect x="18" y="18" width="9" height="9" rx="2" />
      </svg>
    );
  }

  if (name === 'users') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="11" r="4" />
        <path d="M5 26c0-4 3.5-7 7-7s7 3 7 7" />
        <path d="M21 8a4 4 0 0 1 0 8M22 19c3 .7 5 3.4 5 7" />
      </svg>
    );
  }

  if (name === 'plans') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="7" y="6" width="18" height="22" rx="3" />
        <path d="M12 4h8v4h-8z" />
        <path d="M12 15h8M12 21h8" />
      </svg>
    );
  }

  if (name === 'more') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke={stroke} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="16" r="0.5" />
        <circle cx="16" cy="16" r="0.5" />
        <circle cx="24" cy="16" r="0.5" />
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
