/**
 * AMINZADA CARPETS — Collections Directory
 *
 * Refined gallery directory presenting every curated collection with
 * bespoke heritage icon flourishes and uniform portrait card geometry.
 */

import React from 'react';
import { useCatalog } from '../services/catalogService';
import { CollectionCard } from '../components/CollectionCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import { EditorialReveal } from '../components/MotionPrimitives';
import { GulMedallionIcon } from '../components/HeritageIcons';

export function CollectionsPage() {
  const catalog = useCatalog();
  const collections = catalog.getAllCollections();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <Breadcrumbs items={[{ label: 'Collections' }]} />

      <div className="text-center max-w-3xl mx-auto space-y-4">
        <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
          <GulMedallionIcon className="w-4 h-4 shrink-0" />
          <span>Curated Archive</span>
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#221F1D] font-medium leading-[1.06]">
          The Rug & Carpet Collections
        </h1>
        <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed font-light max-w-2xl mx-auto">
          Explore our curated collection categories organized by decorative character, geometric heritage, and spatial application. Each collection highlights a distinct design dialect within regional weaving artistry.
        </p>
        <GeometricDivider variant="medallion" />
      </div>

      <EditorialReveal className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </EditorialReveal>

      <div className="bg-[#FFFFFF]/85 border border-[#E6DDD0] p-6 text-center max-w-2xl mx-auto text-xs text-[#6F6861] leading-relaxed">
        <p>
          <strong className="text-[#5E0006] font-semibold">Collection Note:</strong> Product counts reflect current live catalog records. Specific provenance, weaving technique, and fiber composition are verified per individual product inquiry.
        </p>
      </div>
    </div>
  );
}
