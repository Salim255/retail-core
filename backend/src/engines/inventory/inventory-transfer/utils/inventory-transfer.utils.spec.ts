import {
  buildTransferResult,
  isNonEmptyString,
  isPositiveSafeInteger,
} from './inventory-transfer.utils.js';

describe('inventory transfer utils', () => {
  it.each([
    ['T-1', true],
    ['', false],
    ['  ', false],
    [1, false],
  ])('isNonEmptyString(%j) -> %s', (value, expected) => {
    expect(isNonEmptyString(value)).toBe(expected);
  });

  it.each([
    [1, true],
    [0, false],
    [-1, false],
    [1.5, false],
    [Number.NaN, false],
    [Number.MAX_SAFE_INTEGER + 1, false],
  ])('isPositiveSafeInteger(%s) -> %s', (value, expected) => {
    expect(isPositiveSafeInteger(value)).toBe(expected);
  });

  it('builds a frozen result from the two states', () => {
    const source = {
      productId: 'P',
      locationId: 'A',
      physicalQuantity: 5,
      reservedQuantity: 0,
    };
    const destination = {
      productId: 'P',
      locationId: 'B',
      physicalQuantity: 3,
      reservedQuantity: 0,
    };
    const result = buildTransferResult('T-1', 3, source, destination);
    expect(result.transfer).toEqual({
      transferId: 'T-1',
      productId: 'P',
      sourceLocationId: 'A',
      destinationLocationId: 'B',
      quantity: 3,
    });
    expect(result.source).toBe(source);
    expect(result.destination).toBe(destination);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.transfer)).toBe(true);
  });
});
