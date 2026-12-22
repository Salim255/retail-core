import { ProductState } from '../../product-state/types/product-state.types.js';

/** Descriptive information that can be updated together. */
export interface ProductDetailsUpdate {
  readonly name?: string;
  readonly description?: string;
}

/** Identification codes that can be updated together. */
export interface ProductIdentifiersUpdate {
  /** Only changeable while the product is DRAFT. */
  readonly sku?: string;
  /** A barcode, or null to remove it. */
  readonly barcode?: string | null;
}

/** A category id to assign, or null to remove the current category. */
export type ProductCategoryAssignment = string | null;

/** A product field the Product Manager may change. */
export type ProductManagedField =
  keyof ProductDetailsUpdate | keyof ProductIdentifiersUpdate | 'categoryId';

/** The outcome of an update: the new state and which fields changed. */
export interface ProductUpdateResult {
  readonly state: ProductState;
  /** Requested fields whose value actually changed; empty if none did. */
  readonly changedFields: readonly ProductManagedField[];
}

/** Identifies which product management rule was violated. */
export enum ProductChangeErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  NO_FIELDS_TO_UPDATE = 'NO_FIELDS_TO_UPDATE',
  INVALID_CATEGORY_ASSIGNMENT = 'INVALID_CATEGORY_ASSIGNMENT',
  PRODUCT_ARCHIVED = 'PRODUCT_ARCHIVED',
}
