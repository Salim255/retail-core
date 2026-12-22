import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../types/sale-customer-change-result.type.js';
import { SaleCreationRequest } from '../types/sale-creation-request.type.js';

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
 * Responsibilities around a sale's creation:
 *
 *   Responsibility                     Owner
 *   Request sale creation              Caller
 *   Validate sale id uniqueness        Sale Manager
 *   Construct valid initial state      Sale State factory
 *   Accept and retain resulting state  Caller
 *
 * Sale id policy: sale ids (saleId) are globally unique and case-sensitive, and
 * the caller supplies the complete existing sales collection. Uniqueness
 * holds relative to that collection; concurrent creations are not yet
 * guarded (a later transactions and concurrency concern).
 *
 * The flow:
 * 1. Cashier CSH-001, working at store ST-001, requests sale SAL-001.
 * 2. The Sale Manager verifies no existing sale uses SAL-001, and the
 *    Sale State factory builds it: OPEN, empty and anonymous.
 * 3. The customer is assigned (e.g. from their loyalty card), or the
 *    purchase stays anonymous.
 * 4. The empty sale is now available for product scanning.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-change-invariants    the rules of every operation, sale id included
 * - sale-id-validation        every sale has a valid, unique, permanent
 *                             sale id (saleId) in the collection (internal)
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
 * - storing or listing sales, generating sale ids, registering or
 *   looking up customers
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class SaleManagerService {
  /** @see SaleCreationService.createSale */
  abstract createSale(
    request: SaleCreationRequest,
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
