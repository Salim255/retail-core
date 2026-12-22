import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../../types/sale-customer-change-result.type.js';

/**
 * Assign Customer: associates an existing open sale with a registered
 * customer.
 *
 * Actors: the customer identifies themselves (e.g. with a loyalty card);
 * the cashier assigns them to the sale.
 *
 * Rules:
 * - the customer id is a non-blank string
 * - the sale is OPEN (before checkout)
 * - the sale is anonymous: replacing a customer means removing the
 *   current one first, so a customer is never overwritten by mistake
 * - items, status, currency, location, cashier and sale id do not
 *   change; the sale id is checked to be preserved (Sale ID Validation)
 *
 * Confirming that the customer is registered is the caller's concern: the
 * Sale Manager records the association, it does not look customers up.
 */
export abstract class SaleCustomerAssignmentService {
  /**
   * @returns the new immutable state, with the previous (null) and new
   *   customer; the given state is never modified.
   * @throws InvalidSaleChangeError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract assignCustomer(
    state: SaleState,
    customerId: string,
  ): SaleCustomerChangeResult;
}
