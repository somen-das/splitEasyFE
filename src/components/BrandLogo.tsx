import React from 'react';

export function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="seLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#seLogoGrad)" />
      <circle cx="24.5" cy="32" r="11" stroke="#ffffff" strokeWidth="4.4" />
      <circle cx="39.5" cy="32" r="11" stroke="#99f6e4" strokeWidth="4.4" />
      <path d="M32 21.5V42.5" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3" fill="#ffffff" />
    </svg>
  );
}
