/**
 * How the customer pays:
 * - CASH  Money handed to the cashier; more than required may be received
 *         and the difference returned as change.
 * - CARD  A simulated card charge of exactly the required amount. No card
 *         number, security code or other card data is stored.
 */
export type PaymentMethod = 'CASH' | 'CARD';
