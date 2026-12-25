/**
 * AMINZADA CARPETS — Craftsmanship & Carpet Knowledge
 *
 * Complies with Section 13:
 * - Geometric patterns & medallions
 * - Traditional & contemporary design approaches
 * - Color composition & natural dye history
 * - Surface texture & pile dynamics
 * - Room proportions & dimension guidelines
 * - Carpet terminology glossary (warp, weft, abrash, selvage)
 * - Questions to ask before purchasing
 * - Clear disclaimer distinguishing general knowledge from specific product specs
 */

import React from 'react';
import { Link } from '../router/Router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import {
  GulMedallionIcon,
  NaturalDyeIcon,
  VerticalLoomIcon,
  ProportionScaleIcon,
  OriginShieldIcon,
} from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import { ArrowRight } from 'lucide-react';

const GLOSSARY_ITEMS = [
  {
    term: 'Warp & Weft',
    definition:
      'The internal foundation framework. Warp runs lengthwise (often forming fringes), while weft threads pass horizontally across the loom.',
  },
  {
    term: 'Abrash',
    definition:
      "Natural, artistic color variations across a rug's field, arising from distinct dye batches or hand-spun wool characteristics.",
  },
  {
    term: 'Selvage / Edge Binding',
    definition:
      'The reinforced outer longitudinal edges of the carpet that prevent unravelling and preserve structural alignment.',
  },
  {
    term: 'Guard Borders',
    definition:
      'The narrower secondary decorative stripes flanking the main primary border band on either side.',
  },
  {
    term: 'Spandrels',
    definition:
      'The four triangular corner areas surrounding a central field, frequently adorned with complementary floral or geometric arabesques.',
  },
  {
    term: 'Knot Density (KPSI)',
    definition:
      'Knots per square inch. Higher counts allow more intricate detail in curved motifs, while bold geometrics excel in sturdy medium densities.',
  },
];

const CONFIRM_QUESTIONS = [
  {
    num: '01',
    title: 'Verified Dimensions & Tolerances',
    body: 'Does the listed size include the end fringes and selvage edges, or pile surface only?',
  },
  {
    num: '02',
    title: 'Fiber Foundation & Pile Ratio',
    body: 'What is the confirmed composition of the surface yarn and underlying foundation?',
  },
  {
    num: '03',
    title: 'Intended Foot-Traffic Environment',
    body: 'Is this specific piece intended for light residential, heavy lounge, or hospitality use?',
  },
  {
    num: '04',
    title: 'Tailored Care & Underlay Advice',
    body: 'What underlay pad and cleaning methodology is recommended for your flooring type?',
  },
];

