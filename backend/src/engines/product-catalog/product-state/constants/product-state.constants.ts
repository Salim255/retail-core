import {
  ProductCapabilities,
  ProductStateErrorCode,
  ProductStatus,
} from '../types/product-state.types.js';

/**
 * 1-64 characters: uppercase letters, digits and hyphens, starting and
 * ending with a letter or digit. Example: LAPTOP-15-PRO.
 */
export const SKU_PATTERN = /^[A-Z0-9](?:[A-Z0-9-]{0,62}[A-Z0-9])?$/;

export const MAX_PRODUCT_NAME_LENGTH = 200;

export const MAX_PRODUCT_DESCRIPTION_LENGTH = 2000;

/** The status every new product starts in. */
export const INITIAL_PRODUCT_STATUS = ProductStatus.DRAFT;

/** Status changes the lifecycle allows (staying in the same status is always allowed). */
export const ALLOWED_PRODUCT_STATUS_TRANSITIONS: Readonly<
  Record<ProductStatus, readonly ProductStatus[]>
> = Object.freeze({
  [ProductStatus.DRAFT]: Object.freeze([ProductStatus.ACTIVE]),
  [ProductStatus.ACTIVE]: Object.freeze([ProductStatus.DISCONTINUED]),
  [ProductStatus.DISCONTINUED]: Object.freeze([ProductStatus.ACTIVE]),
});

/** The statuses in which the SKU may still change. */
export const SKU_EDITABLE_STATUSES: readonly ProductStatus[] = Object.freeze([
  ProductStatus.DRAFT,
]);

/** What the business may do with a product in each status. */
export const PRODUCT_CAPABILITIES_BY_STATUS: Readonly<
  Record<ProductStatus, ProductCapabilities>
> = Object.freeze({
  [ProductStatus.DRAFT]: Object.freeze({
    canBeStocked: false,
    canBeSold: false,
    canBePurchased: false,
  }),
  [ProductStatus.ACTIVE]: Object.freeze({
    canBeStocked: true,
    canBeSold: true,
    canBePurchased: true,
  }),
  [ProductStatus.DISCONTINUED]: Object.freeze({
    canBeStocked: true,
    canBeSold: true,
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
  [ProductStateErrorCode.INVALID_NAME]: `Name must be non-blank, at most ${MAX_PRODUCT_NAME_LENGTH} characters, without leading or trailing spaces`,
  [ProductStateErrorCode.INVALID_DESCRIPTION]: `Description must be a string of at most ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters`,
  [ProductStateErrorCode.INVALID_STATUS]:
    'Status must be DRAFT, ACTIVE or DISCONTINUED',
  [ProductStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED]:
    'The product lifecycle does not allow this status change',
  [ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED]:
    'SKU can only change while the product is DRAFT',
});
