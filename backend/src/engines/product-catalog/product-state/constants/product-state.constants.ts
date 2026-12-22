import { ProductCapabilities } from '../types/product-capabilities.type.js';
import { ProductStateErrorCode } from '../types/product-state-error-code.enum.js';
import { ProductStatus } from '../types/product-status.type.js';
import { ProductUnit } from '../types/product-unit.type.js';

/** Every product status, in lifecycle order. */
export const PRODUCT_STATUSES: readonly ProductStatus[] = Object.freeze([
  'DRAFT',
  'ACTIVE',
  'INACTIVE',
  'ARCHIVED',
]);

/** Every supported unit of measure. */
export const PRODUCT_UNITS: readonly ProductUnit[] = Object.freeze(['PIECE']);

/** The unit used when a new product does not name one. */
export const DEFAULT_PRODUCT_UNIT: ProductUnit = 'PIECE';

/** The status every new product starts in. */
export const INITIAL_PRODUCT_STATUS: ProductStatus = 'DRAFT';

/**
 * 1-64 characters: uppercase letters, digits and hyphens, starting and
 * ending with a letter or digit. Example: LAPTOP-15-PRO.
 */
export const SKU_PATTERN = /^[A-Z0-9](?:[A-Z0-9-]{0,62}[A-Z0-9])?$/;

/** EAN-8, UPC-A (12), EAN-13 or GTIN-14: digits only. */
export const BARCODE_PATTERN = /^(?:\d{8}|\d{12,14})$/;

/** ISO 4217 alphabetic currency code, e.g. EUR. */
export const CURRENCY_PATTERN = /^[A-Z]{3}$/;

/** A non-negative price with at most 2 decimals, as JavaScript prints it. */
export const SELLING_PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;

export const MAX_PRODUCT_NAME_LENGTH = 200;

export const MAX_PRODUCT_DESCRIPTION_LENGTH = 2000;

/** Status changes the lifecycle allows (staying in the same status is always allowed). */
export const ALLOWED_PRODUCT_STATUS_TRANSITIONS: Readonly<
  Record<ProductStatus, readonly ProductStatus[]>
> = Object.freeze({
  DRAFT: Object.freeze<ProductStatus[]>(['ACTIVE', 'ARCHIVED']),
  ACTIVE: Object.freeze<ProductStatus[]>(['INACTIVE', 'ARCHIVED']),
  INACTIVE: Object.freeze<ProductStatus[]>(['ACTIVE', 'ARCHIVED']),
  ARCHIVED: Object.freeze<ProductStatus[]>([]),
});

/** The statuses in which the SKU may still change. */
export const SKU_EDITABLE_STATUSES: readonly ProductStatus[] = Object.freeze([
  'DRAFT',
]);

/** What the business may do with a product in each status. */
export const PRODUCT_CAPABILITIES_BY_STATUS: Readonly<
  Record<ProductStatus, ProductCapabilities>
> = Object.freeze({
  DRAFT: Object.freeze({
    canBeStocked: false,
    canBeSold: false,
    canBePurchased: false,
  }),
  ACTIVE: Object.freeze({
    canBeStocked: true,
    canBeSold: true,
    canBePurchased: true,
  }),
  INACTIVE: Object.freeze({
    canBeStocked: true,
    canBeSold: false,
    canBePurchased: false,
  }),
  ARCHIVED: Object.freeze({
    canBeStocked: false,
    canBeSold: false,
    canBePurchased: false,
  }),
});

export const PRODUCT_STATE_ERROR_MESSAGES: Readonly<
  Record<ProductStateErrorCode, string>
> = Object.freeze({
  [ProductStateErrorCode.INVALID_PRODUCT_STATE]:
    'Product state must be an object',
  [ProductStateErrorCode.INVALID_PRODUCT_ID]:
    'Product id must be a non-empty, non-whitespace string',
  [ProductStateErrorCode.INVALID_SKU]:
    'SKU must be 1-64 uppercase letters, digits or inner hyphens',
  [ProductStateErrorCode.INVALID_BARCODE]:
    'Barcode must be null or 8, 12, 13 or 14 digits',
  [ProductStateErrorCode.INVALID_NAME]: `Name must be non-blank, at most ${MAX_PRODUCT_NAME_LENGTH} characters, without leading or trailing spaces`,
  [ProductStateErrorCode.INVALID_DESCRIPTION]: `Description must be a string of at most ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters`,
  [ProductStateErrorCode.INVALID_CATEGORY_ID]:
    'Category id must be null or a non-empty, non-whitespace string',
  [ProductStateErrorCode.INVALID_UNIT_OF_MEASURE]:
    'Unit of measure must be PIECE',
  [ProductStateErrorCode.INVALID_SELLING_PRICE]:
    'Selling price must be a non-negative number with at most 2 decimals',
  [ProductStateErrorCode.INVALID_CURRENCY]:
    'Currency must be a 3-letter uppercase ISO 4217 code',
  [ProductStateErrorCode.INVALID_STATUS]:
    'Status must be DRAFT, ACTIVE, INACTIVE or ARCHIVED',
  [ProductStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED]:
    'The product lifecycle does not allow this status change',
  [ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED]:
    'SKU can only change while the product is DRAFT',
});
