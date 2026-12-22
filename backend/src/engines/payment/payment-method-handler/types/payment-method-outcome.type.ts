/**
 * The result of executing a payment, whatever its method. These are
 * execution outcomes, not Payment State statuses: PENDING is a lifecycle
 * status, never an execution outcome.
 *
 * - SUCCEEDED: the required amount has been collected.
 * - FAILED: the payment definitively failed; no money was collected or
 *   retained.
 * - UNCERTAIN: the monetary outcome cannot be established yet; no other
 *   payment may be attempted.
 */
export type PaymentMethodOutcome = 'SUCCEEDED' | 'FAILED' | 'UNCERTAIN';
