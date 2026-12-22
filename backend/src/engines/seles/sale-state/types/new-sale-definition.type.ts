/** What a caller supplies to start a sale. */
export interface NewSaleDefinition {
  readonly saleId: string;
  readonly locationId: string;
  readonly cashierId: string;
  readonly currency: string;
}
