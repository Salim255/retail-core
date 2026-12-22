import { ProposedSaleState } from '../../sale-state/types/proposed-sale-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../types/sale-customer-change-result.type.js';

/** A string with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * The sale in `sales` using exactly this id (case-sensitive), or null.
 * Every sale is considered, whatever its status, location or cashier;
 * the collection is only read, never modified.
 */
export function findSaleById(
  sales: readonly SaleState[],
  saleId: string,
): SaleState | null {
  return sales.find((sale) => sale.saleId === saleId) ?? null;
}

/** Builds the frozen result of a customer assignment or removal. */
export function buildCustomerChangeResult(
  before: SaleState,
  after: SaleState,
): SaleCustomerChangeResult {
  return Object.freeze({
    state: after,
    previousCustomerId: before.customerId,
    customerId: after.customerId,
  });
}

/** A proposal identical to the current state except for the customer. */
export function buildProposedSaleWithCustomer(
  current: SaleState,
  customerId: string | null,
): ProposedSaleState {
  return {
    currency: current.currency,
    customerId,
    status: current.status,
    items: current.items,
  };
}
