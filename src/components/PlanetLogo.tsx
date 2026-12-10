import { useId } from 'react';

interface PlanetLogoProps {
  compact?: boolean;
}

export function PlanetLogo({ compact = false }: PlanetLogoProps) {
  const gradientId = useId().replace(/:/g, '');

  return (
    <span className="brand">
      <svg
        className="brand__mark"
        viewBox="0 0 64 64"
        width="40"
        height="40"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${gradientId}-ring`} x1="8" y1="20" x2="56" y2="48">
            <stop stopColor="#FFD166" />
            <stop offset=".5" stopColor="#FF7A6B" />
            <stop offset="1" stopColor="#A78BFA" />
          </linearGradient>
          <linearGradient id={`${gradientId}-planet`} x1="18" y1="16" x2="46" y2="50">
            <stop stopColor="#38E0C8" />
            <stop offset="1" stopColor="#5B7CFF" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="16" fill={`url(#${gradientId}-planet)`} />
        <path
          d="M11 36.5c6.5 4.2 14.5 6.2 24.8 4.2 8.4-1.6 13.5-4.7 16.7-7.2"
          stroke={`url(#${gradientId}-ring)`}
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="47" cy="17" r="3" fill="#FFD166" />
        <circle cx="15" cy="17" r="1.8" fill="#38E0C8" />
      </svg>
      {!compact && (
        <span className="brand__name">
          Planeta <span className="brand__accent">de Planes</span>
        </span>
      )}
    </span>
  );
}
