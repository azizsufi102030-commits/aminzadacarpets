import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPrimaryDimensions,
  getAvailabilityBadge,
  getProductDisplayHeading,
  getCollectionCountLabel,
  isConcreteDimension,
} from './productDisplay';

test('getPrimaryDimensions prefers explicit dimensions and falls back to first available size', () => {
  assert.equal(
    getPrimaryDimensions({ dimensions: '389cm x 302cm', availableSizes: ['200 x 300 cm'] }),
    '389cm x 302cm'
  );
  assert.equal(
    getPrimaryDimensions({ dimensions: null, availableSizes: ['200 x 300 cm', '250 x 350 cm'] }),
    '200 x 300 cm'
  );
  assert.equal(
    getPrimaryDimensions({ dimensions: '   ', availableSizes: [] }),
    ''
  );
});

test('isConcreteDimension distinguishes real measurements from confirmation notices', () => {
  assert.equal(isConcreteDimension('389cm x 302cm'), true);
  assert.equal(isConcreteDimension('200 x 300 cm (Approx. 6\'7" x 9\'10")'), true);
  assert.equal(isConcreteDimension('Sizes to be confirmed with our team'), false);
  assert.equal(isConcreteDimension('Custom sizing upon inquiry'), false);
});

test('getProductDisplayHeading appends concrete dimensions without duplicating inquiry placeholders', () => {
  assert.equal(
    getProductDisplayHeading({
      name: 'Afghan Geometric Pattern Rug',
      dimensions: '200 x 300 cm',
      availableSizes: [],
    }),
    'Afghan Geometric Pattern Rug - 200 x 300 cm'
  );
  assert.equal(
    getProductDisplayHeading({
      name: 'Afghan Geometric Pattern Rug',
      dimensions: null,
      availableSizes: ['Sizes to be confirmed with our team'],
    }),
    'Afghan Geometric Pattern Rug'
  );
});

test('getAvailabilityBadge maps availability statuses consistently', () => {
  assert.deepEqual(getAvailabilityBadge('in_stock'), { label: 'In Stock', isInStock: true });
  assert.deepEqual(getAvailabilityBadge('upon_inquiry'), { label: 'Inquire', isInStock: false });
});

test('getCollectionCountLabel pluralizes design counts accurately', () => {
  assert.equal(getCollectionCountLabel(0), '0 Designs');
  assert.equal(getCollectionCountLabel(1), '1 Design');
  assert.equal(getCollectionCountLabel(4), '4 Designs');
});
