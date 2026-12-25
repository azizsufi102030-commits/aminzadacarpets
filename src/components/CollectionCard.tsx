/**
 * AMINZADA CARPETS — Collection Card
 *
 * Refined gallery card matching ProductCard: portrait architectural frame,
 * subtle hover zoom, broken-image fallback, and quiet editorial typography.
 */

import React, { useState } from 'react';
import { Collection } from '../types';
import { Link } from '../router/Router';
import { useCatalog } from '../services/catalogService';
import { ArrowRight, ImageOff } from 'lucide-react';
import { getCollectionCountLabel } from '../utils/productDisplay';

interface CollectionCardProps {
  collection: Collection;
  className?: string;
}

export function CollectionCard({ collection, className = '' }: CollectionCardProps) {
  const catalog = useCatalog();
  const [imageFailed, setImageFailed] = useState(false);

  const productsInCollection = catalog.getProductsByCollection(collection.id);
  const countLabel = getCollectionCountLabel(productsInCollection.length);

  return (
    <article className={`group flex flex-col bg-transparent ${className}`}>
      <Link
        href={`/collections/${collection.slug}`}
        className="editorial-surface relative block aspect-[4/5] bg-[#F4EFE6] overflow-hidden border border-[#E6DDD0]/80"
      >
        {imageFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#6F6861] gap-2">
            <ImageOff className="w-7 h-7 opacity-50" />
            <span className="font-editorial text-base text-[#221F1D]">{collection.name}</span>
          </div>
        ) : (
          <img
            src={collection.coverImage}
            alt={collection.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover object-center gallery-image-zoom"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#221F1D]/60 via-[#221F1D]/10 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300 pointer-events-none" />

        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-[#FAF8F3]">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#EED9B9] font-medium">
            {countLabel}
          </span>
          <span className="w-8 h-8 rounded-full bg-[#FAF8F3]/15 backdrop-blur-xs border border-[#FAF8F3]/30 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>

      <div className="pt-4 px-0.5 flex-1 flex flex-col justify-between space-y-1.5">
        <div className="space-y-1.5">
          <h3 className="font-editorial text-lg sm:text-xl font-medium text-[#221F1D] group-hover:text-[#5E0006] transition-colors leading-snug line-clamp-2">
            <Link href={`/collections/${collection.slug}`}>{collection.name}</Link>
          </h3>

          <p className="text-xs text-[#6F6861] line-clamp-2 leading-relaxed">
            {collection.description}
          </p>
        </div>

        <div className="pt-2">
          <Link
            href={`/collections/${collection.slug}`}
            className="link-editorial inline-flex items-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] group-hover:text-[#9B0F06] transition-colors"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3 h-3 ml-1.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
