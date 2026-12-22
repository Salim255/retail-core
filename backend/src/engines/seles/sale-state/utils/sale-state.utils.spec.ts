import {
  areSaleItemsEqual,
  calculateItemTotalInMinorUnits,
  freezeSaleItems,
  fromMinorUnits,
  isPositiveWholeNumber,
  isSaleStatus,
  isValidMonetaryAmount,
  toMinorUnits,
} from './sale-state.utils.js';

describe('sale state utils', () => {
  it.each([
    ['OPEN', true],
    ['PENDING_PAYMENT', true],
    ['COMPLETED', true],
    ['CANCELLED', true],
    ['REFUNDED', false],
    ['open', false],
  ])('isSaleStatus(%j) -> %s', (value, expected) => {
    expect(isSaleStatus(value)).toBe(expected);
  });

  it.each([
    [1, true],
    [250, true],
    [0, false],
    [-1, false],
    [1.5, false],
    [Number.NaN, false],
    ['2', false],
  ])('isPositiveWholeNumber(%j) -> %s', (value, expected) => {
    expect(isPositiveWholeNumber(value)).toBe(expected);
  });

  it.each([
    [0, true],
    [19.99, true],
    [1299.9, true],
    [19.999, false],
    [0.1 + 0.2, false],
    [-1, false],
    [Number.POSITIVE_INFINITY, false],
    ['19.99', false],
  ])('isValidMonetaryAmount(%s) -> %s', (value, expected) => {
    expect(isValidMonetaryAmount(value)).toBe(expected);
  });

  it('converts between major and minor units', () => {
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(fromMinorUnits(5997)).toBe(59.97);
  });

  it('totals a item exactly', () => {
    expect(
      calculateItemTotalInMinorUnits({
        saleItemId: 'ITEM-P',
        productId: 'P',
        productName: 'P',
        sku: 'P-SKU',
        quantity: 3,
        unitPrice: 0.1,
      }),
    ).toBe(30);
  });

  it('compares items by content and order', () => {
    const a = {
      saleItemId: 'ITEM-A',
      productId: 'A',
      productName: 'A',
      sku: 'A-SKU',
      quantity: 1,
      unitPrice: 1,
    };
    const b = {
      saleItemId: 'ITEM-B',
      productId: 'B',
      productName: 'B',
      sku: 'B-SKU',
      quantity: 2,
      unitPrice: 2,
    };
    expect(areSaleItemsEqual([a, b], [{ ...a }, { ...b }])).toBe(true);
    expect(areSaleItemsEqual([a, b], [b, a])).toBe(false);
    expect(areSaleItemsEqual([a], [{ ...a, quantity: 2 }])).toBe(false);
    expect(areSaleItemsEqual([a], [{ ...a, productName: 'Other' }])).toBe(
      false,
    );
    expect(areSaleItemsEqual([a], [])).toBe(false);
  });

  it('freezes a copy of the items, without extra fields', () => {
    const item = {
      saleItemId: 'ITEM-A',
      productId: 'A',
      productName: 'A',
      sku: 'A-SKU',
      quantity: 1,
      unitPrice: 1,
      extra: true,
    };
    const frozen = freezeSaleItems([item]);
    expect(frozen).toEqual([
      {
        saleItemId: 'ITEM-A',
        productId: 'A',
        productName: 'A',
        sku: 'A-SKU',
        quantity: 1,
        unitPrice: 1,
      },
    ]);
    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen[0])).toBe(true);
    expect(frozen[0]).not.toBe(item);
  });
});
