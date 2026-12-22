import { ProductState } from '../../product-state/types/product-state.types.js';

/** The identifiers a product can be found by. */
export type ProductIdentifierType = 'PRODUCT_ID' | 'SKU' | 'BARCODE';

/** The identifiers that can change after creation. */
export type ChangeableProductIdentifierType = Exclude<
  ProductIdentifierType,
  'PRODUCT_ID'
>;

/** The outcome of an identifier change. */
export interface ProductIdentifierChange {
  readonly state: ProductState;
  readonly identifierType: ChangeableProductIdentifierType;
  readonly previousValue: string | null;
  readonly newValue: string | null;
}

/** Identifies which identifier rule was violated. */
export enum ProductIdentifierErrorCode {
  INVALID_PRODUCT_COLLECTION = 'INVALID_PRODUCT_COLLECTION',
  INVALID_IDENTIFIER_TYPE = 'INVALID_IDENTIFIER_TYPE',
  BARCODE_REQUIRED = 'BARCODE_REQUIRED',
  PRODUCT_NOT_REGISTERED = 'PRODUCT_NOT_REGISTERED',
  PRODUCT_ARCHIVED = 'PRODUCT_ARCHIVED',
  PRODUCT_ID_ALREADY_IN_USE = 'PRODUCT_ID_ALREADY_IN_USE',
  SKU_ALREADY_IN_USE = 'SKU_ALREADY_IN_USE',
  BARCODE_ALREADY_IN_USE = 'BARCODE_ALREADY_IN_USE',
}
