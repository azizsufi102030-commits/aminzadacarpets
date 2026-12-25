/**
 * AMINZADA CARPETS — Homepage
 *
 * Luxury museum-grade editorial storefront integrating:
 * - Split architectural hero with smooth motion/react reveal
 * - AI Design Studio highlight showcase (Room Photo Matcher & Carpet Advisor)
 * - Curated collections & featured rugs galleries
 * - Heritage craftsmanship & natural dye photography band
 * - Architectural trade/hospitality banner & direct WhatsApp consultation
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from '../router/Router';
import { useCatalog } from '../services/catalogService';
import { ProductCard } from '../components/ProductCard';
import { CollectionCard } from '../components/CollectionCard';
import { GeometricDivider } from '../components/GeometricDivider';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { useStoreSettings } from '../services/settingsService';
import {
  ArrowRight,
  MessageCircle,
  Sparkles,
  Camera,
  Ruler,
  Compass,
} from 'lucide-react';
import { useUnitPreference } from '../context/UnitPreferenceContext';
import {
  GulMedallionIcon,
  VerticalLoomIcon,
  NaturalDyeIcon,
  OriginShieldIcon,
} from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import editorialHeroFallback from '../assets/images/editorial_hero_atelier_1798210652469.jpg';
import editorialLoomImage from '../assets/images/editorial_craft_loom_1798210651672.jpg';
import editorialWoolImage from '../assets/images/editorial_wool_dyes_1798210651594.jpg';
import editorialDiningImage from '../assets/images/editorial_dining_showcase_1798210653929.jpg';

const EDITORIAL_HERO_FALLBACK = editorialHeroFallback;
const EDITORIAL_LOOM_IMAGE = editorialLoomImage;
const EDITORIAL_WOOL_IMAGE = editorialWoolImage;
const EDITORIAL_DINING_IMAGE = editorialDiningImage;

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomePage() {
  const catalog = useCatalog();
  const settings = useStoreSettings();
  const { openSizeGuide } = useUnitPreference();
  const [heroSrc, setHeroSrc] = useState<string | null>(null);

  const collections = catalog.getAllCollections();
  const allProducts = catalog.getPublishedProducts();
  const featuredProducts = catalog.getFeaturedProducts(6);
  const generalWhatsAppUrl = buildGeneralWhatsAppUrl('Website Consultation Request');

  const resolvedHeroImage = heroSrc || settings.heroImageUrl || EDITORIAL_HERO_FALLBACK;

  return (
    <div className="space-y-20 sm:space-y-28 pb-24">
      {/* SECTION A: ARCHITECTURAL SPLIT HERO */}
      <section className="relative bg-transparent border-b border-[#E6DDD0]/80 overflow-x-clip">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              className="lg:col-span-5 space-y-6"
            >
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#5E0006]">
                {settings.heroEyebrow}
              </p>

              <h1 className="font-editorial text-5xl sm:text-6xl xl:text-[68px] font-medium tracking-tight text-[#221F1D] leading-[1.03]">
                {settings.heroHeading}
                <span className="block italic font-normal text-[#5E0006] mt-1">
                  {settings.heroHeadingAccent}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed max-w-md">
                {settings.heroSubheading}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center whitespace-nowrap bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs"
                >
                  <span>{settings.heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-2 shrink-0" />
                </Link>

                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center whitespace-nowrap bg-transparent hover:bg-[#F4EFE6] text-[#221F1D] hover:text-[#5E0006] border border-[#221F1D]/25 hover:border-[#5E0006] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-2 text-[#5E0006] shrink-0" />
                  <span>Try AI Room Matcher</span>
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#6F6861]">
                <button
                  type="button"
                  onClick={() => openSizeGuide('living')}
                  className="link-editorial inline-flex items-center gap-1.5 hover:text-[#5E0006] transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5 text-[#5E0006]" />
                  <span>Interactive Size Guide</span>
                </button>
                <span className="opacity-40">·</span>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial inline-flex items-center gap-1.5 hover:text-[#5E0006] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>Direct WhatsApp Desk</span>
                </a>
              </div>
            </motion.div>

            {/* Right Framed Editorial Photography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: EASE_EDITORIAL }}
              className="lg:col-span-7 relative"
            >
              <div className="hero-frame-drift relative bg-[#FFFFFF]/95 p-2.5 sm:p-3.5 border border-[#E6DDD0] shadow-[0_28px_68px_-32px_rgba(34,31,29,0.28)]">
                <div className="aspect-[16/11] sm:aspect-[16/10] overflow-hidden relative bg-[#F4EFE6]">
                  <img
                    src={resolvedHeroImage}
                    alt="AMINZADA CARPETS — Luxury Afghan Heritage Carpet in Architectural Living Interior"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (resolvedHeroImage !== EDITORIAL_HERO_FALLBACK) {
                        setHeroSrc(EDITORIAL_HERO_FALLBACK);
                      }
                    }}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="flex items-center justify-between pt-3 px-1 text-[10px] uppercase tracking-[0.18em] text-[#6F6861]">
                  <span>Curated Afghan Heritage</span>
                  <span>Direct Gallery Sourcing</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION B: BRAND PHILOSOPHY */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6"
      >
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
          House Philosophy
        </p>
        <h2 className="font-editorial text-3xl sm:text-5xl text-[#221F1D] font-medium leading-tight">
          A Tradition Woven Into Every Detail
        </h2>

        <GeometricDivider variant="medallion" />

        <p className="text-base sm:text-lg text-[#221F1D]/85 leading-relaxed font-light max-w-3xl mx-auto">
          A fine carpet anchors a room in quiet permanence. Our collection celebrates expressive geometric motifs, heirloom medallions, and grounded mineral palettes—curated for homes, galleries, and hospitality interiors.
        </p>

        <div className="pt-2">
          <Link
            href="/about"
            className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E0006] hover:text-[#9B0F06] transition-colors pb-1"
          >
            <span>Discover Our Heritage</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Link>
        </div>

        {/* Bespoke Heritage Icon Pillars */}
        <div className="pt-10 border-t border-[#E6DDD0]/80 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-xs bg-[#FFFFFF]/90 border border-[#E6DDD0] flex items-center justify-center text-[#5E0006]">
              <VerticalLoomIcon className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl text-[#221F1D] font-medium">Hand-Loomed Character</h3>
            <p className="text-xs text-[#6F6861] leading-relaxed max-w-xs mx-auto">
              Four curated perspectives per piece—front, weave back, pile closeup, and detail motif.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-xs bg-[#FFFFFF]/90 border border-[#E6DDD0] flex items-center justify-center text-[#C24A22]">
              <NaturalDyeIcon className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl text-[#221F1D] font-medium">Harmonious Mineral Palettes</h3>
            <p className="text-xs text-[#6F6861] leading-relaxed max-w-xs mx-auto">
              Deep madder burgundy, warm terracotta, ochre, and ivory grounded for enduring interiors.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-xs bg-[#FFFFFF]/90 border border-[#E6DDD0] flex items-center justify-center text-[#5E0006]">
              <OriginShieldIcon className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl text-[#221F1D] font-medium">Verified Before Purchase</h3>
            <p className="text-xs text-[#6F6861] leading-relaxed max-w-xs mx-auto">
              Exact measurements, fiber composition, and care confirmed directly via WhatsApp or email.
            </p>
          </div>
        </div>
      </motion.section>

      {/* SECTION C: FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DDD0] pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
              Curated Archive
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] text-[#221F1D] font-medium mt-1">
              Signature Collections
            </h2>
          </div>
          <Link
            href="/collections"
            className="link-editorial text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] hover:text-[#9B0F06] inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>View All Collections</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {collections.map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      </section>

      {/* SECTION D: AI DESIGN STUDIO SHOWCASE */}
      <section className="bg-charcoal-atelier text-[#FAF8F3] border-y border-[#5E0006]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
              className="lg:col-span-5 space-y-6"
            >
              <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#EED9B9] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Design Studio</span>
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-[#FAF8F3]">
                Match Any Room Photo With Our Rugs
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F3]/75 leading-relaxed font-light">
                Upload a photo of your living room, dining hall, or suite. Our AI studio reads your light, wood tone, and palette to suggest ideal carpet dimensions and harmonious designs directly from our live catalog—or chat with the Carpet Advisor for personal guidance.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#EED9B9] text-xs uppercase tracking-[0.14em] font-semibold">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Room Matcher</span>
                  </div>
                  <p className="text-xs text-[#FAF8F3]/65 leading-relaxed">
                    Extracts palette swatches, ideal scale, and furniture placement tips.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#EED9B9] text-xs uppercase tracking-[0.14em] font-semibold">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Carpet Advisor</span>
                  </div>
                  <p className="text-xs text-[#FAF8F3]/65 leading-relaxed">
                    Ask about sizing in cm or ft, motifs, layering, and care requirements.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/studio"
                  className="inline-flex items-center bg-[#EED9B9] hover:bg-[#FAF8F3] text-[#221F1D] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs"
                >
                  <span>Open AI Design Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
              className="lg:col-span-7"
            >
              <div className="relative overflow-hidden border border-white/15 bg-[#1A1817]">
                <img
                  src={EDITORIAL_DINING_IMAGE}
                  alt="Warm architectural dining room anchored by a hand-knotted Afghan heritage rug"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover object-center"
                />
                <div className="grid grid-cols-3 border-t border-white/10 divide-x divide-white/10 bg-[#1B1917] text-[10px] uppercase tracking-[0.16em] text-[#FAF8F3]/80">
                  <div className="px-4 py-3">
                    <span className="block text-[#EED9B9]/70 text-[9px]">Step 01</span>
                    <span className="font-medium mt-0.5 block">Upload Space</span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="block text-[#EED9B9]/70 text-[9px]">Step 02</span>
                    <span className="font-medium mt-0.5 block">Read Palette</span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="block text-[#EED9B9]/70 text-[9px]">Step 03</span>
                    <span className="font-medium mt-0.5 block">Match Live Rugs</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION E: FEATURED RUGS & CARPETS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DDD0] pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
              Selected Pieces
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] text-[#221F1D] font-medium mt-1">
              Featured Rugs & Carpets
            </h2>
          </div>
          <Link
            href="/products"
            className="link-editorial text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] hover:text-[#9B0F06] inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>
              Browse All {allProducts.length} {allProducts.length === 1 ? 'Design' : 'Designs'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {featuredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* SECTION F: CRAFTSMANSHIP & NATURAL DYES EDITORIAL BAND */}
      <section className="bg-[#FFFFFF]/85 backdrop-blur-[2px] border-y border-[#E6DDD0] py-16 sm:py-24">
        <EditorialReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
                Materiality & Craft
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#221F1D] font-medium leading-[1.08]">
                A Carpet Changes the Quiet Rhythm of a Room
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm text-[#6F6861] leading-relaxed">
                From tensioned vertical looms to mineral-rich wool skeins dyed in madder, walnut, and ochre, every knot shapes acoustics, light absorption, and architectural balance.
              </p>
              <Link
                href="/craftsmanship"
                className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E0006] hover:text-[#9B0F06] pb-1"
              >
                <span>Explore Craftsmanship Guide</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <figure className="group space-y-3">
              <div className="aspect-[4/3] overflow-hidden bg-[#F4EFE6] border border-[#E6DDD0]">
                <img
                  src={EDITORIAL_LOOM_IMAGE}
                  alt="Artisan hands tying wool knots on a vertical heritage carpet loom"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center gallery-image-zoom"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 border-b border-[#E6DDD0]/70 pb-3">
                <span className="font-editorial text-xl text-[#221F1D]">Hand-Tied Architecture</span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6F6861]">
                  Vertical Loom
                </span>
              </figcaption>
            </figure>

            <figure className="group space-y-3">
              <div className="editorial-surface aspect-[4/3] overflow-hidden bg-[#F4EFE6] border border-[#E6DDD0]">
                <img
                  src={EDITORIAL_WOOL_IMAGE}
                  alt="Natural dyed wool yarn skeins in madder burgundy, terracotta, ochre, and indigo"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center gallery-image-zoom"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 border-b border-[#E6DDD0]/70 pb-3">
                <span className="font-editorial text-xl text-[#221F1D] inline-flex items-center gap-2">
                  <GulMedallionIcon className="w-4 h-4 text-[#C24A22] shrink-0" />
                  Depth of Palette
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6F6861]">
                  Natural Pigments
                </span>
              </figcaption>
            </figure>
          </div>
        </EditorialReveal>
      </section>

      {/* SECTION G: TRADE & DIRECT CONSULTATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E6DDD0] overflow-hidden">
          <div className="lg:col-span-7 bg-[#5E0006] text-[#FAF8F3] p-8 sm:p-12 lg:p-16 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#EED9B9] font-semibold">
              B2B & Trade Partners
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight">
              For Designers, Retailers & Hospitality Spaces
            </h2>
            <p className="text-sm sm:text-base text-[#FAF8F3]/80 leading-relaxed font-light max-w-xl">
              Sourcing for a private residence, boutique showroom, or hospitality commission? Share your dimensions and moodboard to receive curated options and project lead times.
            </p>
            <div className="pt-2">
              <Link
                href="/wholesale"
                className="inline-flex items-center bg-[#FAF8F3] hover:bg-[#EED9B9] text-[#221F1D] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs"
              >
                <span>{settings.heroSecondaryCtaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F4EFE6] p-8 sm:p-12 lg:p-14 flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
                Private Consultation
              </p>
              <h3 className="font-editorial text-3xl text-[#221F1D] font-medium leading-snug">
                Find the Right Carpet for Your Space
              </h3>
              <p className="text-sm text-[#6F6861] leading-relaxed">
                Confirm dimensions, request additional weaver photos, or arrange a tailored quote directly with our team.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                <span>Inquire on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="w-full inline-flex items-center justify-center bg-transparent hover:bg-[#FFFFFF] text-[#221F1D] border border-[#221F1D]/25 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
