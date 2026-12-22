/**
 * The payment condition of a checkout, derived from its payment attempts:
 * - NO_PAYMENT: no successful or unresolved attempt (failed and cancelled
 *   ones are preserved but do not count)
 * - UNRESOLVED: a PENDING, PROCESSING or UNCERTAIN attempt exists
 * - SATISFIED: exactly one valid successful attempt covers the obligation
 * - NOT_REQUIRED: the checkout total is zero and it has no attempts
 */
export type CheckoutPaymentCondition =
  'NO_PAYMENT' | 'UNRESOLVED' | 'SATISFIED' | 'NOT_REQUIRED';
