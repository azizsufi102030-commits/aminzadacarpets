/**
 * AMINZADA CARPETS — Product Detail Page
 * 
 * Complies with Section 9 & Section 10:
 * - Breadcrumb navigation: Home -> Collections -> Collection -> Product
 * - 4-photo gallery (front, back, near, detail) with lightbox
 * - Technical specifications table (explicit 'Contact us to confirm' for unconfirmed fields)
 * - Size selection supporting WhatsApp & quote prefill
 * - Compliant WhatsApp inquiry button with exact message encoding
 * - Related products from same collection
 * - Buyer verification disclosure notice
 */

import React, { useState, useEffect } from 'react';
import { useRouter, Link } from '../router/Router';
import { catalogService, useCatalog } from '../services/catalogService';
import { ProductGallery } from '../components/ProductGallery';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { GeometricDivider } from '../components/GeometricDivider';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import {
  getPrimaryDimensions,
  getProductDisplayHeading,
  getAvailabilityBadge,
} from '../utils/productDisplay';
import { useWishlist } from '../context/WishlistContext';
import { useUnitPreference } from '../context/UnitPreferenceContext';
import { formatDimensionForUnit, getAlternateUnitDimension } from '../utils/dimensions';
import { MessageCircle, FileText, ArrowLeft, ShieldAlert, Check, HelpCircle, Heart, Ruler, Share2, Link2, Sparkles } from 'lucide-react';

