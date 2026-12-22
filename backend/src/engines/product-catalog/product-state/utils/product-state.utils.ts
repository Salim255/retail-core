import {
  PRODUCT_STATUSES,
  PRODUCT_UNITS,
  SELLING_PRICE_PATTERN,
} from '../constants/product-state.constants.js';
import { ProductStatus } from '../types/product-status.type.js';
import { ProductUnit } from '../types/product-unit.type.js';

/** True for strings with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for one of the ProductStatus values. */
export function isProductStatus(value: unknown): value is ProductStatus {
  return (PRODUCT_STATUSES as readonly unknown[]).includes(value);
}

/** True for one of the ProductUnit values. */
export function isProductUnit(value: unknown): value is ProductUnit {
  return (PRODUCT_UNITS as readonly unknown[]).includes(value);
}

/**
 * True for finite, non-negative numbers with at most 2 decimals.
 * Checked on the printed form, so values like 0.1 + 0.2 are rejected.
 */
export function isValidSellingPrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    SELLING_PRICE_PATTERN.test(String(value))
  );
}
