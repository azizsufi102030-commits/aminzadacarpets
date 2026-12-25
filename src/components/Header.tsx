/**
 * AMINZADA CARPETS — Header & Navigation
 *
 * Refined 3-zone top bar contract:
 * - Preserves original uploaded AMINZADA CARPETS logo verbatim.
 * - Six crisp, single-line editorial navigation links including AI Studio.
 * - Smooth motion/react accessible mobile drawer with Escape handling.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useRouter } from '../router/Router';
import { BUSINESS_CONFIG } from '../config/business';
import { Menu, X, ArrowUpRight, Heart, Sparkles } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useStoreSettings } from '../services/settingsService';

const DESKTOP_NAV_LINKS = [
  { label: 'Collections', href: '/collections' },
  { label: 'Catalog', href: '/products' },
  { label: 'AI Studio', href: '/studio', isFeatured: true },
  { label: 'Craft', href: '/craftsmanship' },
  { label: 'Trade', href: '/wholesale' },
  { label: 'Contact', href: '/contact' },
];

const MOBILE_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Collections', href: '/collections' },
  { label: 'Catalog', href: '/products' },
  { label: 'AI Design Studio', href: '/studio', isFeatured: true },
  { label: 'About Us', href: '/about' },
  { label: 'Craftsmanship', href: '/craftsmanship' },
  { label: 'Quality & Materials', href: '/quality' },
  { label: 'Trade & Wholesale', href: '/wholesale' },
  { label: 'Contact', href: '/contact' },
];

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { path } = useRouter();
  const { count: wishlistCount, openDrawer } = useWishlist();
  const settings = useStoreSettings();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll and listen for Escape key when mobile menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
  };

  const mobileDrawerContent = mounted ? (
    <AnimatePresence>
      {isMobileMenuOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="lg:hidden fixed inset-0 z-[9999] bg-[#221F1D]/65 backdrop-blur-xs flex justify-end"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="w-full max-w-xs bg-[#FAF8F3] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto border-l border-[#E6DDD0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E6DDD0]">
                <img
                  src={BUSINESS_CONFIG.logoUrl}
                  alt="AMINZADA CARPETS"
                  className="h-14 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="p-2 text-[#221F1D] hover:text-[#5E0006] hover:bg-[#F4EFE6] rounded-xs transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 space-y-1" aria-label="Mobile Menu">
                {MOBILE_NAV_LINKS.map((link) => {
                  const isActive =
                    path === link.href || (link.href !== '/' && path.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={handleLinkClick}
                      className={`flex items-center justify-between px-3 py-2.5 text-[11px] uppercase tracking-[0.16em] font-medium rounded-xs transition-colors ${
                        isActive
                          ? 'bg-[#5E0006] text-[#FAF8F3]'
                          : link.isFeatured
                            ? 'text-[#5E0006] bg-[#F4EFE6] hover:bg-[#EED9B9]/60'
                            : 'text-[#221F1D] hover:bg-[#F4EFE6]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {link.isFeatured && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                        {link.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E6DDD0] space-y-4">
              <Link
                href="/request-a-quote"
                onClick={handleLinkClick}
                className="w-full text-center block bg-[#5E0006] text-[#FAF8F3] py-3 text-[11px] font-semibold uppercase tracking-[0.18em] rounded-xs hover:bg-[#9B0F06] transition-colors"
              >
                Request a Quote
              </Link>
              <div className="text-[11px] text-[#6F6861] space-y-1 text-center">
                <p>
                  <a href={`tel:${settings.telephoneDial}`} className="hover:text-[#5E0006] tabular-nums">
                    Tel: {settings.telephoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={settings.whatsappBaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#5E0006] tabular-nums"
                  >
                    WhatsApp: {settings.whatsappDisplay}
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  ) : null;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
          scrolled
            ? 'bg-[#FAF8F3]/95 backdrop-blur-md border-[#E6DDD0] shadow-[0_6px_24px_-18px_rgba(34,31,29,0.28)]'
            : 'bg-[#FAF8F3]/92 backdrop-blur-sm border-[#E6DDD0]/80'
        }`}
      >
        {/* Top micro-bar */}
        <div className="bg-[#221F1D] text-[#EED9B9] text-[10px] py-1.5 px-4 hidden md:block">
          <div className="max-w-7xl mx-auto flex items-center justify-between tracking-[0.16em] uppercase">
            <span className="font-medium text-[#FAF8F3]/85 truncate">{settings.heroEyebrow}</span>
            <div className="flex items-center space-x-5 shrink-0 tabular-nums">
              <a
                href={`tel:${settings.telephoneDial}`}
                className="hover:text-[#FAF8F3] transition-colors whitespace-nowrap"
              >
                {settings.telephoneDisplay}
              </a>
              <span className="text-[#FAF8F3]/25">·</span>
              <a
                href={settings.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FAF8F3] transition-colors whitespace-nowrap"
              >
                WhatsApp {settings.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Main navigation bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 sm:h-20 md:h-22 gap-4">
            {/* Brand Logo (Left Zone) */}
            <Link
              href="/"
              className="flex items-center py-1 shrink-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#5E0006]"
              aria-label="AMINZADA CARPETS — Return to Homepage"
            >
              <img
                src={BUSINESS_CONFIG.logoUrl}
                alt="AMINZADA CARPETS — Rugs & Carpets"
                className="h-14 sm:h-16 md:h-[72px] w-auto object-contain"
              />
            </Link>

            {/* Primary Links (Center Zone — 6 single-line links) */}
            <nav
              className="hidden lg:flex items-center gap-6 xl:gap-8"
              aria-label="Main Navigation"
            >
              {DESKTOP_NAV_LINKS.map((link) => {
                const isActive =
                  path === link.href || (link.href !== '/' && path.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-medium whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                      isActive
                        ? 'text-[#5E0006] font-semibold'
                        : link.isFeatured
                          ? 'text-[#5E0006] hover:text-[#9B0F06]'
                          : 'text-[#221F1D] hover:text-[#5E0006]'
                    } ${isActive ? '' : 'link-editorial'}`}
                  >
                    {link.isFeatured && <Sparkles className="w-3 h-3 shrink-0" />}
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="aminzada-nav-underline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-[#5E0006]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions (Right Zone) */}
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open saved rugs wishlist (${wishlistCount} saved)`}
                className="relative inline-flex items-center justify-center p-2 text-[#221F1D] hover:text-[#5E0006] transition-colors cursor-pointer shrink-0"
                title="Saved Rugs Wishlist"
              >
                <Heart
                  className={`w-[18px] h-[18px] ${
                    wishlistCount > 0 ? 'fill-[#5E0006] text-[#5E0006]' : ''
                  }`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5E0006] text-[#FAF8F3] text-[9px] font-semibold flex items-center justify-center leading-none tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <Link
                href="/request-a-quote"
                className="btn-luxury inline-flex items-center whitespace-nowrap shrink-0 bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-4 xl:px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-xs"
              >
                <span>Request a Quote</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1.5 shrink-0" />
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-1.5 lg:hidden shrink-0">
              <Link
                href="/studio"
                aria-label="Open AI Design Studio"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5E0006] bg-[#F4EFE6] border border-[#E6DDD0] rounded-xs whitespace-nowrap"
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>AI Studio</span>
              </Link>
              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open saved rugs wishlist (${wishlistCount} saved)`}
                className="relative inline-flex items-center justify-center p-2 text-[#221F1D] hover:text-[#5E0006] transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlistCount > 0 ? 'fill-[#5E0006] text-[#5E0006]' : ''
                  }`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-[#5E0006] text-[#FAF8F3] text-[9px] font-semibold flex items-center justify-center leading-none tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                aria-expanded={isMobileMenuOpen}
                className="p-2 text-[#221F1D] hover:text-[#5E0006] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#5E0006]"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {mounted && typeof document !== 'undefined'
        ? createPortal(mobileDrawerContent, document.body)
        : null}
    </>
  );
}
