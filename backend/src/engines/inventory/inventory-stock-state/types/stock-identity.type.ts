/**
 * Identifies one stock state: which product at which inventory location.
 * The same product at two locations has two independent stock states.
 */
export interface StockIdentity {
  readonly productId: string;
  readonly locationId: string;
}