export function CraftsmanshipPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      <Breadcrumbs items={[{ label: 'Craftsmanship & Carpet Knowledge' }]} />

      {/* Hero Header */}
      <EditorialReveal className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2.5 text-[#5E0006]">
          <VerticalLoomIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            Educational Guide
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#221F1D] font-medium leading-[1.08]">
          Craftsmanship & Carpet Artistry
        </h1>
        <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed font-light">
          An exploration of regional design traditions, structural anatomy, color harmony, and room placement to guide informed carpet selections.
        </p>
        <GeometricDivider variant="medallion" />
      </EditorialReveal>

      {/* Advisory Banner */}
      <EditorialReveal delay={0.04}>
        <div className="bg-[#FAF8F3]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-5 rounded-xs flex items-start gap-3.5">
          <OriginShieldIcon className="w-5 h-5 text-[#5E0006] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-[13px] text-[#6F6861] leading-relaxed">
            <strong className="text-[#5E0006]">Educational Advisory:</strong> The insights below represent general textile scholarship and classical carpet design history. Specific origins, fiber compositions, and weaving techniques for individual AMINZADA CARPETS catalog pieces should always be verified directly with our team.
          </p>
        </div>
      </EditorialReveal>

      {/* Grid of Knowledge Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {/* Pillar 1 */}
        <EditorialReveal delay={0.03}>
          <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-7 sm:p-8 space-y-4 h-full">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-[#FAF8F3] border border-[#E6DDD0] flex items-center justify-center shrink-0">
                <GulMedallionIcon className="w-5 h-5 text-[#5E0006]" />
              </div>
              <h2 className="font-editorial text-2xl text-[#221F1D] font-medium">
                Geometric Motifs & Central Medallions
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#6F6861] leading-relaxed">
              In regional Afghan and neighboring carpet traditions, patterns are mathematical and symbolic. The <strong className="text-[#221F1D]">Gul</strong> (elephant-foot octagon) represents tribal unity and seasonal rhythm, often repeated in continuous axial grids. By contrast, a <strong className="text-[#221F1D]">Central Medallion</strong> acts as a micro-cosmos, anchoring visual weight directly to the center of a room with radiating floral pendants or stepped polygons.
            </p>
            <ul className="text-xs text-[#221F1D]/90 space-y-1.5 list-disc list-inside pt-3 border-t border-[#E6DDD0]/70">
              <li><strong>Lobed Medallions:</strong> Ideal for formal dining and circular seating configurations.</li>
              <li><strong>Repeating Diamond Grids:</strong> Lengthen rooms and impart architectural order.</li>
              <li><strong>Guard Stripes:</strong> Protect the central field and balance visual proportions.</li>
            </ul>
          </div>
        </EditorialReveal>

        {/* Pillar 2 */}
        <EditorialReveal delay={0.08}>
          <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-7 sm:p-8 space-y-4 h-full">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-[#FAF8F3] border border-[#E6DDD0] flex items-center justify-center shrink-0">
                <NaturalDyeIcon className="w-5 h-5 text-[#C24A22]" />
              </div>
              <h2 className="font-editorial text-2xl text-[#221F1D] font-medium">
                Color Composition & Depth
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#6F6861] leading-relaxed">
              Classical carpet palettes draw from indigenous mineral and botanical dye references: deep madder reds, burnt terracottas from iron-rich clays, indigo blues, and warm creams from un-dyed sheep fleece. Natural dye processes traditionally result in <em>abrash</em>—subtle, horizontal variations in shade that bring breathing life and tactile warmth to the floor.
            </p>
            <ul className="text-xs text-[#221F1D]/90 space-y-1.5 list-disc list-inside pt-3 border-t border-[#E6DDD0]/70">
              <li><strong>Deep Burgundy & Red:</strong> Radiates warmth and anchors grand spaces.</li>
              <li><strong>Terracotta & Ochre:</strong> Harmonizes with natural wood, leather, and clay plaster.</li>
              <li><strong>Ivory & Cream:</strong> Reflects natural light and opens compact interiors.</li>
            </ul>
          </div>
        </EditorialReveal>

        {/* Pillar 3 */}
        <EditorialReveal delay={0.03}>
          <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-7 sm:p-8 space-y-4 h-full">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-[#FAF8F3] border border-[#E6DDD0] flex items-center justify-center shrink-0">
                <VerticalLoomIcon className="w-5 h-5 text-[#5E0006]" />
              </div>
              <h2 className="font-editorial text-2xl text-[#221F1D] font-medium">
                Surface Texture & Pile Height
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#6F6861] leading-relaxed">
              The tactile experience of a carpet depends on yarn twist, knot density, and pile shearing height. Low-sheared piles (5-8 mm) provide razor-sharp motif clarity and effortless furniture sliding, making them favored in dining and corridor settings. Medium-to-plush piles (9-12 mm) soften room acoustics and invite bare-foot comfort in bedrooms and intimate lounges.
            </p>
            <ul className="text-xs text-[#221F1D]/90 space-y-1.5 list-disc list-inside pt-3 border-t border-[#E6DDD0]/70">
              <li><strong>Low Pile:</strong> Crisp motif definition, resilient under heavy chairs.</li>
              <li><strong>Medium Pile:</strong> Balanced comfort and everyday residential durability.</li>
              <li><strong>Textured Ribs:</strong> Modern organic feel with varied light refraction.</li>
            </ul>
          </div>
        </EditorialReveal>

        {/* Pillar 4 */}
        <EditorialReveal delay={0.08}>
          <div className="editorial-surface bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-7 sm:p-8 space-y-4 h-full">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-[#FAF8F3] border border-[#E6DDD0] flex items-center justify-center shrink-0">
                <ProportionScaleIcon className="w-5 h-5 text-[#C24A22]" />
              </div>
              <h2 className="font-editorial text-2xl text-[#221F1D] font-medium">
                Carpet Proportions & Spatial Flow
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#6F6861] leading-relaxed">
              A common interior design mistake is selecting a carpet that is too small, creating a &ldquo;floating island&rdquo; effect. Ideally, front sofa legs should rest securely on the rug perimeter with at least 30 to 45 cm of exposed floor between the carpet edge and surrounding room walls.
            </p>
            <ul className="text-xs text-[#221F1D]/90 space-y-1.5 list-disc list-inside pt-3 border-t border-[#E6DDD0]/70">
              <li><strong>Living Rooms:</strong> Either all seating legs or front legs on the carpet.</li>
              <li><strong>Dining Rooms:</strong> Carpet should extend 60 cm past table edges on all sides.</li>
              <li><strong>Hallways:</strong> Maintain 10-15 cm border of bare floor on both runner edges.</li>
            </ul>
          </div>
        </EditorialReveal>
      </div>

      {/* Carpet Terminology Glossary */}
      <EditorialReveal>
        <section className="bg-[#F4EFE6]/85 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-11 rounded-xs space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E6DDD0] pb-4">
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#8E7351] font-semibold">
                House Glossary
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium">
                Essential Carpet Terminology
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#6F6861] tabular-nums">
              06 Core Terms
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
            {GLOSSARY_ITEMS.map((item) => (
              <div key={item.term} className="space-y-1.5 border-t border-[#E6DDD0] pt-4">
                <h3 className="text-[11px] font-semibold text-[#5E0006] uppercase tracking-[0.16em]">
                  {item.term}
                </h3>
                <p className="text-xs text-[#6F6861] leading-relaxed">
                  {item.definition}
                </p>
              </div>
            ))}
          </div>
        </section>
      </EditorialReveal>

      {/* Questions to Ask Before Purchasing */}
      <EditorialReveal>
        <section className="bg-[#FFFFFF]/92 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-12 space-y-7">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium">
              Questions to Confirm Before Acquiring a Carpet
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6861] leading-relaxed">
              We encourage every client and interior professional to verify key practical details with our team prior to finalizing an order:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            {CONFIRM_QUESTIONS.map((q) => (
              <div key={q.num} className="p-5 bg-[#FAF8F3]/90 border border-[#E6DDD0] space-y-1.5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[11px] text-[#8E7351] tabular-nums">{q.num}</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5E0006]">
                    {q.title}
                  </span>
                </div>
                <p className="text-xs text-[#6F6861] leading-relaxed pl-6">{q.body}</p>
              </div>
            ))}
          </div>

          <div className="pt-3 text-center">
            <Link
              href="/contact"
              className="btn-luxury inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs whitespace-nowrap"
            >
              <span>Ask Our Team Directly</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </section>
      </EditorialReveal>
    </div>
  );
}
