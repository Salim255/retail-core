/**
 * Where one checkout attempt is:
 * - PREPARED   Stock is reserved and the sale is locked, awaiting payment.
 *              The only active status: a sale has at most one at a time.
 * - COMPLETED  Payment succeeded and the reservations were fulfilled.
 * - ABANDONED  The customer left checkout; reservations released and the
 *              sale returned to OPEN. A new attempt needs a new checkout.
 * - CANCELLED  The purchase was cancelled; reservations released.
 * COMPLETED, ABANDONED and CANCELLED are terminal.
 */
export type CheckoutStatus =
  'PREPARED' | 'COMPLETED' | 'ABANDONED' | 'CANCELLED';
