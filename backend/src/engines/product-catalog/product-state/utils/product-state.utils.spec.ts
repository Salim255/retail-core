import {
  isNonBlankString,
  isProductStatus,
  isProductUnit,
  isValidSellingPrice,
} from './product-state.utils.js';

describe('product state utils', () => {
  it.each([
    ['Laptop', true],
    [' x ', true],
    ['', false],
    ['   ', false],
    [5, false],
    [null, false],
  ])('isNonBlankString(%j) -> %s', (value, expected) => {
    expect(isNonBlankString(value)).toBe(expected);
  });

  it.each([
    ['DRAFT', true],
    ['ACTIVE', true],
    ['INACTIVE', true],
    ['ARCHIVED', true],
    ['DISCONTINUED', false],
    ['draft', false],
    [undefined, false],
  ])('isProductStatus(%j) -> %s', (value, expected) => {
    expect(isProductStatus(value)).toBe(expected);
  });

  it.each([
    ['PIECE', true],
    ['KG', false],
    ['piece', false],
  ])('isProductUnit(%j) -> %s', (value, expected) => {
    expect(isProductUnit(value)).toBe(expected);
  });

  it.each([
    [0, true],
    [1299, true],
    [1299.9, true],
    [1299.99, true],
    [19.99, true],
    [1299.999, false],
    [0.1 + 0.2, false],
    [-1, false],
    [Number.NaN, false],
    [Number.POSITIVE_INFINITY, false],
    [1e21, false],
    ['19.99', false],
  ])('isValidSellingPrice(%s) -> %s', (value, expected) => {
    expect(isValidSellingPrice(value)).toBe(expected);
  });
});
