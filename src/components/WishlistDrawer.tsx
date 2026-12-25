/**
 * AMINZADA CARPETS — Saved Rugs (Wishlist) Slide-Over Drawer
 *
 * Lets shoppers review saved rugs across sessions and send a single
 * consolidated WhatsApp inquiry with sizes and direct links.
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Trash2, MessageCircle, Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCatalog } from '../services/catalogService';
import { Link } from '../router/Router';
import { buildWishlistWhatsAppUrl } from '../utils/whatsapp';
import { getAvailabilityBadge } from '../utils/productDisplay';
import { useUnitPreference } from '../context/UnitPreferenceContext';
import { formatDimensionForUnit } from '../utils/dimensions';

export function WishlistDrawer() {
  const { items, isDrawerOpen, closeDrawer, removeItem, clearAll, updateSize } = useWishlist();
  const { unit } = useUnitPreference();
  const catalog = useCatalog();
  const allProducts = catalog.getPublishedProducts();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen || typeof document === 'undefined') return null;

  const resolvedEntries = items
    .map((entry) => {
      const product = allProducts.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { entry, product };
    })
    .filter((item): item is { entry: (typeof items)[number]; product: (typeof allProducts)[number] } => Boolean(item));

  const whatsappUrl =
    resolvedEntries.length > 0
      ? buildWishlistWhatsAppUrl(
          resolvedEntries.map(({ entry, product }) => ({
            name: product.name,
            sku: product.sku,
            collectionName: product.collectionName,
            selectedSize: entry.selectedSize || product.availableSizes[0],
            slug: product.slug,
          }))
        )
      : '';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Rugs Wishlist"
      className="fixed inset-0 z-[10000] bg-[#252321]/70 backdrop-blur-xs flex justify-end"
      onClick={closeDrawer}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F3] h-full shadow-2xl flex flex-col border-l border-[#EED9B9]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#FFFFFF] border-b border-[#EED9B9] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#D53E0F] font-semibold">
              Saved Selection
            </p>
            <h2 className="font-editorial text-2xl text-[#252321] font-medium">
              Your Wishlist ({resolvedEntries.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close saved rugs drawer"
            className="p-2 text-[#252321] hover:text-[#5E0006] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {resolvedEntries.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#FFFFFF] border border-[#EED9B9] flex items-center justify-center text-[#5E0006]">
                <Heart className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-editorial text-xl text-[#252321]">
                  No rugs saved yet
                </h3>
                <p className="text-xs text-[#77716B] leading-relaxed">
                  Tap the heart icon on any carpet to build a shortlist and send a single inquiry on WhatsApp.
                </p>
              </div>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors"
              >
                <span>Browse Carpets</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          ) : (
            resolvedEntries.map(({ entry, product }) => {
              const frontImage =
                product.images.find((i) => i.role === 'front') || product.images[0];
              const badge = getAvailabilityBadge(product.availabilityStatus);

              return (
                <div
                  key={product.id}
                  className="bg-[#FFFFFF] border border-[#EED9B9] p-3 flex gap-3.5 items-start"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={closeDrawer}
                    className="w-20 aspect-[3/4] shrink-0 overflow-hidden bg-[#FAF8F3]"
                  >
                    <img
                      src={frontImage.url}
                      alt={frontImage.alt}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeDrawer}
                        className="font-editorial text-sm uppercase tracking-wider font-medium text-[#252321] hover:text-[#5E0006] leading-snug line-clamp-2"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-[#77716B] hover:text-[#D53E0F] p-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider">
                      <span className="text-[#77716B] font-mono">{product.sku}</span>
                      <span className={`px-1.5 py-0.5 ${badge.badgeClass}`}>
                        {badge.label}
                      </span>
                    </div>

                    {product.availableSizes.length > 0 && (
                      <div className="pt-1">
                        <label className="sr-only" htmlFor={`wish-size-${product.id}`}>
                          Preferred size for {product.name}
                        </label>
                        <select
                          id={`wish-size-${product.id}`}
                          value={entry.selectedSize || product.availableSizes[0]}
                          onChange={(e) => updateSize(product.id, e.target.value)}
                          className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-2 py-1 text-[11px] text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                        >
                          {product.availableSizes.map((s) => (
                            <option key={s} value={s}>
                              {formatDimensionForUnit(s, unit) || s}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer CTA */}
        {resolvedEntries.length > 0 && (
          <div className="p-5 bg-[#FFFFFF] border-t border-[#EED9B9] space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center bg-[#25D366] hover:bg-[#20ba59] text-white py-3 px-4 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              <span>Inquire About {resolvedEntries.length} Saved {resolvedEntries.length === 1 ? 'Rug' : 'Rugs'}</span>
            </a>

            <button
              type="button"
              onClick={clearAll}
              className="w-full py-2 text-[11px] uppercase tracking-wider text-[#77716B] hover:text-[#D53E0F] transition-colors font-medium"
            >
              Clear Saved List
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
