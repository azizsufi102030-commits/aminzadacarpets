/**
 * AMINZADA CARPETS — Custom 404 Not Found Page
 *
 * Complies with Section 3:
 * - Luxury heritage styling
 * - Helpful links to Home, Collections, Products, Contact
 */

import React from 'react';
import { Link } from '../router/Router';
import { GeometricDivider } from '../components/GeometricDivider';
import { GulMedallionIcon } from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import { Compass, Home, Phone } from 'lucide-react';

export function NotFoundPage() {
  return (
    <EditorialReveal className="max-w-3xl mx-auto px-4 py-20 sm:py-28 text-center space-y-7">
      <div className="flex flex-col items-center gap-3">
        <GulMedallionIcon className="w-10 h-10 text-[#5E0006]" />
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] font-semibold text-[#8E7351] tabular-nums">
          404 · Page Not Found
        </span>
      </div>

      <h1 className="font-editorial text-4xl sm:text-5xl text-[#221F1D] font-medium leading-[1.1]">
        This Design or Pathway Cannot Be Located
      </h1>

      <GeometricDivider variant="medallion" />

      <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed max-w-lg mx-auto font-light">
        The page you requested may have been relocated, updated, or does not exist in our current catalog. We invite you to explore our curated collections or connect directly with our team.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
        <Link
          href="/"
          className="btn-luxury inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs whitespace-nowrap"
        >
          <Home className="w-3.5 h-3.5 mr-2" />
          <span>Return Home</span>
        </Link>

        <Link
          href="/collections"
          className="inline-flex items-center bg-[#FFFFFF]/90 hover:bg-[#FAF8F3] text-[#221F1D] border border-[#E6DDD0] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5 mr-2 text-[#5E0006]" />
          <span>Explore Collections</span>
        </Link>

        <Link
          href="/contact"
          className="inline-flex items-center bg-[#FFFFFF]/90 hover:bg-[#FAF8F3] text-[#221F1D] border border-[#E6DDD0] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5 mr-2 text-[#C24A22]" />
          <span>Contact Us</span>
        </Link>
      </div>
    </EditorialReveal>
  );
}
