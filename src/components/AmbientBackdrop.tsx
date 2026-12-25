/**
 * AMINZADA CARPETS — Ambient Heritage Motion Backdrop
 *
 * Ultra-subtle, GPU-composited (transform & opacity only) background wash
 * using strictly the house palette (burgundy, cream, terracotta on warm ivory).
 * Honors prefers-reduced-motion automatically via CSS.
 */

import React from 'react';

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
    >
      {/* Base warm ivory canvas */}
      <div className="absolute inset-0 bg-[#FAF8F3]" />

      {/* Slow drifting warm cream & burgundy silk-light washes */}
      <div className="ambient-wash ambient-wash-burgundy" />
      <div className="ambient-wash ambient-wash-cream" />
      <div className="ambient-wash ambient-wash-terracotta" />

      {/* Subtle repeating geometric warp-and-weft diamond lattice */}
      <svg
        className="ambient-lattice absolute -top-24 -left-24 w-[calc(100%+192px)] h-[calc(100%+192px)] opacity-[0.032]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="aminzada-weave-lattice"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M48 8 L88 48 L48 88 L8 48 Z"
              fill="none"
              stroke="#5E0006"
              strokeWidth="0.7"
            />
            <path
              d="M48 26 L70 48 L48 70 L26 48 Z"
              fill="none"
              stroke="#8E7351"
              strokeWidth="0.6"
            />
            <circle cx="48" cy="48" r="1.5" fill="#5E0006" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#aminzada-weave-lattice)" />
      </svg>

      {/* Ultra-fine tactile woven paper grain */}
      <div className="ambient-grain absolute inset-0 opacity-[0.024]" />
    </div>
  );
}
