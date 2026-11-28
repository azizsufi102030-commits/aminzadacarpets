/**
 * AMINZADA CARPETS — Pure Product Display Helpers
 *
 * Shared formatting utilities for product & collection gallery views.
 */

import { Product } from '../types';

export function getPrimaryDimensions(
  product: Pick<Product, 'dimensions' | 'availableSizes'>
): string {
  const explicit = product.dimensions?.trim();
  if (explicit) return explicit;

  const firstSize = product.availableSizes?.find((s) => s.trim().length > 0)?.trim();
  if (firstSize) return firstSize;

  return '';
}

export function isConcreteDimension(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/upon inquiry|to be confirmed|contact us|custom sizing/i.test(trimmed)) {
    return false;
  }
  return /\d+\s*[x×]\s*\d+/i.test(trimmed) || /\d+\s*(cm|mm|m|ft|in|'|")/i.test(trimmed);
}

export function getAvailabilityBadge(status: Product['availabilityStatus']): {
  label: string;
  isInStock: boolean;
} {
  if (status === 'in_stock') {
    return { label: 'In Stock', isInStock: true };
  }
  return { label: 'Inquire', isInStock: false };
}

export function getProductDisplayHeading(
  product: Pick<Product, 'name' | 'dimensions' | 'availableSizes'>
): string {
  const name = product.name.trim();
  const primaryDimension = getPrimaryDimensions(product);

  if (!primaryDimension || !isConcreteDimension(primaryDimension)) return name;
  if (name.toLowerCase().includes(primaryDimension.toLowerCase())) return name;

  return `${name} - ${primaryDimension}`;
}

export function getCollectionCountLabel(count: number): string {
  return count === 1 ? '1 Design' : `${count} Designs`;
}
