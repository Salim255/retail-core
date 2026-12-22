import { ProductStatus } from '../types/product-state.types.js';
import { isNonBlankString, isProductStatus } from './product-state.utils.js';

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
    [ProductStatus.DRAFT, true],
    [ProductStatus.ACTIVE, true],
    [ProductStatus.DISCONTINUED, true],
    ['draft', false],
    ['ARCHIVED', false],
    [undefined, false],
  ])('isProductStatus(%j) -> %s', (value, expected) => {
    expect(isProductStatus(value)).toBe(expected);
  });
});
