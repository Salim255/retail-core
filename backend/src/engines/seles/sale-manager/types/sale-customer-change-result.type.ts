import { SaleState } from '../../sale-state/types/sale-state.type.js';

/** The outcome of assigning or removing a customer. */
export interface SaleCustomerChangeResult {
  readonly state: SaleState;
  /** The customer before the change; null if the purchase was anonymous. */
  readonly previousCustomerId: string | null;
  /** The customer after the change; null if the purchase is anonymous. */
  readonly customerId: string | null;
}
