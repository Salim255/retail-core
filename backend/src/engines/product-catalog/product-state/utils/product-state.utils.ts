import { ProductStatus } from '../types/product-state.types.js';

const PRODUCT_STATUSES: readonly unknown[] = Object.values(ProductStatus);

/** True for strings with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for one of the ProductStatus values. */
export function isProductStatus(value: unknown): value is ProductStatus {
  return PRODUCT_STATUSES.includes(value);
}
