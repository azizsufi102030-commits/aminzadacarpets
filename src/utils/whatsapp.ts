/**
 * AMINZADA CARPETS — WhatsApp URL & Message Construction System
 * 
 * Complies with Section 10 specification:
 * - Reads digits from central business config.
 * - Enforces zero spaces and no plus sign in the URL path.
 * - Formats exact prefilled messages with proper URI encoding.
 */

import { BUSINESS_CONFIG } from '../config/business';
import { getEffectiveStoreSettings } from '../services/settingsService';

function getCleanWhatsAppDigits(): string {
  const digits =
    typeof window !== 'undefined'
      ? getEffectiveStoreSettings().whatsappDigits
      : BUSINESS_CONFIG.whatsappDigits;
  return (digits || BUSINESS_CONFIG.whatsappDigits).replace(/[^\d]/g, '');
}

export interface ProductInquiryParams {
  productName: string;
  sku: string;
  collectionName: string;
  selectedSize?: string | null;
  productUrl?: string;
}

export interface WishlistInquiryItem {
  name: string;
  sku: string;
  collectionName: string;
  selectedSize?: string;
  slug: string;
}

/**
 * Builds the exact compliant WhatsApp inquiry URL for an individual carpet product.
 */
export function buildProductWhatsAppUrl(params: ProductInquiryParams): string {
  const {
    productName,
    sku,
    collectionName,
    selectedSize,
    productUrl = typeof window !== 'undefined' ? window.location.href : ''
  } = params;

  const sizeText = selectedSize && selectedSize.trim().length > 0
    ? selectedSize.trim()
    : 'Size to be confirmed';

  const messageLines = [
    `Hello ${BUSINESS_CONFIG.name},`,
    '',
    'I would like to inquire about this carpet.',
    '',
    `Product: ${productName}`,
    `Product Code: ${sku}`,
    `Collection: ${collectionName}`,
    `Requested Size: ${sizeText}`,
    `Product Page: ${productUrl}`,
    '',
    'Please share the confirmed specifications, available sizes, current availability, and price.',
    '',
    'Thank you.'
  ];

  const fullMessage = messageLines.join('\n');
  const encodedMessage = encodeURIComponent(fullMessage);
  const cleanDigits = getCleanWhatsAppDigits();

  return `https://wa.me/${cleanDigits}?text=${encodedMessage}`;
}

/**
 * Builds a consolidated WhatsApp inquiry URL for multiple saved wishlist rugs.
 */
export function buildWishlistWhatsAppUrl(items: WishlistInquiryItem[], origin?: string): string {
  const cleanDigits = getCleanWhatsAppDigits();
  const baseOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');

  const itemBlocks = items.map((item, idx) => {
    const sizeText = item.selectedSize?.trim() || 'Size to be confirmed';
    const url = baseOrigin ? `${baseOrigin}/products/${item.slug}` : `/products/${item.slug}`;
    return [
      `${idx + 1}. ${item.name} (${item.sku})`,
      `   Collection: ${item.collectionName}`,
      `   Preferred Size: ${sizeText}`,
      `   Link: ${url}`,
    ].join('\n');
  });

  const messageLines = [
    `Hello ${BUSINESS_CONFIG.name},`,
    '',
    `I have saved ${items.length} ${items.length === 1 ? 'carpet' : 'carpets'} on your website and would like to inquire about availability, confirmed dimensions, and pricing:`,
    '',
    ...itemBlocks,
    '',
    'Thank you.',
  ];

  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(messageLines.join('\n'))}`;
}

/**
 * Builds a general inquiry WhatsApp URL for homepage, contact, or wholesale requests.
 */
export function buildGeneralWhatsAppUrl(subject?: string, details?: string): string {
  const cleanDigits = getCleanWhatsAppDigits();
  
  const lines = [
    `Hello ${BUSINESS_CONFIG.name},`,
    '',
    subject ? `I would like to inquire regarding: ${subject}` : 'I would like to inquire about your rugs and carpet collections.',
    details ? `\nDetails:\n${details}` : '',
    '',
    'Please share further information with me.',
    '',
    'Thank you.'
  ].filter(line => line !== null);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}
