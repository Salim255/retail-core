import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import {
  buildSaleLineTotal,
  countProducts,
  sumLineTotals,
  sumQuantities,
} from './sale-pricing-calculator.utils.js';

describe('sale pricing calculator utils', () => {
  const line = (
    saleItemId: string,
    productId: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId,
      productName: productId,
      sku: `${productId}-SKU`,
      quantity,
      unitPrice,
    });
  const items = [
    line('ITEM-1', 'MILK', 2, 1.5),
    line('ITEM-2', 'BREAD', 3, 1.2),
    line('ITEM-3', 'COFFEE', 1, 5.5),
  ];

  it('builds a frozen line total', () => {
    const total = buildSaleLineTotal(items[1]);
    expect(total).toEqual({ ...items[1], lineTotal: 3.6 });
    expect(Object.isFrozen(total)).toBe(true);
  });

  it('sums line totals exactly', () => {
    expect(sumLineTotals(items)).toBe(12.1);
    expect(
      sumLineTotals([line('A', 'A', 1, 0.1), line('B', 'B', 1, 0.2)]),
    ).toBe(0.3);
    expect(sumLineTotals([])).toBe(0);
  });

  it('sums quantities', () => {
    expect(sumQuantities(items)).toBe(6);
    expect(sumQuantities([])).toBe(0);
  });

  it('counts distinct products', () => {
    expect(countProducts(items)).toBe(3);
    expect(countProducts([items[0], line('ITEM-9', 'MILK', 1, 1.5)])).toBe(1);
    expect(countProducts([])).toBe(0);
  });
});
