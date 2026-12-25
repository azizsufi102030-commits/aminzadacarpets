/**
 * AMINZADA CARPETS — Catalog Health, Placeholder & Duplicate Detection Utilities
 *
 * Pure helpers used by the Owner Admin Portal to surface unfinished drafts,
 * placeholder SVG artwork, and duplicate names/SKUs without mutating live data.
 */

import { Product, ProductImage } from '../types';

type AuditableImages = { images?: ReadonlyArray<Pick<ProductImage, 'role' | 'url'>> | null };

export function isPlaceholderImageUrl(url: string | null | undefined): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  if (/^data:image\/svg\+xml/i.test(trimmed)) return true;
  if (/placeholder/i.test(trimmed)) return true;
  return false;
}

export function getPlaceholderPhotoCount(product: AuditableImages): number {
  const images = product.images;
  if (!images || images.length === 0) return 4;
  return images.filter((img) => isPlaceholderImageUrl(img?.url)).length;
}

export function hasPlaceholderFrontImage(product: AuditableImages): boolean {
  const images = product.images;
  if (!images || images.length === 0) return true;
  const front = images.find((img) => img.role === 'front') || images[0];
  return isPlaceholderImageUrl(front?.url);
}

export interface DuplicateGroup {
  reason: 'sku' | 'name';
  key: string;
  productIds: string[];
}

export function findDuplicateProductIds(
  products: Array<Pick<Product, 'id' | 'name' | 'sku'>>
): { duplicateIds: Set<string>; duplicateGroups: DuplicateGroup[] } {
  const bySku = new Map<string, string[]>();
  const byName = new Map<string, string[]>();

  for (const p of products) {
    const skuKey = (p.sku || '').trim().toLowerCase();
    if (skuKey) {
      const list = bySku.get(skuKey) || [];
      list.push(p.id);
      bySku.set(skuKey, list);
    }

    const nameKey = (p.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (nameKey) {
      const list = byName.get(nameKey) || [];
      list.push(p.id);
      byName.set(nameKey, list);
    }
  }

  const duplicateIds = new Set<string>();
  const duplicateGroups: DuplicateGroup[] = [];
  const seenGroupKey = new Set<string>();

  for (const [key, ids] of bySku.entries()) {
    if (ids.length > 1) {
      ids.forEach((id) => duplicateIds.add(id));
      const sig = [...ids].sort().join('|');
      seenGroupKey.add(sig);
      duplicateGroups.push({ reason: 'sku', key: key.toUpperCase(), productIds: ids });
    }
  }

  for (const [key, ids] of byName.entries()) {
    if (ids.length > 1) {
      const sig = [...ids].sort().join('|');
      if (!seenGroupKey.has(sig)) {
        ids.forEach((id) => duplicateIds.add(id));
        duplicateGroups.push({ reason: 'name', key, productIds: ids });
      }
    }
  }

  return { duplicateIds, duplicateGroups };
}

export interface CatalogHealthSummary {
  total: number;
  published: number;
  drafts: number;
  withPlaceholderFront: number;
  missingSomePhotos: number;
  duplicateIds: Set<string>;
  duplicateGroups: DuplicateGroup[];
}

export function summarizeCatalogHealth(
  products: Array<Pick<Product, 'id' | 'name' | 'sku' | 'published' | 'images'>>
): CatalogHealthSummary {
  let published = 0;
  let drafts = 0;
  let withPlaceholderFront = 0;
  let missingSomePhotos = 0;

  for (const p of products) {
    if (p.published === false) {
      drafts++;
    } else {
      published++;
    }
    if (hasPlaceholderFrontImage(p)) {
      withPlaceholderFront++;
    }
    if (getPlaceholderPhotoCount(p) > 0) {
      missingSomePhotos++;
    }
  }

  const { duplicateIds, duplicateGroups } = findDuplicateProductIds(products);

  return {
    total: products.length,
    published,
    drafts,
    withPlaceholderFront,
    missingSomePhotos,
    duplicateIds,
    duplicateGroups,
  };
}
