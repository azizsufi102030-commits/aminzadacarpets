/**
 * AMINZADA CARPETS — Pure Product Display Helpers
 *
 * Shared formatting utilities for product & collection gallery views.
 */

import { AvailabilityStatus, Product } from '../types';
import { DimensionUnit, formatDimensionForUnit } from './dimensions';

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

export function getAvailabilityBadge(status: AvailabilityStatus | null | undefined): {
  label: string;
  isInStock: boolean;
  isSold: boolean;
  isReserved: boolean;
  badgeClass: string;
} {
  if (status === 'sold') {
    return {
      label: 'Sold',
      isInStock: false,
      isSold: true,
      isReserved: false,
      badgeClass: 'bg-[#252321] text-[#FAF8F3]',
    };
  }
  if (status === 'reserved') {
    return {
      label: 'Reserved',
      isInStock: false,
      isSold: false,
      isReserved: true,
      badgeClass: 'bg-[#77716B] text-[#FAF8F3]',
    };
  }
  if (status === 'made_to_order') {
    return {
      label: 'Made to Order',
      isInStock: false,
      isSold: false,
      isReserved: false,
      badgeClass: 'bg-[#5E0006]/90 text-[#FAF8F3]',
    };
  }
  if (status === 'in_stock') {
    return {
      label: 'In Stock',
      isInStock: true,
      isSold: false,
      isReserved: false,
      badgeClass: 'bg-[#252321]/90 text-[#FAF8F3]',
    };
  }
  return {
    label: 'Inquire',
    isInStock: false,
    isSold: false,
    isReserved: false,
    badgeClass: 'bg-[#252321]/85 text-[#FAF8F3]',
  };
}

export function getProductDisplayHeading(
  product: Pick<Product, 'name' | 'dimensions' | 'availableSizes'>,
  unit?: DimensionUnit
): string {
  const name = product.name.trim();
  const rawDimension = getPrimaryDimensions(product);

  if (!rawDimension || !isConcreteDimension(rawDimension)) return name;
  const formatted = unit ? formatDimensionForUnit(rawDimension, unit) : rawDimension;
  if (name.toLowerCase().includes(rawDimension.toLowerCase())) return name;
  if (name.toLowerCase().includes(formatted.toLowerCase())) return name;

  return `${name} - ${formatted}`;
}

export function getCollectionCountLabel(count: number): string {
  return count === 1 ? '1 Design' : `${count} Designs`;
}
