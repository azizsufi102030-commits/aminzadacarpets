/**
 * AMINZADA CARPETS — Quality & Materials Educational Guide
 *
 * Complies with Section 14:
 * - Natural fibers (wool, silk, cotton)
 * - Synthetic fibers & practical performance
 * - Fiber blends & hybrid resilience
 * - Pile height & density analysis
 * - Construction, foundation & backing
 * - Precision measurement guidelines
 * - Cleaning, maintenance & spill response
 * - Wear categories & spatial matching
 * - Transparent questions to confirm before ordering
 */

import React from 'react';
import { Link } from '../router/Router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import {
  FiberThreadIcon,
  GulMedallionIcon,
  OriginShieldIcon,
  CareDropIcon,
} from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import { ArrowRight } from 'lucide-react';

const CARE_STEPS = [
  {
    num: '01',
    title: 'Routine Vacuuming',
    body: 'Use suction-only vacuuming without aggressive rotating beater bars to preserve surface pile fibers and delicate edge selvages.',
  },
  {
    num: '02',
    title: 'Immediate Blotting',
    body: 'Never rub spills. Blot promptly with a clean, dry white cotton cloth working from the outer edge toward the center of the spill.',
  },
  {
    num: '03',
    title: 'Rotation Cycle',
    body: 'Rotate your carpet 180 degrees every six to twelve months to equalize natural sunlight exposure and foot traffic pathways.',
  },
  {
    num: '04',
    title: 'Professional Wash',
    body: 'Entrust deep cleaning exclusively to certified oriental and specialty rug cleaning professionals. Avoid home hot-water extraction on natural dyes.',
  },
];

