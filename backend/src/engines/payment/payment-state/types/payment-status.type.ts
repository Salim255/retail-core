/**
 * The outcome of one payment attempt:
 * - PENDING     Created; processing has not started.
 * - PROCESSING  The payment operation is in progress.
 * - UNCERTAIN   The final outcome is unknown (e.g. the card terminal
 *               stopped answering). Neither success nor failure may be
 *               assumed: retrying as if it failed could charge twice.
 * - SUCCEEDED   The required amount was collected.
 * - FAILED      The attempt definitively failed without collecting funds.
 * - CANCELLED   The attempt was safely abandoned without collecting funds.
 * SUCCEEDED, FAILED and CANCELLED are terminal. Which status may follow
 * which is decided by the Payment Lifecycle Manager.
 */
export type PaymentStatus =
  'PENDING' | 'PROCESSING' | 'UNCERTAIN' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';
