import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cmToFeetInches,
  formatDimensionForUnit,
  getAlternateUnitDimension,
} from './dimensions';

test('cmToFeetInches converts cleanly', () => {
  assert.equal(cmToFeetInches(200), `6'7"`);
  assert.equal(cmToFeetInches(300), `9'10"`);
  assert.equal(cmToFeetInches(244), `8'`);
});

test('formatDimensionForUnit formats bilingual cm/ft catalog strings', () => {
  const sample1 = `200 x 300 cm (Approx. 6'7" x 9'10")`;
  assert.equal(formatDimensionForUnit(sample1, 'cm'), '200 x 300 cm');
  assert.equal(formatDimensionForUnit(sample1, 'ft'), `6'7" x 9'10"`);

  const sample2 = '6 x 9 ft (183 x 274 cm)';
  assert.equal(formatDimensionForUnit(sample2, 'cm'), '183 x 274 cm');
  assert.equal(formatDimensionForUnit(sample2, 'ft'), '6 x 9 ft');
});

test('formatDimensionForUnit converts single-unit strings cleanly', () => {
  assert.equal(formatDimensionForUnit('80 x 300 cm', 'ft'), `2'7" x 9'10"`);
  assert.equal(formatDimensionForUnit('8 x 10 ft', 'cm'), '244 x 305 cm');
  assert.equal(
    formatDimensionForUnit('Custom Sizing Available Upon Inquiry', 'ft'),
    'Custom Sizing Available Upon Inquiry'
  );
  assert.equal(
    formatDimensionForUnit('80 x 300 cm (Runner)', 'ft'),
    `2'7" x 9'10" (Runner)`
  );
});

test('getAlternateUnitDimension returns opposite unit or empty for non-numeric', () => {
  assert.equal(getAlternateUnitDimension('200 x 300 cm', 'cm'), `6'7" x 9'10"`);
  assert.equal(getAlternateUnitDimension('8 x 10 ft', 'ft'), '244 x 305 cm');
  assert.equal(getAlternateUnitDimension('Custom Sizing Upon Inquiry', 'cm'), '');
});
