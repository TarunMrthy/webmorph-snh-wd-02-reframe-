import React from 'react';

export default function LogoMark({ className = 'w-7 h-7 shrink-0' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="12" width="8" height="14" rx="1" fill="#E8E0D0" />
      <rect x="12" y="6" width="8" height="20" rx="1" fill="#2A2A2A" />
      <rect x="12" y="6" width="8" height="9" rx="1" fill="#E8E0D0" opacity="0.5" />
      <rect x="22" y="16" width="4" height="10" rx="1" fill="#2A2A2A" />
    </svg>
  );
}
