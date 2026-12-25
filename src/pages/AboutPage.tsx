/**
 * AMINZADA CARPETS — About Us Page
 *
 * Verbatim text from Section 6 approved draft.
 * Editorial typography, generous spacing, bespoke heritage icons, and smooth scroll choreography.
 */

import React from 'react';
import { Link } from '../router/Router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import { GulMedallionIcon, OriginShieldIcon, PrivateSealIcon } from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import { BUSINESS_CONFIG } from '../config/business';
import { ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      <Breadcrumbs items={[{ label: 'About AMINZADA CARPETS' }]} />

      {/* Hero Editorial Header */}
      <EditorialReveal className="text-center space-y-5">
        <div className="inline-flex items-center gap-2.5 text-[#5E0006]">
          <GulMedallionIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            About AMINZADA CARPETS
          </span>
        </div>

        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#221F1D] font-medium tracking-tight leading-[1.08]">
          “Where Heritage Meets the Art of Living”
        </h1>

        <GeometricDivider variant="medallion" />
      </EditorialReveal>

      {/* Brand Emblem & Introduction Block */}
      <EditorialReveal delay={0.05}>
        <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-12 space-y-6">
          <div className="flex flex-col md:flex-row gap-8 sm:gap-10 items-center">
            <div className="w-36 h-36 shrink-0 bg-[#FAF8F3] p-4 border border-[#E6DDD0] flex items-center justify-center">
              <img
                src={BUSINESS_CONFIG.logoUrl}
                alt="AMINZADA CARPETS Heritage Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-4">
              <p className="font-editorial text-xl sm:text-2xl text-[#5E0006] leading-relaxed">
                AMINZADA CARPETS is a rugs and carpets brand centered on an appreciation for expressive design, enduring beauty, and the role textiles play in shaping meaningful spaces.
              </p>
              <p className="text-sm text-[#6F6861] leading-relaxed">
                Our visual identity draws inspiration from the rich design traditions associated with Afghan and regional carpet artistry, where geometry, symmetry, color, and intricate motifs can transform a floor covering into a defining element of an interior.
              </p>
              <p className="text-sm text-[#6F6861] leading-relaxed">
                We believe that the right carpet does more than complete a room. It introduces warmth, establishes visual harmony, creates a focal point, and reflects the character of the people who live, gather, and work within that space.
              </p>
            </div>
          </div>
        </div>
      </EditorialReveal>

      {/* Editorial Content Sections */}
      <div className="space-y-12">
        {/* Section 1: Our Perspective */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start border-t border-[#E6DDD0] pt-9">
          <div className="md:col-span-4 space-y-2">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              01
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#5E0006] font-medium">
              Our Perspective
            </h2>
          </div>
          <div className="md:col-span-8 space-y-4 text-sm text-[#221F1D]/90 leading-relaxed font-light">
            <p>
              At AMINZADA CARPETS, we see carpet design as a meeting point between artistic expression and everyday living.
            </p>
            <p>
              A traditional medallion can establish balance in a room. A repeating geometric pattern can create rhythm and structure. A carefully considered color palette can make an interior feel welcoming, composed, or distinctive.
            </p>
            <p>
              Our collection presentation is designed to help customers explore these possibilities through different patterns, colors, sizes, textures, and styles.
            </p>
            <p>
              Whether a customer is drawn to heritage-inspired designs or the understated character of contemporary interiors, we aim to make the discovery process clear, informative, and inspiring.
            </p>
          </div>
        </EditorialReveal>

        {/* Section 2: Our Design Heritage */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start border-t border-[#E6DDD0] pt-9">
          <div className="md:col-span-4 space-y-2">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              02
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#5E0006] font-medium">
              Our Design Heritage
            </h2>
          </div>
          <div className="md:col-span-8 space-y-4 text-sm text-[#221F1D]/90 leading-relaxed font-light">
            <p>
              Afghanistan and the wider region are associated with a remarkable tradition of carpet artistry. Across generations and communities, carpets have served practical, decorative, and cultural purposes. Their patterns can reflect regional design languages, geometric traditions, natural forms, and distinctive approaches to color.
            </p>
            <p>
              AMINZADA CARPETS celebrates this broader design heritage through a brand identity inspired by traditional geometric forms and rich carpet colors.
            </p>
            <p>
              We recognize that every carpet has its own visual character. We encourage customers to explore the details that make a particular piece suitable for their homes, businesses, and creative projects.
            </p>
            <p className="bg-[#FAF8F3]/90 p-4 border border-[#E6DDD0] text-xs text-[#6F6861] italic flex items-start gap-2.5">
              <OriginShieldIcon className="w-4 h-4 text-[#8E7351] shrink-0 mt-0.5" />
              <span>
                Specific origins, weaving communities, fibers, and production techniques should always be verified for each individual product.
              </span>
            </p>
          </div>
        </EditorialReveal>

        {/* Section 3: Our Approach to Product Information */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start border-t border-[#E6DDD0] pt-9">
          <div className="md:col-span-4 space-y-2">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              03
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#5E0006] font-medium">
              Our Approach to Product Information
            </h2>
          </div>
          <div className="md:col-span-8 space-y-4 text-sm text-[#221F1D]/90 leading-relaxed font-light">
            <p>
              Choosing a carpet is a considered decision. Dimensions, materials, pile characteristics, construction, intended use, and care requirements can all influence how a piece performs in a particular environment.
            </p>
            <p>
              We aim to present product information in a clear and organized format, helping customers ask informed questions before making a purchasing decision.
            </p>
            <p>
              Where a specification has not yet been confirmed, we encourage direct communication with our team rather than relying on assumptions.
            </p>
            <p>
              Our goal is to make every product inquiry straightforward, informative, and personal.
            </p>
          </div>
        </EditorialReveal>

        {/* Section 4: Our Customers and Trade Partners */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start border-t border-[#E6DDD0] pt-9">
          <div className="md:col-span-4 space-y-2">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              04
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#5E0006] font-medium">
              Our Customers & Trade Partners
            </h2>
          </div>
          <div className="md:col-span-8 space-y-4 text-sm text-[#221F1D]/90 leading-relaxed font-light">
            <p>
              We welcome conversations with individuals, interior designers, retailers, hospitality professionals, and other businesses exploring carpet options for their projects or collections.
            </p>
            <p>
              Whether you are considering a single statement rug or researching products for a wider sourcing requirement, our contact channels offer a direct way to discuss your needs, request available specifications, and explore suitable options.
            </p>
            <p>
              We believe a strong business relationship begins with clear communication, realistic expectations, and attention to the details that matter to the customer.
            </p>
          </div>
        </EditorialReveal>

        {/* Section 5: Our Vision */}
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start border-t border-[#E6DDD0] pt-9">
          <div className="md:col-span-4 space-y-2">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8E7351] tabular-nums">
              05
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#5E0006] font-medium">
              Our Vision
            </h2>
          </div>
          <div className="md:col-span-8 space-y-4 text-sm text-[#221F1D]/90 leading-relaxed font-light">
            <p>
              Our vision is to develop AMINZADA CARPETS into a recognizable destination for thoughtfully presented rugs and carpets, bringing together design appreciation, product transparency, and a considered customer experience.
            </p>
            <p>
              We want our digital collection to help customers discover distinctive designs, understand the characteristics of individual pieces, and identify carpets that complement their homes, businesses, and creative projects.
            </p>
            <p>
              Through an elegant digital experience and clear communication, we aim to make exploring our collection as considered as the interiors our products are intended to complement.
            </p>
          </div>
        </EditorialReveal>
      </div>

      {/* Closing Statement & CTA */}
      <EditorialReveal>
        <div className="bg-charcoal-atelier text-[#FAF8F3] border border-[#5E0006]/40 p-8 sm:p-14 text-center space-y-6">
          <div className="flex justify-center">
            <PrivateSealIcon className="w-8 h-8 text-[#EED9B9]" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl lg:text-4xl text-[#FAF8F3] font-normal italic max-w-2xl mx-auto leading-snug">
            “Every space has a story. Discover the patterns, colors, and textures that help bring yours to life.”
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/collections"
              className="btn-luxury inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs whitespace-nowrap"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center border border-[#EED9B9]/40 hover:border-[#EED9B9] text-[#EED9B9] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs whitespace-nowrap"
            >
              <span>Connect With Us</span>
            </Link>
          </div>
        </div>
      </EditorialReveal>
    </div>
  );
}
