/**
 * What should happen during a cash payment, in cents: what the purchase
 * should absorb and what must be returned. Expected amounts, not
 * confirmed ones: calculating them proves nothing about execution.
 */
export interface CashAmountBreakdown {
  readonly requiredAmount: number;
  readonly tenderedAmount: number;
  /** Always the required amount: payments are never partial. */
  readonly expectedAppliedAmount: number;
  /** Tendered minus required; never negative. */
  readonly requiredChangeAmount: number;
}