export function ProductDetailPage() {
  const catalog = useCatalog();
  const { isSaved, toggleSaved } = useWishlist();
  const { unit, setUnit, openSizeGuide } = useUnitPreference();
  const { params } = useRouter();
  const slug = params.slug || '';
  const product = catalog.getProductBySlug(slug);

  const [selectedSize, setSelectedSize] = useState<string>(() => {
    return product && product.availableSizes.length > 0 ? product.availableSizes[0] : '';
  });
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!copiedLink) return;
    const timer = window.setTimeout(() => setCopiedLink(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copiedLink]);

  useEffect(() => {
    if (product && product.availableSizes.length > 0) {
      if (!selectedSize || !product.availableSizes.includes(selectedSize)) {
        setSelectedSize(product.availableSizes[0]);
      }
    }
  }, [product, selectedSize]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <h1 className="font-editorial text-3xl text-[#5E0006]">Product Not Found</h1>
        <p className="text-sm text-[#77716B]">The carpet design you are looking for does not exist in our catalog.</p>
        <div>
          <Link
            href="/products"
            className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#5E0006] border-b border-[#5E0006] pb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            <span>Return to All Products</span>
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts = catalog.getRelatedProducts(product.id, 3);
  const collection = catalog.getCollectionBySlug(product.collectionId) || 
    catalog.getAllCollections().find(c => c.id === product.collectionId);

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://aminzada.pages.dev/products/${product.slug}`;

  const whatsappUrl = buildProductWhatsAppUrl({
    productName: product.name,
    sku: product.sku,
    collectionName: product.collectionName,
    selectedSize: selectedSize || undefined,
    productUrl: shareUrl
  });

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedLink(true);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${product.name} | AMINZADA CARPETS`,
          text: `Explore ${product.name} (${product.sku}) at AMINZADA CARPETS`,
          url: shareUrl
        });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') {
          return;
        }
      }
    }
    await handleCopyLink();
  };

  const quoteUrl = `/request-a-quote?product=${encodeURIComponent(product.name)}&sku=${encodeURIComponent(product.sku)}&collection=${encodeURIComponent(product.collectionName)}&size=${encodeURIComponent(selectedSize || 'Size to be confirmed')}`;

  const renderSpecValue = (value: string | null | undefined, unconfirmedLabel: string = 'Contact us to confirm') => {
    if (value && value.trim().length > 0) {
      return <span className="text-[#252321] font-medium">{value}</span>;
    }
    return (
      <span className="inline-flex items-center text-[#77716B] italic text-xs">
        <HelpCircle className="w-3 h-3 text-[#D53E0F] mr-1 shrink-0" />
        {unconfirmedLabel}
      </span>
    );
  };

  const displayHeading = getProductDisplayHeading(product, unit);
  const rawPrimaryDimension = getPrimaryDimensions(product);
  const primaryDimension = rawPrimaryDimension ? formatDimensionForUnit(rawPrimaryDimension, unit) : '';
  const altPrimaryDimension = rawPrimaryDimension ? getAlternateUnitDimension(rawPrimaryDimension, unit) : '';
  const availability = getAvailabilityBadge(product.availabilityStatus);
  const saved = isSaved(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-12">
      
      {/* SECTION A: BREADCRUMBS */}
      <Breadcrumbs
        items={[
          { label: 'Collections', href: '/collections' },
          { label: product.collectionName, href: collection ? `/collections/${collection.slug}` : '/collections' },
          { label: product.name }
        ]}
      />

      {/* PRIMARY PRODUCT HERO & GALLERY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-12 items-start">
        
        {/* Header: Centered above tall rug image on mobile/tablet (matches reference), top-right on desktop */}
        <div className="order-1 lg:order-none lg:col-start-7 lg:col-span-6 lg:row-start-1 text-center lg:text-left space-y-2.5 sm:space-y-3">
          {primaryDimension ? (
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#77716B] font-normal">
              {primaryDimension}
              {altPrimaryDimension ? <span className="text-[#77716B]/75"> · ({altPrimaryDimension})</span> : null}
            </p>
          ) : (
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#77716B] font-mono">
              SKU: {product.sku}
            </p>
          )}

          <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.06em] font-medium text-[#252321] leading-snug max-w-xl mx-auto lg:mx-0">
            {displayHeading}
          </h1>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-0.5">
            <Link
              href={collection ? `/collections/${collection.slug}` : '/collections'}
              className="text-[11px] uppercase tracking-[0.18em] text-[#77716B] hover:text-[#5E0006] transition-colors font-medium"
            >
              {product.collectionName}
            </Link>
            <span className="text-[#EED9B9]">•</span>
            <span className="text-[11px] uppercase tracking-wider text-[#77716B] font-mono">
              SKU: {product.sku}
            </span>
          </div>
        </div>

        {/* Left Column on Desktop / Center Visual on Mobile & Tablet: Tall 4-Photo Gallery */}
        <div className="order-2 lg:order-none lg:col-start-1 lg:col-span-6 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-28">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Right Column Details & Direct Actions */}
        <div className="order-3 lg:order-none lg:col-start-7 lg:col-span-6 lg:row-start-2 space-y-6">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <span className="text-xs uppercase tracking-wider bg-[#FFFFFF] text-[#5E0006] border border-[#EED9B9] px-2.5 py-1 rounded-xs font-medium">
              {product.pattern}
            </span>
            <span className={`text-xs uppercase tracking-wider px-2.5 py-1 rounded-xs font-medium ${availability.badgeClass}`}>
              {availability.label}
            </span>
          </div>

          {/* Short Description */}
          <p className="text-sm text-[#77716B] leading-relaxed text-center lg:text-left">
            {product.shortDescription}
          </p>

          {/* Color Palette Indicators */}
          <div className="pt-2 border-t border-[#EED9B9]/60">
            <p className="text-[11px] uppercase tracking-wider text-[#77716B] font-semibold mb-2">
              Primary Palette
            </p>
            <div className="flex flex-wrap gap-1.5">
              {product.primaryColors.map((color, idx) => (
                <span
                  key={idx}
                  className="bg-[#FFFFFF] border border-[#EED9B9] text-[#252321] px-2.5 py-1 text-xs rounded-xs font-light"
                >
                  {color}
                </span>
              ))}
            </div>
          </div>

          {/* Available Sizes Selection */}
          {product.availableSizes.length > 0 && (
            <div className="pt-2 border-t border-[#EED9B9]/60">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="block text-[11px] uppercase tracking-wider text-[#77716B] font-semibold">
                  Available Dimensions / Format
                </label>

                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Dimension unit"
                    className="inline-flex border border-[#EED9B9] bg-[#FAF8F3] rounded-xs overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setUnit('cm')}
                      aria-pressed={unit === 'cm'}
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                        unit === 'cm'
                          ? 'bg-[#5E0006] text-[#FAF8F3]'
                          : 'text-[#252321] hover:text-[#5E0006]'
                      }`}
                    >
                      cm
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnit('ft')}
                      aria-pressed={unit === 'ft'}
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                        unit === 'ft'
                          ? 'bg-[#5E0006] text-[#FAF8F3]'
                          : 'text-[#252321] hover:text-[#5E0006]'
                      }`}
                    >
                      ft
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSizeGuide('living')}
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-[#5E0006] hover:text-[#9B0F06] underline underline-offset-2 cursor-pointer"
                  >
                    <Ruler className="w-3 h-3" />
                    <span>Size Guide</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {product.availableSizes.map((sizeOption, idx) => {
                  const isChecked = selectedSize === sizeOption;
                  const formatted = formatDimensionForUnit(sizeOption, unit) || sizeOption;
                  const alt = getAlternateUnitDimension(sizeOption, unit);
                  return (
                    <label
                      key={idx}
                      className={`flex items-center justify-between p-2.5 border text-xs cursor-pointer rounded-xs transition-colors ${
                        isChecked
                          ? 'border-[#5E0006] bg-[#FAF8F3] text-[#5E0006] font-medium'
                          : 'border-[#EED9B9] bg-[#FFFFFF] text-[#252321] hover:border-[#D53E0F]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="product-size"
                          value={sizeOption}
                          checked={isChecked}
                          onChange={() => setSelectedSize(sizeOption)}
                          className="text-[#5E0006] focus:ring-[#5E0006]"
                        />
                        <span>
                          {formatted}
                          {alt ? (
                            <span className="text-[#77716B] font-normal ml-1.5">({alt})</span>
                          ) : null}
                        </span>
                      </div>
                      {isChecked && <Check className="w-3.5 h-3.5 text-[#5E0006]" />}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="pt-4 border-t border-[#EED9B9] space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center bg-[#25D366] hover:bg-[#20ba59] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-widest transition-colors rounded-xs shadow-xs"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              <span>Inquire on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => toggleSaved(product.id, selectedSize || undefined)}
              aria-pressed={saved}
              className={`w-full flex items-center justify-center border py-3 px-6 text-xs font-semibold uppercase tracking-widest transition-colors rounded-xs cursor-pointer ${
                saved
                  ? 'bg-[#FAF8F3] border-[#5E0006] text-[#5E0006]'
                  : 'bg-[#FFFFFF] border-[#EED9B9] text-[#252321] hover:border-[#5E0006] hover:text-[#5E0006]'
              }`}
            >
              <Heart className={`w-4 h-4 mr-2 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved to Wishlist' : 'Save to Wishlist'}</span>
            </button>

            <Link
              href={quoteUrl}
              className="w-full flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] py-3.5 px-6 text-xs font-semibold uppercase tracking-widest transition-colors rounded-xs shadow-xs"
            >
              <FileText className="w-4 h-4 mr-2" />
              <span>Ask About This Carpet / Quote</span>
            </Link>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 bg-[#FFFFFF] border border-[#EED9B9] hover:border-[#5E0006] text-[#252321] hover:text-[#5E0006] py-2.5 px-4 text-[11px] font-semibold uppercase tracking-wider transition-colors rounded-xs cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>Share Rug</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className={`flex items-center justify-center gap-1.5 border py-2.5 px-4 text-[11px] font-semibold uppercase tracking-wider transition-colors rounded-xs cursor-pointer ${
                  copiedLink
                    ? 'bg-[#25D366]/10 border-[#25D366] text-[#15803d]'
                    : 'bg-[#FFFFFF] border-[#EED9B9] hover:border-[#5E0006] text-[#252321] hover:text-[#5E0006]'
                }`}
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <Link
              href={`/studio?tab=matcher&rug=${encodeURIComponent(product.name)}`}
              className="w-full flex items-center justify-center gap-2 bg-[#F4EFE6] border border-[#E6DDD0] hover:border-[#5E0006] text-[#221F1D] hover:text-[#5E0006] py-2.5 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors rounded-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#5E0006] shrink-0" />
              <span>Match With My Room (AI Studio)</span>
            </Link>

            {collection && (
              <div className="text-center pt-2">
                <Link
                  href={`/collections/${collection.slug}`}
                  className="text-xs text-[#77716B] hover:text-[#5E0006] transition-colors"
                >
                  ← Back to {collection.name}
                </Link>
              </div>
            )}
          </div>

          {/* Section G: Information Note */}
          <div className="p-4 bg-[#FAF8F3] border border-[#EED9B9] rounded-xs flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-[#D53E0F] shrink-0 mt-0.5" />
            <p className="text-xs text-[#77716B] leading-relaxed">
              <strong>Product Information Note:</strong> Specifications, dimensions, materials, availability, and care requirements should be confirmed with our team before purchase.
            </p>
          </div>

        </div>

      </div>

      {/* DETAILED SPECIFICATIONS SECTION */}
      <section className="bg-[#FFFFFF] border border-[#EED9B9] p-6 sm:p-10 rounded-xs space-y-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#D53E0F] font-semibold">
            Technical Details
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#252321] font-medium mt-1">
            Product Specifications
          </h2>
        </div>

        {/* Full Editorial Description */}
        <div className="space-y-3 border-b border-[#FAF8F3] pb-6">
          <h3 className="text-xs uppercase tracking-wider text-[#77716B] font-semibold">
            Architectural Character & Living Composure
          </h3>
          <p className="text-sm text-[#252321]/90 leading-relaxed font-light">
            {product.fullDescription}
          </p>
        </div>

        {/* Specifications Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-xs">
          
          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Product Name</span>
            <span className="font-medium text-[#252321]">{product.name}</span>
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Catalog SKU</span>
            <span className="font-mono font-medium text-[#5E0006]">{product.sku}</span>
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Collection</span>
            <span className="font-medium text-[#252321]">{product.collectionName}</span>
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Quality</span>
            {renderSpecValue(product.quality)}
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Materials</span>
            {renderSpecValue(product.materials)}
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Pile Type</span>
            {renderSpecValue(product.pileType)}
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Country of Origin</span>
            {renderSpecValue(product.countryOfOrigin, 'Verified upon inquiry per piece')}
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Washing Type</span>
            {renderSpecValue(product.washingType)}
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Primary Dimensions</span>
            <span className="font-medium text-[#252321]">
              {primaryDimension || 'Contact us to confirm'}
              {altPrimaryDimension ? ` (${altPrimaryDimension})` : ''}
            </span>
          </div>

          <div className="flex justify-between py-2.5 border-b border-[#FAF8F3]">
            <span className="text-[#77716B] uppercase tracking-wider">Availability Status</span>
            <span className="text-[#5E0006] font-medium uppercase tracking-wider">
              {availability.label}
            </span>
          </div>

        </div>
      </section>

      {/* RELATED PRODUCTS SECTION */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-6">
          <div className="border-b border-[#EED9B9] pb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#D53E0F] font-semibold">
                Complementary Pieces
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#252321] font-medium mt-1">
                Related Carpets
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold uppercase tracking-wider text-[#5E0006] hover:text-[#9B0F06]"
            >
              All Designs →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
