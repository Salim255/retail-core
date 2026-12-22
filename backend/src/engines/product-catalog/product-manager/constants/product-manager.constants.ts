import { ProductStatus } from '../../product-state/types/product-status.type.js';
import { ProductChangeErrorCode } from '../types/product-change-error-code.enum.js';
import { ProductDetailsUpdate } from '../types/product-details-update.type.js';

/** The fields updateProductDetails may change. */
export const PRODUCT_DETAIL_FIELDS: readonly (keyof ProductDetailsUpdate)[] =
  Object.freeze(['name', 'description']);

/** Statuses in which a product can no longer be edited. */
export const READ_ONLY_PRODUCT_STATUSES: readonly ProductStatus[] =
  Object.freeze(['ARCHIVED']);

export const PRODUCT_CHANGE_ERROR_MESSAGES: Readonly<
  Record<ProductChangeErrorCode, string>
> = Object.freeze({
  [ProductChangeErrorCode.INVALID_REQUEST]:
    'Product update request must be an object',
  [ProductChangeErrorCode.NO_FIELDS_TO_UPDATE]:
    'Product update request must contain at least one field to change',
  [ProductChangeErrorCode.INVALID_CATEGORY_ASSIGNMENT]:
    'Category assignment must be a category id, or null to remove the category',
  [ProductChangeErrorCode.PRODUCT_ARCHIVED]:
    'Archived products are read-only and cannot be edited',
});
