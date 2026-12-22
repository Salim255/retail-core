import { ProposedSaleState } from '../../sale-state/types/proposed-sale-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import {
  FIRST_SALE_NUMBER,
  SALE_ID_PATTERN,
  SALE_ID_PREFIX,
  SALE_NUMBER_MIN_DIGITS,
} from '../constants/sale-manager.constants.js';
import { SaleCustomerChangeResult } from '../types/sale-customer-change-result.type.js';

/** A string with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** The sale id for a sale number: 1 -> SAL-001, 1234 -> SAL-1234. */
export function formatSaleId(saleNumber: number): string {
  return `${SALE_ID_PREFIX}${String(saleNumber).padStart(SALE_NUMBER_MIN_DIGITS, '0')}`;
}

/** The sale number inside a Sale Manager id, or null for any other id. */
export function parseSaleNumber(saleId: unknown): number | null {
  if (typeof saleId !== 'string') {
    return null;
  }
  const match = SALE_ID_PATTERN.exec(saleId);
  return match ? Number(match[1]) : null;
}

/**
 * The id for the next sale: one past the highest sale number already
 * issued, so it never repeats one, even if earlier sales are missing.
 * Ids not issued by the Sale Manager are ignored.
 */
export function generateNextSaleId(
  existingSales: readonly SaleState[],
): string {
  const highest = existingSales.reduce((max, sale) => {
    const saleNumber = parseSaleNumber(sale.saleId);
    return saleNumber !== null && saleNumber > max ? saleNumber : max;
  }, FIRST_SALE_NUMBER - 1);
  return formatSaleId(highest + 1);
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
