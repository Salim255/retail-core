import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';

/**
 * Create Sale: initiates a new customer purchase at a particular retail
 * location.
 *
 * The responsibilities remain clearly separated:
 *
 *   Responsibility                   Owner
 *   Request sale creation            Caller
 *   Validate sale id uniqueness      Sale Manager (Sale ID Validation)
 *   Construct valid initial state    Sale State factory (createSaleState)
 *   Accept and retain resulting state  Caller
 *
 * Example: cashier CSH-001, working at store ST-001, requests a sale with
 * the id SAL-001. No existing sale uses SAL-001, so the Sale State factory
 * builds it: OPEN, empty and anonymous, available for product scanning.
 * The caller keeps the returned state, typically by adding it to its
 * sales collection.
 *
 * Rules, in order:
 * - the request is an object naming a location, a cashier and an ISO
 *   currency
 * - the sale id is a non-blank string, and no existing sale uses it,
 *   whatever that sale's status, location or cashier (case-sensitive)
 * - a new sale is always OPEN, without items, and anonymous
 */
export abstract class SaleCreationService {
  /**
   * @param existingSales the complete sales collection; only read, never
   *   modified.
   * @returns the new, immutable sale; the caller accepts and retains it.
   * @throws InvalidSaleChangeError naming the first violated rule.
   */
  abstract createSale(
    request: SaleCreationRequest,
    existingSales: readonly SaleState[],
  ): SaleState;
}
