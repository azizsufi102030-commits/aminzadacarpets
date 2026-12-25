/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { RouterProvider, useRouter, parseRoute } from './router/Router';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WishlistProvider } from './context/WishlistContext';
import { WishlistDrawer } from './components/WishlistDrawer';
import { UnitPreferenceProvider } from './context/UnitPreferenceContext';
import { SizeGuideModal } from './components/SizeGuideModal';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { PageTransition, ReadingProgressBar } from './components/MotionPrimitives';

// Pages
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { CraftsmanshipPage } from './pages/CraftsmanshipPage';
import { QualityPage } from './pages/QualityPage';
import { WholesalePage } from './pages/WholesalePage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { RequestAQuotePage } from './pages/RequestAQuotePage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminPage } from './pages/AdminPage';
import { AiStudioPage } from './pages/AiStudioPage';
import { AiConciergeFab } from './components/AiConciergeFab';
import { catalogService } from './services/catalogService';
import { BUSINESS_CONFIG } from './config/business';

function AppContent() {
  const { path } = useRouter();
  const { routeName, params } = parseRoute(path);

  // Dynamic document title, meta description, OpenGraph, and canonical URL per route
  useEffect(() => {
    let title = BUSINESS_CONFIG.meta.siteTitle;
    let description = BUSINESS_CONFIG.meta.siteDescription;

    if (routeName === 'collections') {
      title = `Carpet Collections | ${BUSINESS_CONFIG.name}`;
      description = 'Explore curated Afghan heritage, geometric, floral medallion, oriental, and contemporary carpet collections.';
    } else if (routeName === 'collection-detail' && params.slug) {
      const col = catalogService.getCollectionBySlug(params.slug);
      title = col ? col.seoTitle : `Collection | ${BUSINESS_CONFIG.name}`;
      description = col ? col.seoDescription : description;
    } else if (routeName === 'products') {
      title = `Rugs & Carpet Catalog | ${BUSINESS_CONFIG.name}`;
      description = 'Browse and filter handcrafted rugs and carpets by name, SKU, collection, and availability.';
    } else if (routeName === 'product-detail' && params.slug) {
      const prod = catalogService.getProductBySlug(params.slug);
      title = prod ? prod.seoTitle : `Product Detail | ${BUSINESS_CONFIG.name}`;
      description = prod ? prod.seoDescription : description;
    } else if (routeName === 'about') {
      title = `About Us — Where Heritage Meets the Art of Living | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'craftsmanship') {
      title = `Craftsmanship & Carpet Artistry | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'quality') {
      title = `Quality, Materials & Care Guide | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'wholesale') {
      title = `Trade & Wholesale Inquiries | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'contact') {
      title = `Contact Us | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'faq') {
      title = `Frequently Asked Questions | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'request-a-quote') {
      title = `Request a Quote | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'privacy') {
      title = `Privacy Policy | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'terms') {
      title = `Terms & Conditions | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'studio') {
      title = `AI Design Studio & Room Matcher | ${BUSINESS_CONFIG.name}`;
      description = 'Upload a room photo to match heirloom carpets from our live collection or consult our AI Carpet Advisor.';
    } else if (routeName === 'admin') {
      title = `Owner Admin Portal | ${BUSINESS_CONFIG.name}`;
    } else if (routeName === 'not-found') {
      title = `404 Not Found | ${BUSINESS_CONFIG.name}`;
    }

    if (typeof document !== 'undefined') {
      document.title = title;
      const canonicalUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}`
          : 'https://aminzada.pages.dev/';

      const setMeta = (selector: string, content: string) => {
        const el = document.querySelector(selector);
        if (el) el.setAttribute('content', content);
      };
      setMeta('meta[name="description"]', description);
      setMeta('meta[property="og:title"]', title);
      setMeta('meta[property="og:description"]', description);
      setMeta('meta[property="og:url"]', canonicalUrl);
      setMeta('meta[name="twitter:title"]', title);
      setMeta('meta[name="twitter:description"]', description);

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
    }
  }, [routeName, params.slug]);

  const renderCurrentView = () => {
    switch (routeName) {
      case 'home':
        return <HomePage />;
      case 'collections':
        return <CollectionsPage />;
      case 'collection-detail':
        return <CollectionDetailPage />;
      case 'products':
        return <ProductsPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'about':
        return <AboutPage />;
      case 'craftsmanship':
        return <CraftsmanshipPage />;
      case 'quality':
        return <QualityPage />;
      case 'wholesale':
        return <WholesalePage />;
      case 'contact':
        return <ContactPage />;
      case 'faq':
        return <FaqPage />;
      case 'request-a-quote':
        return <RequestAQuotePage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'studio':
        return <AiStudioPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <NotFoundPage />;
    }
  };

  if (routeName === 'admin') {
    return <AdminPage />;
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-transparent text-[#221F1D]">
      <AmbientBackdrop />
      <ReadingProgressBar />
      <Header />
      <main className="flex-1">
        <PageTransition routeKey={path}>{renderCurrentView()}</PageTransition>
      </main>
      <Footer />
      <WishlistDrawer />
      <SizeGuideModal />
      <AiConciergeFab />
    </div>
  );
}

const SITE_CLOSED = true;

function WebsiteClosedScreen() {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = 'Website Unavailable';
      let robots = document.querySelector('meta[name="robots"]');
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow');
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] text-[#221F1D] px-6 py-16">
      <div className="max-w-md w-full text-center space-y-4 border border-[#E6DDD0] bg-white p-10 sm:p-12">
        <div className="w-10 h-px bg-[#5E0006] mx-auto" />
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#221F1D]">
          Website Unavailable
        </h1>
        <p className="text-sm text-[#6F6861] leading-relaxed">
          This website has been temporarily closed and is no longer accepting visits or inquiries.
        </p>
        <div className="w-10 h-px bg-[#E6DDD0] mx-auto pt-1" />
      </div>
    </div>
  );
}

export default function App() {
  if (SITE_CLOSED) {
    return <WebsiteClosedScreen />;
  }

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RouterProvider>
          <UnitPreferenceProvider>
            <WishlistProvider>
              <AppContent />
            </WishlistProvider>
          </UnitPreferenceProvider>
        </RouterProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
