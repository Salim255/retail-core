import { SaleState } from '../../types/sale-state.types.js';

/**
 * Sale State Invariants: the single place where the structural and
 * monetary rules of a sale are enforced.
 *
 * Structure:
 * - saleId, locationId and cashierId are non-blank strings
 * - currency is a 3-letter ISO 4217 code
 * - status is OPEN, COMPLETED or CANCELLED
 * - items is a list
 *
 * Items:
 * - each item has a non-blank productId
 * - quantity is a positive whole number
 * - unitPrice is a non-negative amount with at most 2 decimals
 * - at most one item per product
 *
 * Status:
 * - a COMPLETED sale has at least one item
 */
export abstract class SaleStateInvariantsService {
  /**
   * Verifies every invariant, in the order listed.
   * @throws InvalidSaleStateError naming the first violated rule.
   */
  abstract validateSaleState(state: SaleState): void;
}
