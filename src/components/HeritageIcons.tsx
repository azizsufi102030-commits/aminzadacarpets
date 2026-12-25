/**
 * AMINZADA CARPETS — Bespoke Heritage Icons
 *
 * Fine-line architectural SVG emblems (1.25px stroke) inspired by Afghan
 * carpet geometry: gul octagons, vertical looms, botanical dye vessels,
 * room proportion grids, provenance crests, and private concierge seals.
 */

import React from 'react';

interface IconProps {
  className?: string;
}

export function GulMedallionIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M11 3h10l8 8v10l-8 8H11l-8-8V11l8-8Z" />
      <path d="M16 7l9 9-9 9-9-9 9-9Z" />
      <path d="M16 12.2l3.8 3.8-3.8 3.8-3.8-3.8 3.8-3.8Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M16 3v4M16 25v4M3 16h4M25 16h4" />
    </svg>
  );
}

export function VerticalLoomIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 5h22M5 27h22" />
      <path d="M7 5v22M25 5v22" />
      <path d="M11.5 5v22M16 5v22M20.5 5v22" strokeOpacity="0.45" />
      <path d="M7 11h18M7 16h18M7 21h18" />
      <path d="M16 12.5l3.5 3.5-3.5 3.5-3.5-3.5 3.5-3.5Z" fill="currentColor" fillOpacity="0.15" />
    </svg>
  );
}

export function NaturalDyeIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 4c3.5 5.2 8 9.2 8 14.5a8 8 0 1 1-16 0C8 13.2 12.5 9.2 16 4Z" />
      <path d="M16 12l4 5-4 5-4-5 4-5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M12.5 23.5c2 1.2 5 1.2 7 0" strokeOpacity="0.6" />
    </svg>
  );
}

export function ProportionScaleIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="6" width="24" height="20" rx="1" />
      <rect x="8.5" y="10.5" width="15" height="11" fill="currentColor" fillOpacity="0.08" />
      <path d="M16 6v4.5M16 21.5V26M4 16h4.5M23.5 16H28" strokeOpacity="0.5" />
      <path d="M16 13.5l2.5 2.5-2.5 2.5-2.5-2.5 2.5-2.5Z" />
    </svg>
  );
}

export function OriginShieldIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 3.5l10 3.8v7.9c0 6.5-4.3 11.4-10 13.3-5.7-1.9-10-6.8-10-13.3V7.3l10-3.8Z" />
      <path d="M16 9l5.5 5.5L16 20l-5.5-5.5L16 9Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M13.5 14.5l1.8 1.8 3.5-3.6" />
    </svg>
  );
}

export function FiberThreadIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 22c4-10 8-14 14-16 3-1 5.5 1 6 4 1 6-3 10-13 14" />
      <path d="M10 26c3-7 7-11 12-13" strokeOpacity="0.55" />
      <path d="M6 22l4 4M22 6l4 4" />
      <circle cx="15" cy="14" r="1.5" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export function CareDropIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 4l9 11a9 9 0 1 1-18 0L16 4Z" />
      <path d="M12 19a4 4 0 0 0 4 4" strokeOpacity="0.65" />
      <path d="M7 28h18" strokeOpacity="0.4" />
    </svg>
  );
}

export function PrivateSealIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="11.5" />
      <circle cx="16" cy="16" r="8" strokeOpacity="0.4" />
      <path d="M16 10l5.5 6-5.5 6-5.5-6 5.5-6Z" fill="currentColor" fillOpacity="0.14" />
      <circle cx="16" cy="16" r="1.2" fill="currentColor" />
    </svg>
  );
}
