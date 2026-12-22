import { SaleStateErrorCode, SaleStatus } from '../types/sale-state.types.js';

export const SALE_STATUSES: readonly SaleStatus[] = Object.freeze([
  'OPEN',
  'COMPLETED',
  'CANCELLED',
]);

/** Every sale starts OPEN, with no items. */
export const INITIAL_SALE_STATUS: SaleStatus = 'OPEN';

/** ISO 4217: three upper-case letters. */
export const CURRENCY_PATTERN = /^[A-Z]{3}$/;

/** Non-negative amounts with at most 2 decimals, checked on the printed form. */
export const MONETARY_AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

/** Amounts are totalled in whole minor units (cents): 1 unit = 0.01. */
export const MINOR_UNITS_PER_MAJOR_UNIT = 100;

/**
 * Which status may follow which. COMPLETED and CANCELLED are final.
 * Staying in the same status is always allowed.
 */
export const ALLOWED_SALE_STATUS_TRANSITIONS: Readonly<
  Record<SaleStatus, readonly SaleStatus[]>
> = Object.freeze({
  OPEN: Object.freeze(['COMPLETED', 'CANCELLED'] as SaleStatus[]),
  COMPLETED: Object.freeze([] as SaleStatus[]),
  CANCELLED: Object.freeze([] as SaleStatus[]),
});

/** Statuses in which items may still change. */
export const MODIFIABLE_SALE_STATUSES: readonly SaleStatus[] = Object.freeze([
  'OPEN',
]);

/** Statuses that require at least one item. */
export const NON_EMPTY_SALE_STATUSES: readonly SaleStatus[] = Object.freeze([
  'COMPLETED',
]);

export const SALE_STATE_ERROR_MESSAGES: Readonly<
  Record<SaleStateErrorCode, string>
> = Object.freeze({
  [SaleStateErrorCode.INVALID_SALE_STATE]: 'Sale state must be an object',
  [SaleStateErrorCode.INVALID_SALE_ID]: 'Sale id must be a non-blank string',
  [SaleStateErrorCode.INVALID_LOCATION_ID]:
    'Location id must be a non-blank string',
  [SaleStateErrorCode.INVALID_CASHIER_ID]:
    'Cashier id must be a non-blank string',
  [SaleStateErrorCode.INVALID_CURRENCY]:
    'Currency must be a 3-letter ISO 4217 code, e.g. EUR',
  [SaleStateErrorCode.INVALID_SALE_STATUS]: `Sale status must be one of ${SALE_STATUSES.join(', ')}`,
  [SaleStateErrorCode.INVALID_SALE_ITEMS]: 'Sale items must be a list',
  [SaleStateErrorCode.INVALID_SALE_ITEM]: 'Each sale item must be an object',
  [SaleStateErrorCode.INVALID_ITEM_PRODUCT_ID]:
    'Sale item product id must be a non-blank string',
  [SaleStateErrorCode.INVALID_ITEM_QUANTITY]:
    'Sale item quantity must be a positive whole number',
  [SaleStateErrorCode.INVALID_ITEM_UNIT_PRICE]:
    'Sale item unit price must be a non-negative amount with at most 2 decimals',
  [SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT]:
    'A sale has at most one item per product',
  [SaleStateErrorCode.EMPTY_COMPLETED_SALE]:
    'A completed sale must contain at least one item',
  [SaleStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED]:
    'This sale status change is not allowed',
  [SaleStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED]:
    'The currency of a sale cannot change',
  [SaleStateErrorCode.CLOSED_SALE_MODIFICATION_NOT_ALLOWED]:
    'The items of a completed or cancelled sale cannot change',
});