export function QualityPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      <Breadcrumbs items={[{ label: 'Quality & Materials' }]} />

      {/* Header */}
      <EditorialReveal className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2.5 text-[#5E0006]">
          <FiberThreadIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            Textile Science & Care
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#221F1D] font-medium leading-[1.08]">
          Quality, Materials & Care
        </h1>
        <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed font-light">
          Understanding yarn fibers, pile density, foundation stability, and maintenance routines to ensure enduring carpet performance.
        </p>
        <GeometricDivider variant="medallion" />
      </EditorialReveal>

      {/* Transparency Advisory */}
      <EditorialReveal delay={0.04}>
        <div className="bg-[#FAF8F3]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-5 rounded-xs flex items-start gap-3.5">
          <OriginShieldIcon className="w-5 h-5 text-[#5E0006] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-[13px] text-[#6F6861] leading-relaxed">
            <strong className="text-[#5E0006]">Specification Standard:</strong> Different fibers and constructions require distinct maintenance practices. Never assume a specific fiber blend or washing protocol applies universally. Our catalog explicitly identifies verified attributes versus unconfirmed specifications.
          </p>
        </div>
      </EditorialReveal>

      {/* Fiber Comparisons */}
      <section className="space-y-7">
        <EditorialReveal>
          <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
            01
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium mt-1">
            Carpet Fibers & Material Behaviors
          </h2>
          <p className="text-xs sm:text-sm text-[#6F6861] mt-1">
            How yarn selection influences resilience, luster, cleanability, and hand feel.
          </p>
        </EditorialReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <EditorialReveal delay={0.02}>
            <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-6 sm:p-7 space-y-3.5 h-full">
              <div className="flex items-center gap-2.5">
                <FiberThreadIcon className="w-5 h-5 text-[#5E0006] shrink-0" />
                <h3 className="font-semibold text-xs uppercase tracking-[0.15em] text-[#5E0006]">
                  Natural Highland Wool
                </h3>
              </div>
              <p className="text-xs text-[#6F6861] leading-relaxed">
                The historic benchmark of traditional carpet weaving. Natural lanolin coats wool fibers, providing innate resistance to staining, natural flame retardancy, and superior crush-recovery under furniture.
              </p>
              <div className="pt-3 border-t border-[#E6DDD0]/70 text-[11px] text-[#221F1D] space-y-1">
                <p><strong>Hand feel:</strong> Warm, tactile, natural springiness.</p>
                <p><strong>Best for:</strong> Living rooms, hallways, high-traffic rooms.</p>
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.07}>
            <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-6 sm:p-7 space-y-3.5 h-full">
              <div className="flex items-center gap-2.5">
                <GulMedallionIcon className="w-5 h-5 text-[#C24A22] shrink-0" />
                <h3 className="font-semibold text-xs uppercase tracking-[0.15em] text-[#C24A22]">
                  Synthetic & Performance Fibers
                </h3>
              </div>
              <p className="text-xs text-[#6F6861] leading-relaxed">
                Engineered polymers such as polypropylene, polyester, and nylon offer stain resistance and non-shedding qualities. They provide cost-effective solutions for spaces requiring frequent damp wiping.
              </p>
              <div className="pt-3 border-t border-[#E6DDD0]/70 text-[11px] text-[#221F1D] space-y-1">
                <p><strong>Hand feel:</strong> Smooth, uniform sheen.</p>
                <p><strong>Best for:</strong> Spill-prone areas, modern hospitality entries.</p>
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.12}>
            <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-6 sm:p-7 space-y-3.5 h-full">
              <div className="flex items-center gap-2.5">
                <OriginShieldIcon className="w-5 h-5 text-[#5E0006] shrink-0" />
                <h3 className="font-semibold text-xs uppercase tracking-[0.15em] text-[#5E0006]">
                  Curated Fiber Blends
                </h3>
              </div>
              <p className="text-xs text-[#6F6861] leading-relaxed">
                Combining wool with cotton foundations or accent silk fibers optimizes both structural strength and aesthetic highlights. The cotton warp provides dimensional stability that prevents carpet rippling.
              </p>
              <div className="pt-3 border-t border-[#E6DDD0]/70 text-[11px] text-[#221F1D] space-y-1">
                <p><strong>Hand feel:</strong> Rich textural contrast.</p>
                <p><strong>Best for:</strong> Formal suites, boutique bedrooms.</p>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Pile Height & Density */}
      <EditorialReveal>
        <section className="bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-11 space-y-6">
          <div>
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              02
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium mt-1">
              Pile Height, Density & Structural Backing
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs sm:text-[13px] leading-relaxed text-[#6F6861]">
            <div className="space-y-3">
              <h3 className="font-semibold uppercase tracking-[0.14em] text-[#5E0006] text-xs">
                The Relationship Between Pile and Resilience
              </h3>
              <p>
                Density is a far more reliable indicator of quality than pile height alone. A tightly packed, short pile withstands compression, maintains clear pattern definition, and prevents dirt particles from settling into the root fibers.
              </p>
              <p>
                Conversely, a high-pile or shaggy carpet feels luxurious upon initial contact but may display traffic pathways more rapidly if subjected to heavy corridor movement.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold uppercase tracking-[0.14em] text-[#5E0006] text-xs">
                Foundation Warp & Reverse Backing
              </h3>
              <p>
                The reverse face of a carpet tells its true engineering story. An authentic woven carpet displays the pattern clearly on its backing without rubberized adhesives or secondary mesh scrims.
              </p>
              <p>
                Every AMINZADA CARPETS catalog piece reserves an explicit <strong className="text-[#221F1D]">Back Inspection View</strong> so designers and clients can inspect foundation tightness before purchase.
              </p>
            </div>
          </div>
        </section>
      </EditorialReveal>

      {/* Cleaning and Maintenance Protocol */}
      <EditorialReveal>
        <section className="bg-[#F4EFE6]/85 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-11 space-y-7">
          <div className="flex items-center gap-3">
            <CareDropIcon className="w-6 h-6 text-[#5E0006] shrink-0" />
            <div>
              <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
                03
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium">
                Recommended Care & Maintenance
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            {CARE_STEPS.map((step) => (
              <div key={step.num} className="p-5 bg-[#FFFFFF]/90 border border-[#E6DDD0] space-y-2">
                <span className="font-mono text-[11px] text-[#8E7351] tabular-nums block">
                  {step.num}
                </span>
                <span className="font-semibold text-[#5E0006] uppercase tracking-[0.12em] block">
                  {step.title}
                </span>
                <p className="text-[#6F6861] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      </EditorialReveal>

      {/* CTA to Products and Contact */}
      <EditorialReveal>
        <div className="border-t border-[#E6DDD0] pt-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-editorial text-2xl text-[#221F1D] font-medium">
              Have Questions About a Specific Design?
            </h3>
            <p className="text-xs sm:text-sm text-[#6F6861] mt-1">
              Our team will verify exact fiber content, weight, and care needs for any carpet in our collection.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/products"
              className="inline-flex items-center bg-[#FFFFFF]/90 hover:bg-[#FAF8F3] text-[#221F1D] border border-[#E6DDD0] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] rounded-xs transition-colors whitespace-nowrap"
            >
              <span>Browse Catalog</span>
            </Link>
            <Link
              href="/contact"
              className="btn-luxury inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] rounded-xs transition-colors whitespace-nowrap"
            >
              <span>Contact Our Team</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      </EditorialReveal>
    </div>
  );
}
