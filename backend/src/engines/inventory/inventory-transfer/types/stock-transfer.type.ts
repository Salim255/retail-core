/** Describes a completed transfer. */
export interface StockTransfer {
  readonly transferId: string;
  readonly productId: string;
  readonly sourceLocationId: string;
  readonly destinationLocationId: string;
  readonly quantity: number;
}
