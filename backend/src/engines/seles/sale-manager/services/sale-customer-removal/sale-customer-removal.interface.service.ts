import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../../types/sale-customer-change-result.type.js';

/**
 * Remove Customer Association: returns an existing open sale to an
 * anonymous purchase.
 *
 * Actors: the cashier removes the customer, e.g. when the wrong customer
 * was assigned or the customer withdraws.
 *
 * Rules:
 * - the sale is OPEN (before checkout)
 * - the sale is associated with a customer: an anonymous sale has nothing
 *   to remove
 * - items, status, currency and the sale's identity do not change
 */
export abstract class SaleCustomerRemovalService {
  /**
   * @returns the new immutable state, with the previous customer and null;
   *   the given state is never modified.
   * @throws InvalidSaleChangeError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract removeCustomer(state: SaleState): SaleCustomerChangeResult;
}
