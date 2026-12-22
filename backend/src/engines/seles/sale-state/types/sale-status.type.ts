/**
 * Where a sale is in its lifecycle:
 * - OPEN             The purchase is in progress; items can still change.
 * - PENDING_PAYMENT  The basket is closed and awaits payment; items are
 *                    locked, but the sale can be reopened.
 * - COMPLETED        The purchase is paid and concluded; the sale is final.
 * - CANCELLED        The purchase was abandoned; the sale is final.
 */
export type SaleStatus = 'OPEN' | 'PENDING_PAYMENT' | 'COMPLETED' | 'CANCELLED';
