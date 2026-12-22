import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SaleLineTotal } from './sale-line-total.type.js';

/** The complete monetary and quantitative summary of a purchase. */
export interface SaleSummary {
  readonly saleId: string;
  readonly locationId: string;
  readonly currency: string;
  readonly status: SaleStatus;
  /** Every purchase line with its total, in the sale's order. */
  readonly lines: readonly SaleLineTotal[];
  /** Number of different products in the purchase. */
  readonly distinctProducts: number;
  /** Units purchased, all lines together. */
  readonly totalQuantity: number;
  /** What the customer must pay, exact to the cent. */
  readonly totalAmount: number;
}
