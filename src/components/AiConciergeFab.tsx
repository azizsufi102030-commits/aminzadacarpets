/**
 * AMINZADA CARPETS — Discreet AI Studio Launcher
 *
 * Compact bottom-right floating action button that opens the AI Design Studio.
 * Respects mobile height constraints and stays hidden on /studio and /admin.
 */

import React from 'react';
import { Link, useRouter } from '../router/Router';
import { Sparkles } from 'lucide-react';

export function AiConciergeFab() {
  const { path } = useRouter();
  const normalized = path.split('?')[0].replace(/\/+$/, '') || '/';

  if (normalized === '/studio' || normalized.startsWith('/admin')) {
    return null;
  }

  return (
    <Link
      href="/studio"
      aria-label="Open AI Design Studio — Match a room photo or chat with our Carpet Advisor"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 inline-flex items-center gap-2 bg-[#221F1D] hover:bg-[#5E0006] text-[#FAF8F3] border border-[#EED9B9]/40 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full shadow-[0_12px_30px_-10px_rgba(34,31,29,0.5)] transition-all duration-300 hover:-translate-y-0.5"
    >
      <Sparkles className="w-3.5 h-3.5 text-[#EED9B9] shrink-0" />
      <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap">
        AI Stylist
      </span>
    </Link>
  );
}
