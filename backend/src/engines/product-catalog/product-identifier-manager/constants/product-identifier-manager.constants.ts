import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductStatus } from '../../product-state/types/product-status.type.js';
import { ProductIdentifierErrorCode } from '../types/product-identifier-error-code.enum.js';
import { ProductIdentifierType } from '../types/product-identifier-type.type.js';

export const PRODUCT_IDENTIFIER_TYPES: readonly ProductIdentifierType[] =
  Object.freeze(['PRODUCT_ID', 'SKU', 'BARCODE']);

/** The product field that holds each identifier. */
export const PRODUCT_IDENTIFIER_FIELDS: Readonly<
  Record<ProductIdentifierType, keyof ProductState>
> = Object.freeze({
  PRODUCT_ID: 'productId',
  SKU: 'sku',
  BARCODE: 'barcode',
});

/** Statuses in which a product's identifiers can no longer change. */
export const IDENTIFIER_LOCKED_PRODUCT_STATUSES: readonly ProductStatus[] =
  Object.freeze(['ARCHIVED']);

export const PRODUCT_IDENTIFIER_ERROR_MESSAGES: Readonly<
  Record<ProductIdentifierErrorCode, string>
> = Object.freeze({
  [ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION]:
    'Existing products must be given as a list',
  [ProductIdentifierErrorCode.INVALID_IDENTIFIER_TYPE]: `Identifier type must be one of ${PRODUCT_IDENTIFIER_TYPES.join(', ')}`,
  [ProductIdentifierErrorCode.BARCODE_REQUIRED]:
    'A barcode is required; use removeProductBarcode to remove one',
  [ProductIdentifierErrorCode.PRODUCT_NOT_REGISTERED]:
    'Product is not among the existing products',
  [ProductIdentifierErrorCode.PRODUCT_ARCHIVED]:
    'The identifiers of an archived product cannot change',
  [ProductIdentifierErrorCode.PRODUCT_ID_ALREADY_IN_USE]:
    'Another product already uses this product id',
  [ProductIdentifierErrorCode.SKU_ALREADY_IN_USE]:
    'Another product already uses this SKU',
  [ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE]:
    'Another product already uses this barcode',
});
