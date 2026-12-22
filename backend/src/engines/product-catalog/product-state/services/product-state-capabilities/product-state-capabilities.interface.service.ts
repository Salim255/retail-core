import { ProductCapabilities } from '../../types/product-capabilities.type.js';
import { ProductState } from '../../types/product-state.type.js';

/**
 * Product State Capabilities: answers what the business may do with a
 * product. Capabilities are derived from the status, never stored.
 *
 * | Status   | Stock | Sell | Purchase |
 * |----------|-------|------|----------|
 * | DRAFT    | no    | no   | no       |
 * | ACTIVE   | yes   | yes  | yes      |
 * | INACTIVE | yes   | no   | no       |
 * | ARCHIVED | no    | no   | no       |
 *
 * Each operation validates the state first.
 */
export abstract class ProductStateCapabilitiesService {
  /**
   * Returns all three capabilities at once, frozen.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract getProductCapabilities(state: ProductState): ProductCapabilities;

  /**
   * True if the product may be held in inventory.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract canStockProduct(state: ProductState): boolean;

  /**
   * True if the product may be sold to customers.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract canSellProduct(state: ProductState): boolean;

  /**
   * True if the product may be bought from suppliers.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract canPurchaseProduct(state: ProductState): boolean;
}
