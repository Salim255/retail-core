/** The monetary amount of one purchase line. */
export interface SaleLineTotal {
  readonly saleItemId: string;
  readonly productId: string;
  readonly productName: string;
  readonly sku: string;
  /** Units purchased. */
  readonly quantity: number;
  /** Price per unit captured in the sale, in the sale's currency. */
  readonly unitPrice: number;
  /** quantity x unitPrice, exact to the cent. */
  readonly lineTotal: number;
}
