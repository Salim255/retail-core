import { ProductStatus } from '../../product-state/types/product-state.types.js';
import {
  ProductChangeErrorCode,
  ProductDetailsUpdate,
  ProductIdentifiersUpdate,
} from '../types/product-manager.types.js';

/** The fields updateProductDetails may change. */
export const PRODUCT_DETAIL_FIELDS: readonly (keyof ProductDetailsUpdate)[] =
  Object.freeze(['name', 'description']);

/** The fields updateProductIdentifiers may change. */
export const PRODUCT_IDENTIFIER_FIELDS: readonly (keyof ProductIdentifiersUpdate)[] =
  Object.freeze(['sku', 'barcode']);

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
