import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPlaceholderImageUrl,
  getPlaceholderPhotoCount,
  hasPlaceholderFrontImage,
  findDuplicateProductIds,
  summarizeCatalogHealth,
} from './catalogAudit';

const realImg = (role: 'front' | 'back' | 'near' | 'detail') => ({
  role,
  url: `/carpets/test-${role}.webp`,
  alt: role,
  sortOrder: 1,
});

const svgImg = (role: 'front' | 'back' | 'near' | 'detail') => ({
  role,
  url: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
  alt: role,
  sortOrder: 1,
});

test('isPlaceholderImageUrl identifies SVG data URIs and empty strings', () => {
  assert.equal(isPlaceholderImageUrl(''), true);
  assert.equal(isPlaceholderImageUrl(null), true);
  assert.equal(isPlaceholderImageUrl('data:image/svg+xml;base64,PHN2Zz4='), true);
  assert.equal(isPlaceholderImageUrl('/carpets/AC-GEO-002-front.webp'), false);
  assert.equal(isPlaceholderImageUrl('data:image/jpeg;base64,/9j/4AAQ='), false);
});

test('placeholder photo counts and front detection work accurately', () => {
  const mixed = {
    images: [realImg('front'), realImg('back'), svgImg('near'), svgImg('detail')] as any,
  };
  assert.equal(hasPlaceholderFrontImage(mixed), false);
  assert.equal(getPlaceholderPhotoCount(mixed), 2);

  const allSvg = {
    images: [svgImg('front'), svgImg('back'), svgImg('near'), svgImg('detail')] as any,
  };
  assert.equal(hasPlaceholderFrontImage(allSvg), true);
  assert.equal(getPlaceholderPhotoCount(allSvg), 4);
});

test('findDuplicateProductIds flags matching SKU or normalized name', () => {
  const products = [
    { id: '1', name: 'Afghan Geometric Pattern Rug', sku: 'AC-GEO-002' },
    { id: '2', name: '  afghan   geometric pattern rug ', sku: 'AC-GEO-999' },
    { id: '3', name: 'Unique Heritage Rug', sku: 'ac-med-001' },
    { id: '4', name: 'Different Name', sku: 'AC-MED-001' },
    { id: '5', name: 'Standalone Piece', sku: 'AC-STD-005' },
  ];

  const { duplicateIds, duplicateGroups } = findDuplicateProductIds(products);
  assert.equal(duplicateIds.has('1'), true);
  assert.equal(duplicateIds.has('2'), true);
  assert.equal(duplicateIds.has('3'), true);
  assert.equal(duplicateIds.has('4'), true);
  assert.equal(duplicateIds.has('5'), false);
  assert.equal(duplicateGroups.length, 2);
});

test('summarizeCatalogHealth counts published, drafts, placeholders, and duplicates', () => {
  const summary = summarizeCatalogHealth([
    {
      id: 'a',
      name: 'Rug A',
      sku: 'SKU-A',
      published: true,
      images: [realImg('front'), realImg('back'), realImg('near'), realImg('detail')] as any,
    },
    {
      id: 'b',
      name: 'Rug A',
      sku: 'SKU-B',
      published: false,
      images: [svgImg('front'), svgImg('back'), svgImg('near'), svgImg('detail')] as any,
    },
  ]);

  assert.equal(summary.total, 2);
  assert.equal(summary.published, 1);
  assert.equal(summary.drafts, 1);
  assert.equal(summary.withPlaceholderFront, 1);
  assert.equal(summary.missingSomePhotos, 1);
  assert.equal(summary.duplicateIds.size, 2);
});
