/**
 * AMINZADA CARPETS — Product Card
 *
 * Museum-gallery presentation:
 * - Clean tall portrait image frame with subtle hover scale and broken-image fallback.
 * - Zero capsule clutter below the photo — quiet inline "Collection · SKU" metadata.
 * - Preserves one-tap wishlist saving and WhatsApp inquiry.
 */

import React, { useState } from 'react';
import { Product } from '../types';
import { Link } from '../router/Router';
import { MessageCircle, ArrowRight, Heart, ImageOff } from 'lucide-react';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import {
  getAvailabilityBadge,
  getProductDisplayHeading,
} from '../utils/productDisplay';
import { useWishlist } from '../context/WishlistContext';
import { useUnitPreference } from '../context/UnitPreferenceContext';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className = '' }: ProductCardProps) {
  const { isSaved, toggleSaved } = useWishlist();
  const { unit } = useUnitPreference();
  const [imageFailed, setImageFailed] = useState(false);

  const frontImage = product.images.find((img) => img.role === 'front') || product.images[0];
  const displayHeading = getProductDisplayHeading(product, unit);
  const availability = getAvailabilityBadge(product.availabilityStatus);
  const saved = isSaved(product.id);

  const whatsappUrl = buildProductWhatsAppUrl({
    productName: product.name,
    sku: product.sku,
    collectionName: product.collectionName,
    selectedSize: product.availableSizes[0] || undefined,
  });

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaved(product.id, product.availableSizes[0] || undefined);
  };

  return (
    <article className={`group flex flex-col bg-transparent ${className}`}>
      {/* Tall Vertical Rug Presentation Frame */}
      <div className="editorial-surface relative aspect-[3/4] bg-[#F4EFE6] overflow-hidden border border-[#E6DDD0]/80">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {imageFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#6F6861] gap-2">
              <ImageOff className="w-7 h-7 opacity-50" />
              <span className="font-editorial text-sm tracking-wide text-[#221F1D]">
                {product.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em]">Photo Updating</span>
            </div>
          ) : (
            <img
              src={frontImage.url}
              alt={frontImage.alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className={`w-full h-full object-cover object-center gallery-image-zoom ${
                availability.isSold ? 'opacity-75 grayscale-[25%]' : ''
              }`}
            />
          )}

          <div className="absolute inset-0 bg-[#221F1D]/0 group-hover:bg-[#221F1D]/[0.04] transition-colors duration-300 pointer-events-none" />
        </Link>

        {/* Top-Right Wishlist Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `Remove ${product.name} from saved rugs` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          title={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full shadow-xs transition-colors cursor-pointer ${
            saved
              ? 'bg-[#5E0006] text-[#FAF8F3]'
              : 'bg-[#FAF8F3]/92 text-[#221F1D] hover:bg-[#FAF8F3] hover:text-[#5E0006]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Subtle bottom-left status label (only for non-default or quiet presentation) */}
        <span
          className={`pointer-events-none absolute bottom-3 left-3 text-[9px] uppercase tracking-[0.18em] font-medium px-2.5 py-1 ${availability.badgeClass}`}
        >
          {availability.label}
        </span>
      </div>

      {/* Editorial Caption Below Image (zero-pill metadata) */}
      <div className="pt-4 px-0.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5 text-center sm:text-left">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#6F6861] font-medium line-clamp-1">
            {product.collectionName}
            <span className="mx-1.5 opacity-50">·</span>
            <span className="font-mono">{product.sku}</span>
          </p>

          <h3 className="font-editorial text-sm sm:text-base md:text-[17px] uppercase tracking-[0.05em] font-medium text-[#221F1D] group-hover:text-[#5E0006] transition-colors leading-snug line-clamp-2">
            <Link href={`/products/${product.slug}`}>{displayHeading}</Link>
          </h3>
        </div>

        {/* Quiet Action Strip */}
        <div className="mt-3 pt-2.5 border-t border-[#E6DDD0]/70 flex items-center justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="link-editorial inline-flex items-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] hover:text-[#9B0F06] transition-colors"
          >
            <span>Inspect Piece</span>
            <ArrowRight className="w-3 h-3 ml-1.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${product.name} via WhatsApp`}
            className="inline-flex items-center text-[#6F6861] hover:text-[#25D366] transition-colors p-1"
            title="Inquire on WhatsApp"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
