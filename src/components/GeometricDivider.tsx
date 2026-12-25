import React from 'react';

interface GeometricDividerProps {
  className?: string;
  variant?: 'medallion' | 'diamond' | 'line';
}

export function GeometricDivider({ className = '', variant = 'medallion' }: GeometricDividerProps) {
  if (variant === 'line') {
    return (
      <div className={`flex items-center justify-center my-7 ${className}`} aria-hidden="true">
        <div className="h-px bg-gradient-to-r from-transparent via-[#E6DDD0] to-[#8E7351]/60 flex-1 max-w-[110px] sm:max-w-[180px]" />
        <svg viewBox="0 0 16 16" className="w-3 h-3 mx-3 text-[#C24A22]" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M8 2l6 6-6 6-6-6 6-6Z" fill="currentColor" fillOpacity="0.16" />
        </svg>
        <div className="h-px bg-gradient-to-l from-transparent via-[#E6DDD0] to-[#8E7351]/60 flex-1 max-w-[110px] sm:max-w-[180px]" />
      </div>
    );
  }

  if (variant === 'diamond') {
    return (
      <div className={`flex items-center justify-center my-7 ${className}`} aria-hidden="true">
        <div className="h-px bg-gradient-to-r from-transparent to-[#E6DDD0] flex-1 max-w-[100px] sm:max-w-[160px]" />
        <svg viewBox="0 0 56 20" className="w-14 h-5 mx-3 text-[#5E0006]" fill="none">
          <path d="M12 10l4-4 4 4-4 4-4-4Z" fill="#5E0006" fillOpacity="0.85" />
          <path d="M22 10l6-6 6 6-6 6-6-6Z" stroke="#5E0006" strokeWidth="1.1" fill="#FAF8F3" />
          <path d="M26 10l2-2 2 2-2 2-2-2Z" fill="#C24A22" />
          <path d="M36 10l4-4 4 4-4 4-4-4Z" fill="#5E0006" fillOpacity="0.85" />
        </svg>
        <div className="h-px bg-gradient-to-l from-transparent to-[#E6DDD0] flex-1 max-w-[100px] sm:max-w-[160px]" />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center my-8 ${className}`} aria-hidden="true">
      <div className="h-px bg-gradient-to-r from-transparent via-[#E6DDD0] to-[#8E7351]/60 flex-1 max-w-[140px] sm:max-w-[220px]" />
      <svg viewBox="0 0 40 24" className="w-10 h-6 mx-4 text-[#5E0006]" fill="none">
        <path d="M2 12l4-4 4 4-4 4-4-4Z" fill="#8E7351" fillOpacity="0.65" />
        <path d="M15 4h10l5 8-5 8H15l-5-8 5-8Z" stroke="#5E0006" strokeWidth="1.1" fill="#FAF8F3" />
        <path d="M20 7.5L24.5 12 20 16.5 15.5 12 20 7.5Z" stroke="#C24A22" strokeWidth="1" fill="#C24A22" fillOpacity="0.16" />
        <circle cx="20" cy="12" r="1.2" fill="#5E0006" />
        <path d="M30 12l4-4 4 4-4 4-4-4Z" fill="#8E7351" fillOpacity="0.65" />
      </svg>
      <div className="h-px bg-gradient-to-l from-transparent via-[#E6DDD0] to-[#8E7351]/60 flex-1 max-w-[140px] sm:max-w-[220px]" />
    </div>
  );
}
