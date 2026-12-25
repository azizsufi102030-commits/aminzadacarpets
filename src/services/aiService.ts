/**
 * AMINZADA CARPETS — Client AI Service
 *
 * Clean typed fetch wrappers for the server-side Gemini Interactions API routes.
 * No API keys or direct SDK calls exist in the browser.
 */

import type { Product } from '../types';

export interface AiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  model?: string;
}

export interface ConciergeTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ConciergeResponse {
  reply: string;
  recommendedIds: string[];
  suggestedFollowUps: string[];
}

export interface RoomPaletteSwatch {
  name: string;
  hex: string;
}

export interface RoomMatchResult {
  roomStyle: string;
  lightingNote: string;
  palette: RoomPaletteSwatch[];
  recommendedSize: string;
  placementTip: string;
  matches: Array<{
    productId: string;
    reason: string;
  }>;
}

export interface GeneratedRugListing {
  shortDescription: string;
  fullDescription: string;
  pattern: string;
  primaryColors: string[];
  intendedUse: string;
  seoTitle: string;
  seoDescription: string;
}

export interface CompactCatalogEntry {
  id: string;
  name: string;
  slug: string;
  sku: string;
  collectionName: string;
  pattern: string;
  primaryColors: string[];
  dimensions: string | null;
  availableSizes: string[];
  shortDescription: string;
  materials: string | null;
  countryOfOrigin: string | null;
  availabilityStatus: string | null;
}

export function buildCatalogPayload(products: Product[]): CompactCatalogEntry[] {
  return products
    .filter((p) => p.published !== false)
    .slice(0, 60)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      collectionName: p.collectionName,
      pattern: p.pattern,
      primaryColors: Array.isArray(p.primaryColors) ? p.primaryColors : [],
      dimensions: p.dimensions,
      availableSizes: Array.isArray(p.availableSizes) ? p.availableSizes : [],
      shortDescription: p.shortDescription,
      materials: p.materials,
      countryOfOrigin: p.countryOfOrigin,
      availabilityStatus: p.availabilityStatus,
    }));
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${response.status}). Please try again.`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function checkAiHealth(): Promise<AiHealthStatus> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return { ok: false, aiConfigured: false };
    return (await response.json()) as AiHealthStatus;
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

export async function askCarpetAdvisor(params: {
  message: string;
  history: ConciergeTurn[];
  catalog: CompactCatalogEntry[];
  unit: 'cm' | 'ft';
}): Promise<ConciergeResponse> {
  return postJson<ConciergeResponse>('/api/ai/concierge', params);
}

export async function matchRoomPhoto(params: {
  imageBase64: string;
  mimeType: string;
  roomType: string;
  notes?: string;
  unit: 'cm' | 'ft';
  catalog: CompactCatalogEntry[];
}): Promise<RoomMatchResult> {
  return postJson<RoomMatchResult>('/api/ai/match-room', params);
}

export async function generateRugListing(params: {
  name?: string;
  collectionName?: string;
  sku?: string;
  dimensions?: string;
  materials?: string;
  countryOfOrigin?: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<GeneratedRugListing> {
  return postJson<GeneratedRugListing>('/api/ai/describe-rug', params);
}

/**
 * Downscales a browser-selected File to a clean JPEG data URL + raw base64 payload
 * so uploads stay fast and well under server request limits.
 */
export function resizeImageFileToBase64(
  file: File,
  maxEdge = 1280,
  quality = 0.82
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Please choose a JPG, PNG, or WebP photograph.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unable to decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not available in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Attempts to convert a same-origin or CORS-enabled image URL into a resized JPEG base64 string.
 * Silently returns null if blocked by CORS or unavailable.
 */
export async function imageUrlToBase64(
  url: string,
  maxEdge = 1024,
  quality = 0.8
): Promise<{ base64: string; mimeType: string } | null> {
  if (!url || url.startsWith('data:image/svg') || url.endsWith('.svg')) {
    return null;
  }
  if (url.startsWith('data:image/jpeg') || url.startsWith('data:image/png') || url.startsWith('data:image/webp')) {
    const match = url.match(/^data:(image\/[a-z]+);base64,(.+)$/i);
    if (!match) return null;
    return { mimeType: match[1].toLowerCase(), base64: match[2] };
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type)) return null;
    const file = new File([blob], 'rug-photo.jpg', { type: blob.type });
    const resized = await resizeImageFileToBase64(file, maxEdge, quality);
    return { base64: resized.base64, mimeType: resized.mimeType };
  } catch {
    return null;
  }
}
