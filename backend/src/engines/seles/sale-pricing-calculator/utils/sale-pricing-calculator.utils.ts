import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import {
  calculateItemTotalInMinorUnits,
  fromMinorUnits,
} from '../../sale-state/utils/sale-state.utils.js';
import { SaleLineTotal } from '../types/sale-line-total.type.js';

/** The frozen total of one purchase line, exact to the cent. */
export function buildSaleLineTotal(item: SaleItemState): SaleLineTotal {
  return Object.freeze({
    saleItemId: item.saleItemId,
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: fromMinorUnits(calculateItemTotalInMinorUnits(item)),
  });
}

/**
 * The total of every line, summed in whole minor units (cents) so the
 * result is exact: 3.00 + 3.60 + 5.50 = 12.10, never 12.099999.
 */
export function sumLineTotals(items: readonly SaleItemState[]): number {
  return fromMinorUnits(
    items.reduce(
      (total, item) => total + calculateItemTotalInMinorUnits(item),
      0,
    ),
  );
}

/** The units of every line together. */
export function sumQuantities(items: readonly SaleItemState[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

/** The number of different products among the lines. */
export function countProducts(items: readonly SaleItemState[]): number {
  return new Set(items.map((item) => item.productId)).size;
}
