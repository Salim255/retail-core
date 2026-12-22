import { ProductStatus } from './product-status.type.js';
import { ProductUnit } from './product-unit.type.js';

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
