/**
 * AMINZADA CARPETS — Collection Card
 *
 * Clean gallery-first presentation matching ProductCard across
 * desktop, tablet, and mobile: tall portrait frame, dark bottom-right
 * design count badge, and centered editorial typography underneath.
 */

import React from 'react';
import { Collection } from '../types';
import { Link } from '../router/Router';
import { useCatalog } from '../services/catalogService';
import { ArrowRight } from 'lucide-react';
import { getCollectionCountLabel } from '../utils/productDisplay';

interface CollectionCardProps {
  collection: Collection;
  className?: string;
}

export function CollectionCard({ collection, className = '' }: CollectionCardProps) {
  const catalog = useCatalog();
  const productsInCollection = catalog.getProductsByCollection(collection.id);
  const count = productsInCollection.length;
  const countLabel = getCollectionCountLabel(count);

  return (
    <article className={`group flex flex-col bg-transparent ${className}`}>
      <Link
        href={`/collections/${collection.slug}`}
        className="relative block aspect-[3/4] bg-[#FFFFFF] overflow-hidden"
      >
        <img
          src={collection.coverImage}
          alt={collection.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />

        <span className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-[#252321]/88 text-[#FAF8F3] text-[9px] sm:text-[10px] font-medium tracking-[0.16em] uppercase px-2.5 py-1 shadow-xs">
          {countLabel}
        </span>

        <div className="absolute inset-0 bg-[#252321]/0 group-hover:bg-[#252321]/5 transition-colors duration-300 pointer-events-none" />
      </Link>

      <div className="pt-3 sm:pt-4 px-1 flex-1 flex flex-col justify-between items-center text-center">
        <div className="w-full space-y-1.5">
          <p className="text-[9px] sm:text-[11px] uppercase tracking-[0.16em] text-[#77716B] font-medium">
            Curated Collection
          </p>

          <h3 className="font-editorial text-xs sm:text-sm md:text-base uppercase tracking-[0.06em] font-medium text-[#252321] group-hover:text-[#5E0006] transition-colors leading-snug line-clamp-2">
            <Link href={`/collections/${collection.slug}`}>
              {collection.name}
            </Link>
          </h3>

          <p className="text-[11px] sm:text-xs text-[#77716B] line-clamp-2 leading-relaxed max-w-xs mx-auto">
            {collection.description}
          </p>
        </div>

        <div className="mt-2.5 pt-2">
          <Link
            href={`/collections/${collection.slug}`}
            className="inline-flex items-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E0006] group-hover:text-[#9B0F06] transition-colors"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
