/**
 * AMINZADA CARPETS — Individual Collection Detail Page
 */

import React from 'react';
import { useRouter, Link } from '../router/Router';
import { useCatalog } from '../services/catalogService';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import { EditorialReveal } from '../components/MotionPrimitives';
import { GulMedallionIcon } from '../components/HeritageIcons';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export function CollectionDetailPage() {
  const catalog = useCatalog();
  const { params } = useRouter();
  const slug = params.slug || '';
  const collection = catalog.getCollectionBySlug(slug);

  if (!collection) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <GulMedallionIcon className="w-9 h-9 text-[#5E0006]/70 mx-auto" />
        <h1 className="font-editorial text-4xl text-[#5E0006]">Collection Not Found</h1>
        <p className="text-sm text-[#6F6861]">
          The collection you requested does not exist or has been relocated.
        </p>
        <div>
          <Link
            href="/collections"
            className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] pb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            <span>Return to All Collections</span>
          </Link>
        </div>
      </div>
    );
  }

  const products = catalog.getProductsByCollection(collection.slug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <Breadcrumbs
        items={[
          { label: 'Collections', href: '/collections' },
          { label: collection.name },
        ]}
      />

      <div className="bg-[#FFFFFF]/88 border border-[#E6DDD0] p-8 sm:p-14 text-center max-w-4xl mx-auto space-y-4">
        <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
          <GulMedallionIcon className="w-4 h-4 shrink-0" />
          <span>Curated Collection</span>
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl text-[#221F1D] font-medium leading-tight">
          {collection.name}
        </h1>
        <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed max-w-2xl mx-auto font-light">
          {collection.description}
        </p>

        <GeometricDivider variant="medallion" />

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#5E0006] font-semibold tabular-nums">
          {products.length} {products.length === 1 ? 'Design Available' : 'Designs Available'}
        </p>
      </div>

      {products.length > 0 ? (
        <EditorialReveal className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </EditorialReveal>
      ) : (
        <div className="bg-[#FFFFFF]/85 border border-[#E6DDD0] p-12 text-center space-y-4 max-w-md mx-auto">
          <p className="text-sm text-[#6F6861]">No carpets currently published under this category.</p>
          <Link
            href="/products"
            className="link-editorial inline-block text-[11px] uppercase tracking-[0.16em] text-[#5E0006] font-semibold pb-1"
          >
            Explore Full Catalog
          </Link>
        </div>
      )}

      <div className="pt-8 border-t border-[#E6DDD0] flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/collections"
          className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6F6861] hover:text-[#5E0006] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          <span>Back to All Collections</span>
        </Link>
        <Link
          href="/products"
          className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] hover:text-[#9B0F06]"
        >
          <span>View All {catalog.getPublishedProducts().length} Designs</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
        </Link>
      </div>
    </div>
  );
}
