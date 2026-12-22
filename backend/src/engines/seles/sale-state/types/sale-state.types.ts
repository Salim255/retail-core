/**
 * Where a sale is in its lifecycle:
 * - OPEN       The purchase is in progress; items can still change.
 * - COMPLETED  The purchase is concluded; the sale is final.
 * - CANCELLED  The purchase was abandoned; the sale is final.
 */
export type SaleStatus = 'OPEN' | 'COMPLETED' | 'CANCELLED';

/** One product in the sale: how many units, at which captured price. */
export interface SaleItem {
  readonly productId: string;
  /** Units purchased: a positive whole number. */
  readonly quantity: number;
  /**
   * The product's selling price captured when it was added, in the sale's
   * currency. Later catalog price changes do not affect it.
   */
  readonly unitPrice: number;
}

/** Everything the system currently knows about one customer purchase. */
export interface SaleState {
  /** Permanent identity of the sale. */
  readonly saleId: string;
  /** Where the sale takes place (store, till); permanent. */
  readonly locationId: string;
  /** The cashier who handles the sale; permanent. */
  readonly cashierId: string;
  /** ISO 4217 code shared by every price in the sale; permanent. */
  readonly currency: string;
  readonly status: SaleStatus;
  /** At most one item per product, in the order they were added. */
  readonly items: readonly SaleItem[];
}

/** The permanent identity of a sale: which sale, where, and by whom. */
export interface SaleIdentity {
  readonly saleId: string;
  readonly locationId: string;
  readonly cashierId: string;
}

/** What a caller supplies to start a sale. */
export interface NewSaleDefinition {
  readonly saleId: string;
  readonly locationId: string;
  readonly cashierId: string;
  readonly currency: string;
}

/** A proposed next state; identity is always kept from the current one. */
export type ProposedSaleState = Omit<
  SaleState,
  'saleId' | 'locationId' | 'cashierId'
>;

/** A item with its derived total. */
export interface SaleItemTotal extends SaleItem {
  /** quantity x unitPrice, exact to the cent. */
  readonly itemTotal: number;
}

/** Identifies which sale state rule was violated. */
export enum SaleStateErrorCode {
  // structure
  INVALID_SALE_STATE = 'INVALID_SALE_STATE',
  INVALID_SALE_ID = 'INVALID_SALE_ID',
  INVALID_LOCATION_ID = 'INVALID_LOCATION_ID',
  INVALID_CASHIER_ID = 'INVALID_CASHIER_ID',
  INVALID_CURRENCY = 'INVALID_CURRENCY',
  INVALID_SALE_STATUS = 'INVALID_SALE_STATUS',
  INVALID_SALE_ITEMS = 'INVALID_SALE_ITEMS',
  // items
  INVALID_SALE_ITEM = 'INVALID_SALE_ITEM',
  INVALID_ITEM_PRODUCT_ID = 'INVALID_ITEM_PRODUCT_ID',
  INVALID_ITEM_QUANTITY = 'INVALID_ITEM_QUANTITY',
  INVALID_ITEM_UNIT_PRICE = 'INVALID_ITEM_UNIT_PRICE',
  DUPLICATE_ITEM_PRODUCT = 'DUPLICATE_ITEM_PRODUCT',
  // status
  EMPTY_COMPLETED_SALE = 'EMPTY_COMPLETED_SALE',
  // transitions
  STATUS_TRANSITION_NOT_ALLOWED = 'STATUS_TRANSITION_NOT_ALLOWED',
  CURRENCY_CHANGE_NOT_ALLOWED = 'CURRENCY_CHANGE_NOT_ALLOWED',
  CLOSED_SALE_MODIFICATION_NOT_ALLOWED = 'CLOSED_SALE_MODIFICATION_NOT_ALLOWED',
}
