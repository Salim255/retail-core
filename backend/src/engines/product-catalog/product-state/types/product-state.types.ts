/**
 * Where a product is in its business lifecycle:
 * - DRAFT     The product is being prepared. It is not yet eligible for sale.
 * - ACTIVE    The product is enabled for normal commercial operations.
 * - INACTIVE  The product is temporarily disabled but may be reactivated.
 * - ARCHIVED  The product is permanently retired from normal commercial
 *             operations.
 */
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

/** The unit a product is counted and sold in. */
export type ProductUnit = 'PIECE';

/**
 * The current business definition of one product. `productId` is the
 * same id the Inventory Engine uses for its stock states.
 */
export interface ProductState {
  readonly productId: string;
  /** Stock keeping unit, e.g. LAPTOP-15-PRO. */
  readonly sku: string;
  /** EAN-8, UPC-A, EAN-13 or GTIN-14 digits; null if the product has none. */
  readonly barcode: string | null;

  /** Display name. */
  readonly name: string;
  /** Free-text description; may be empty. */
  readonly description: string;
  /** The category the product belongs to; null if uncategorised. */
  readonly categoryId: string | null;

  readonly unitOfMeasure: ProductUnit;

  /** Price per unit, in major units with at most 2 decimals, e.g. 1299.99. */
  readonly sellingPrice: number;
  /** ISO 4217 currency code, e.g. EUR. */
  readonly currency: string;

  readonly status: ProductStatus;
}

/**
 * The permanent identity of a product: the part that never changes for its
 * whole life. The SKU is not part of it, because it may change while DRAFT.
 */
export interface ProductIdentity {
  readonly productId: string;
}

/**
 * What is needed to define a new product. Optional fields default to:
 * barcode null, description '', categoryId null, unitOfMeasure PIECE.
 */
export interface NewProductDefinition {
  readonly productId: string;
  readonly sku: string;
  readonly barcode?: string | null;
  readonly name: string;
  readonly description?: string;
  readonly categoryId?: string | null;
  readonly unitOfMeasure?: ProductUnit;
  readonly sellingPrice: number;
  readonly currency: string;
}

/** A complete proposed product state, minus the immutable productId. */
export type ProposedProductState = Omit<ProductState, 'productId'>;

/** What the business may do with a product, derived from its status. */
export interface ProductCapabilities {
  readonly canBeStocked: boolean;
  readonly canBeSold: boolean;
  readonly canBePurchased: boolean;
}

/** Identifies which product state rule was violated. */
export enum ProductStateErrorCode {
  INVALID_PRODUCT_STATE = 'INVALID_PRODUCT_STATE',
  INVALID_PRODUCT_ID = 'INVALID_PRODUCT_ID',
  INVALID_SKU = 'INVALID_SKU',
  INVALID_BARCODE = 'INVALID_BARCODE',
  INVALID_NAME = 'INVALID_NAME',
  INVALID_DESCRIPTION = 'INVALID_DESCRIPTION',
  INVALID_CATEGORY_ID = 'INVALID_CATEGORY_ID',
  INVALID_UNIT_OF_MEASURE = 'INVALID_UNIT_OF_MEASURE',
  INVALID_SELLING_PRICE = 'INVALID_SELLING_PRICE',
  INVALID_CURRENCY = 'INVALID_CURRENCY',
  INVALID_STATUS = 'INVALID_STATUS',
  STATUS_TRANSITION_NOT_ALLOWED = 'STATUS_TRANSITION_NOT_ALLOWED',
  SKU_CHANGE_NOT_ALLOWED = 'SKU_CHANGE_NOT_ALLOWED',
}
