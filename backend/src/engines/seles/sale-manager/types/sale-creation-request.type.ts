/**
 * What the caller supplies to request the creation of a sale: its
 * sale id, the retail location, the cashier and the currency.
 *
 * Sale id policy: sale ids are globally unique and case-sensitive
 * ("SAL-001" and "sal-001" are different ids). The caller chooses the id;
 * the Sale Manager verifies it is unique within the sales collection.
 */
export interface SaleCreationRequest {
  /** The new sale's permanent sale id, e.g. SAL-001. */
  readonly saleId: string;
  /** The retail location (store) of the purchase, e.g. ST-001. */
  readonly locationId: string;
  /** The cashier handling the purchase, e.g. CSH-001. */
  readonly cashierId: string;
  /** ISO 4217 code of the sale's prices, e.g. EUR. */
  readonly currency: string;
}
