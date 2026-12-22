import { SaleState } from '../../types/sale-state.type.js';

/**
 * Sale State Invariants: the single place where the structural and
 * monetary rules of a sale are enforced.
 *
 * Structure:
 * - saleId, locationId and cashierId are non-blank strings
 * - customerId is a non-blank string, or null for an anonymous purchase
 * - currency is a 3-letter ISO 4217 code
 * - status is OPEN, PENDING_PAYMENT, COMPLETED or CANCELLED
 * - items is a list
 *
 * Items:
 * - each item has a non-blank saleItemId, productId, productName and sku
 * - quantity is a positive whole number
 * - unitPrice is a non-negative amount with at most 2 decimals
 * - saleItemIds are unique, and there is at most one item per product
 *
 * Status:
 * - a sale PENDING_PAYMENT or COMPLETED has at least one item
 */
export abstract class SaleStateInvariantsService {
  /**
   * Verifies every invariant, in the order listed.
   * @throws InvalidSaleStateError naming the first violated rule.
   */
  abstract validateSaleState(state: SaleState): void;
}
