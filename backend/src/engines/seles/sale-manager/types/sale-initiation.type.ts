/**
 * What is needed to initiate a new customer purchase: the cashier who
 * starts it, the retail location where it happens, and its currency.
 * The sale id is not part of it: the Sale Manager assigns it.
 */
export interface SaleInitiation {
  /** The cashier initiating the purchase, e.g. CSH-001. */
  readonly cashierId: string;
  /** The retail location (store) of the purchase, e.g. ST-001. */
  readonly locationId: string;
  /** ISO 4217 code of the sale's prices, e.g. EUR. */
  readonly currency: string;
}
