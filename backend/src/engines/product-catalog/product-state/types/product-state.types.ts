/** Where a product is in its business lifecycle. */
export enum ProductStatus {
  /** Being defined; cannot be stocked, sold or purchased yet. */
  DRAFT = 'DRAFT',
  /** Fully available to the business. */
  ACTIVE = 'ACTIVE',
  /** No longer purchased; remaining stock can still be held and sold. */
  DISCONTINUED = 'DISCONTINUED',
}

/** The editable business definition of a product. */
export interface ProductDefinition {
  /** Stock keeping unit, e.g. LAPTOP-15-PRO. */
  readonly sku: string;
  /** Display name. */
  readonly name: string;
  /** Free-text description; may be empty. */
  readonly description: string;
}

/**
 * The current business definition of one product. `productId` is the
 * same id the Inventory Engine uses for its stock states.
 */
export interface ProductState extends ProductDefinition {
  readonly productId: string;
  readonly status: ProductStatus;
}

/** What is needed to define a new product. Description defaults to ''. */
export interface NewProductDefinition {
  readonly productId: string;
  readonly sku: string;
  readonly name: string;
  readonly description?: string;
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
  INVALID_NAME = 'INVALID_NAME',
  INVALID_DESCRIPTION = 'INVALID_DESCRIPTION',
  INVALID_STATUS = 'INVALID_STATUS',
  STATUS_TRANSITION_NOT_ALLOWED = 'STATUS_TRANSITION_NOT_ALLOWED',
  SKU_CHANGE_NOT_ALLOWED = 'SKU_CHANGE_NOT_ALLOWED',
}
