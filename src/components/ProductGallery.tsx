/**
 * AMINZADA CARPETS — Product Gallery & Lightbox
 *
 * Tall portrait rug gallery with centered multi-view thumbnails below
 * matching reference editorial layout, smooth desktop hover-zoom for knot
 * inspection, mobile left/right touch swipe, and accessible keyboard lightbox.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ProductImage } from '../types';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn } from 'lucide-react';

interface ProductGalleryProps {
  images: [ProductImage, ProductImage, ProductImage, ProductImage];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  // Desktop hover zoom state
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Touch swipe tracking (shared logic for main frame & lightbox)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeImage = images[selectedIndex] || images[0];

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
    setIsHoverZooming(false);
  };

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setIsHoverZooming(false);
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setIsHoverZooming(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only enable hover zoom for mouse/fine pointers
    if (typeof window !== 'undefined' && window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    if (!isHoverZooming) setIsHoverZooming(true);
  };

  const handleMouseLeave = () => {
    setIsHoverZooming(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Ignore vertical scrolls or tiny taps
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) {
      setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    } else {
      setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }
    setIsHoverZooming(false);
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLightboxOpen, images.length]);

  const roleNameMap: Record<string, string> = {
    front: 'Front View',
    back: 'Back / Weave',
    near: 'Near / Pile',
    detail: 'Detail Motif',
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Primary Portrait Display Frame — Hover Zoom + Touch Swipe */}
      <div
        className="relative group bg-transparent overflow-hidden aspect-[3/4] flex items-center justify-center select-none touch-pan-y"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {imageErrors[selectedIndex] ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-[#77716B]">
            <span className="text-sm font-medium uppercase tracking-wider text-[#5E0006]">
              Image slot: {roleNameMap[activeImage.role]}
            </span>
            <p className="mt-2 text-xs">
              Authentic image to be uploaded by catalog administrator.
            </p>
          </div>
        ) : (
          <img
            src={activeImage.url}
            alt={activeImage.alt}
            onError={() =>
              setImageErrors((prev) => ({ ...prev, [selectedIndex]: true }))
            }
            onClick={() => setIsLightboxOpen(true)}
            style={
              isHoverZooming
                ? {
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: 'scale(1.9)',
                  }
                : undefined
            }
            className="w-full h-full object-contain cursor-zoom-in transition-transform duration-150 ease-out will-change-transform"
          />
        )}

        {/* Subtle Zoom Hint (desktop hover only when not zooming) */}
        {!imageErrors[selectedIndex] && (
          <span className="pointer-events-none hidden lg:inline-flex items-center gap-1 absolute bottom-3 left-3 bg-[#FAF8F3]/90 text-[#77716B] px-2.5 py-1 rounded-xs text-[10px] uppercase tracking-wider shadow-xs opacity-75 group-hover:opacity-0 transition-opacity">
            <ZoomIn className="w-3 h-3 text-[#5E0006]" />
            <span>Hover to zoom</span>
          </span>
        )}

        {/* Subtle Lightbox Trigger Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsLightboxOpen(true);
          }}
          aria-label={`Open full-screen lightbox for ${productName} (${roleNameMap[activeImage.role]})`}
          className="absolute bottom-3 right-3 bg-[#FAF8F3]/90 hover:bg-[#FFFFFF] text-[#252321] hover:text-[#5E0006] p-2 rounded-xs shadow-xs opacity-85 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Previous & Next overlay buttons */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous image"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 bg-[#FAF8F3]/90 hover:bg-[#FFFFFF] text-[#252321] p-1.5 rounded-full shadow-xs opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity focus:opacity-100 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next image"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-[#FAF8F3]/90 hover:bg-[#FFFFFF] text-[#252321] p-1.5 rounded-full shadow-xs opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity focus:opacity-100 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Caption & Dot Indicator */}
      <div className="mt-3 text-center space-y-1.5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#77716B]">
          {roleNameMap[activeImage.role]}
          {activeImage.caption ? (
            <span className="hidden sm:inline"> — {activeImage.caption}</span>
          ) : null}
        </p>
        <div className="flex sm:hidden items-center justify-center gap-1.5">
          {images.map((img, i) => (
            <button
              key={img.role + i}
              type="button"
              onClick={() => handleThumbnailClick(i)}
              aria-label={`Show image ${i + 1}: ${roleNameMap[img.role]}`}
              className={`h-1.5 rounded-full transition-all ${
                i === selectedIndex ? 'w-5 bg-[#5E0006]' : 'w-1.5 bg-[#EED9B9]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Centered Multi-View Thumbnails */}
      <div className="mt-3.5 grid grid-cols-4 gap-2.5 sm:gap-3 max-w-md mx-auto">
        {images.map((img, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={`${img.role}-${idx}`}
              type="button"
              onClick={() => handleThumbnailClick(idx)}
              aria-label={`View ${roleNameMap[img.role]} of ${productName}`}
              aria-current={isSelected ? 'true' : undefined}
              className={`relative aspect-[3/4] bg-[#FFFFFF] overflow-hidden border transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#5E0006] ring-1 ring-[#5E0006] opacity-100'
                  : 'border-[#EED9B9] opacity-70 hover:opacity-100 hover:border-[#D53E0F]'
              }`}
            >
              {imageErrors[idx] ? (
                <div className="w-full h-full flex items-center justify-center text-[9px] uppercase tracking-wider text-[#77716B] p-1 text-center">
                  {roleNameMap[img.role]}
                </div>
              ) : (
                <img
                  src={img.url}
                  alt={img.alt}
                  className="w-full h-full object-cover object-center"
                  onError={() =>
                    setImageErrors((prev) => ({ ...prev, [idx]: true }))
                  }
                />
              )}
              <span className="absolute inset-x-0 bottom-0 bg-[#252321]/70 text-[#FAF8F3] text-[8px] sm:text-[9px] uppercase tracking-wider py-0.5 text-center">
                {img.role}
              </span>
            </button>
          );
        })}
      </div>

      {/* Accessible Full-Screen Lightbox with Swipe & Keyboard Nav */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} full-screen photo gallery`}
          className="fixed inset-0 z-[10001] bg-[#1A1817]/95 flex flex-col items-center justify-between p-4 sm:p-6"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div
            className="w-full max-w-5xl flex items-center justify-between text-[#FAF8F3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#EED9B9]">
                {roleNameMap[activeImage.role]} ({selectedIndex + 1} / {images.length})
              </p>
              <p className="font-editorial text-lg sm:text-xl leading-tight">
                {productName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close lightbox"
              className="p-2 text-[#FAF8F3]/80 hover:text-[#FFFFFF] bg-white/10 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Image */}
          <div
            className="relative flex-1 w-full max-w-5xl flex items-center justify-center my-4 select-none touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-0 sm:left-2 z-10 p-2.5 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={activeImage.url}
              alt={activeImage.alt}
              className="max-h-[75vh] max-w-full object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-0 sm:right-2 z-10 p-2.5 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Caption Footer */}
          <p
            className="text-xs text-[#FAF8F3]/75 text-center max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {activeImage.caption || activeImage.alt}
            <span className="block sm:hidden text-[10px] uppercase tracking-widest text-[#EED9B9]/70 mt-1">
              Swipe left or right to browse views
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
