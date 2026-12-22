/**
 * What the cashier supplies when a product is scanned: how many units to
 * add, and the id the new purchase line receives if the product is not in
 * the sale yet. If the product already has a line, its quantity grows and
 * the line keeps its own id.
 */
export interface SaleItemAddition {
  /** Id for a new purchase line, unique within the sale, e.g. ITEM-001. */
  readonly saleItemId: string;
  /** Units to add: a positive whole number. */
  readonly quantity: number;
}
