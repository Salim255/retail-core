/**
 * One product in the sale: what it is, how many units, at which price.
 * productName, sku and unitPrice are captured when the item is added, so
 * later catalog changes do not alter a sale (or its receipt).
 */
export interface SaleItemState {
  /** Identity of the item within the sale; unique in the sale. */
  readonly saleItemId: string;
  readonly productId: string;
  /** The product's name captured when it was added. */
  readonly productName: string;
  /** The product's SKU captured when it was added. */
  readonly sku: string;
  /** Units purchased: a positive whole number. */
  readonly quantity: number;
  /**
   * The product's selling price captured when it was added, in the sale's
   * currency. Later catalog price changes do not affect it.
   */
  readonly unitPrice: number;
}
