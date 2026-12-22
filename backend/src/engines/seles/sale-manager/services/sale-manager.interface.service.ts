import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../types/sale-customer-change-result.type.js';
import { SaleInitiation } from '../types/sale-initiation.type.js';

/**
 * Sale Manager: creates customer purchases and manages their general
 * business information before checkout. Sale State defines what a valid
 * sale looks like; the Sale Manager defines the business operations that
 * initialize and manage it.
 *
 * Three operations, each with one purpose and explicit rules (there is
 * deliberately no generic updateSale):
 *
 *   Operation       Purpose                                     Actors
 *   createSale      initiates a new customer purchase at a      cashier initiates,
 *                   retail location                             Sale Manager creates
 *   assignCustomer  associates an open sale with a registered   customer identifies,
 *                   customer                                    cashier assigns
 *   removeCustomer  returns an open sale to an anonymous        cashier removes
 *                   purchase
 *
 * The flow:
 * 1. Cashier CSH-001, working at store ST-001, initiates a purchase.
 * 2. The Sale Manager creates the sale with the permanent identity SAL-001.
 * 3. The customer is assigned (e.g. from their loyalty card), or the
 *    purchase stays anonymous.
 * 4. The empty sale is now available for product scanning.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-change-invariants    the rules of every operation
 * - sale-creation             createSale
 * - sale-customer-assignment  assignCustomer
 * - sale-customer-removal     removeCustomer
 *
 * The sale id, location, cashier and currency are permanent once the
 * sale exists.
 *
 * Not responsible for (handled by other sales components):
 * - scanning products, changing quantities, removing items
 * - checkout, payment, completion and cancellation
 * - storing or listing sales, registering or looking up customers
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class SaleManagerService {
  /** @see SaleCreationService.createSale */
  abstract createSale(
    initiation: SaleInitiation,
    existingSales: readonly SaleState[],
  ): SaleState;

  /** @see SaleCustomerAssignmentService.assignCustomer */
  abstract assignCustomer(
    state: SaleState,
    customerId: string,
  ): SaleCustomerChangeResult;

  /** @see SaleCustomerRemovalService.removeCustomer */
  abstract removeCustomer(state: SaleState): SaleCustomerChangeResult;
}
