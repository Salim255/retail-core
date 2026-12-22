import {
  MINOR_UNITS_PER_MAJOR_UNIT,
  MONETARY_AMOUNT_PATTERN,
  SALE_STATUSES,
} from '../constants/sale-state.constants.js';
import { SaleItemState } from '../types/sale-item-state.type.js';
import { SaleStatus } from '../types/sale-status.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** True for strings with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for one of the SaleStatus values. */
export function isSaleStatus(value: unknown): value is SaleStatus {
  return (SALE_STATUSES as readonly unknown[]).includes(value);
}

/** True for positive whole numbers. */
export function isPositiveWholeNumber(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

/**
 * True for finite, non-negative numbers with at most 2 decimals.
 * Checked on the printed form, so values like 0.1 + 0.2 are rejected.
 */
export function isValidMonetaryAmount(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    MONETARY_AMOUNT_PATTERN.test(String(value))
  );
}

/** 19.99 -> 1999. Exact for amounts with at most 2 decimals. */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * MINOR_UNITS_PER_MAJOR_UNIT);
}

/** 1999 -> 19.99. */
export function fromMinorUnits(minorUnits: number): number {
  return minorUnits / MINOR_UNITS_PER_MAJOR_UNIT;
}

/** The item's total in minor units: quantity x unit price. */
export function calculateItemTotalInMinorUnits(item: SaleItemState): number {
  return item.quantity * toMinorUnits(item.unitPrice);
}

/** The fields of a sale item, in declaration order. */
const SALE_ITEM_FIELDS: readonly (keyof SaleItemState)[] = Object.freeze([
  'saleItemId',
  'productId',
  'productName',
  'sku',
  'quantity',
  'unitPrice',
]);

/** A plain copy of an item, keeping only its declared fields. */
export function copySaleItem(item: SaleItemState): SaleItemState {
  return {
    saleItemId: item.saleItemId,
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  };
}

/** True if both lists hold the same items, in the same order. */
export function areSaleItemsEqual(
  left: readonly SaleItemState[],
  right: readonly SaleItemState[],
): boolean {
  return (
    left.length === right.length &&
    left.every((item, index) =>
      SALE_ITEM_FIELDS.every((field) => item[field] === right[index][field]),
    )
  );
}

/** A frozen copy of the items, each item frozen too. */
export function freezeSaleItems(
  items: readonly SaleItemState[],
): readonly SaleItemState[] {
  return deepFreeze(items.map((item) => copySaleItem(item)));
}
