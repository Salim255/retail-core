/** The permanent identity of a sale: which sale, where, and by whom. */
export interface SaleIdentity {
  readonly saleId: string;
  readonly locationId: string;
  readonly cashierId: string;
}
