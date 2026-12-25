/**
 * AMINZADA CARPETS — Product Card
 *
 * Clean gallery-first presentation inspired by fine handmade rug houses:
 * borderless tall portrait rug frame, crisp bottom-right status badge,
 * and centered editorial typography underneath.
 */

import React from 'react';
import { Product } from '../types';
import { Link } from '../router/Router';
import { MessageCircle, ArrowRight, Heart } from 'lucide-react';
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
      <div className="relative aspect-[3/4] bg-[#FFFFFF] overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full"
        >
          <img
            src={frontImage.url}
            alt={frontImage.alt}
            loading="lazy"
            className={`w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out ${
              availability.isSold ? 'opacity-75 grayscale-[20%]' : ''
            }`}
          />

          <div className="absolute inset-0 bg-[#252321]/0 group-hover:bg-[#252321]/5 transition-colors duration-300 pointer-events-none" />
        </Link>

        {/* Top-Right Wishlist Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `Remove ${product.name} from saved rugs` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          title={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 flex items-center justify-center rounded-full shadow-xs transition-colors cursor-pointer ${
            saved
              ? 'bg-[#5E0006] text-[#FAF8F3]'
              : 'bg-[#FAF8F3]/90 text-[#252321] hover:bg-[#FAF8F3] hover:text-[#5E0006]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom-Right Editorial Availability Badge */}
        <span
          className={`pointer-events-none absolute bottom-2 right-2 sm:bottom-3 sm:right-3 text-[9px] sm:text-[10px] uppercase tracking-[0.16em] font-medium px-2.5 py-1 shadow-xs ${availability.badgeClass}`}
        >
          {availability.label}
        </span>
      </div>

      {/* Centered Editorial Caption Below Image */}
      <div className="pt-3 sm:pt-4 px-1 flex-1 flex flex-col justify-between items-center text-center">
        <div className="w-full space-y-1.5">
          <p className="text-[9px] sm:text-[11px] uppercase tracking-[0.16em] text-[#77716B] font-medium line-clamp-1">
            {product.collectionName}
          </p>

          <h3 className="font-editorial text-xs sm:text-sm md:text-[15px] uppercase tracking-[0.06em] font-medium text-[#252321] group-hover:text-[#5E0006] transition-colors leading-snug line-clamp-2">
            <Link href={`/products/${product.slug}`}>
              {displayHeading}
            </Link>
          </h3>

          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#77716B]">
            SKU: {product.sku}
          </p>
        </div>

        {/* Quiet Action Strip */}
        <div className="mt-2.5 pt-2 flex items-center justify-center gap-3">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E0006] hover:text-[#9B0F06] transition-colors"
          >
            <span>View Details</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${product.name} via WhatsApp`}
            className="inline-flex items-center text-[#5E0006] hover:text-[#25D366] transition-colors p-1"
            title="Inquire on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
