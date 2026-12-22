import { SaleItemState } from '../../types/sale-item-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../types/sale-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from './sale-state-totals.implementation.service.js';

describe('SaleStateTotalsServiceImpl', () => {
  const totals = new SaleStateTotalsServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
  const saleWith = (
    items: SaleItemState[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(items.map((item) => Object.freeze(item))),
    });
  const laptopItem: SaleItemState = {
    saleItemId: 'ITEM-LAPTOP',
    productId: 'LAPTOP',
    productName: 'Laptop',
    sku: 'LAPTOP-SKU',
    quantity: 1,
    unitPrice: 1299.99,
  };
  const mouseItem: SaleItemState = {
    saleItemId: 'ITEM-MOUSE',
    productId: 'MOUSE',
    productName: 'Mouse',
    sku: 'MOUSE-SKU',
    quantity: 3,
    unitPrice: 19.99,
  };
  const errorWith = (code: SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it('calculates each item total', () => {
    const itemTotals = totals.calculateSaleItemTotals(
      saleWith([laptopItem, mouseItem]),
    );
    expect(itemTotals).toEqual([
      { ...laptopItem, itemTotal: 1299.99 },
      { ...mouseItem, itemTotal: 59.97 },
    ]);
    expect(Object.isFrozen(itemTotals)).toBe(true);
    expect(Object.isFrozen(itemTotals[0])).toBe(true);
  });

  it('calculates the sale total exactly', () => {
    expect(totals.calculateSaleTotal(saleWith([laptopItem, mouseItem]))).toBe(
      1359.96,
    );
  });

  it('carries no floating-point drift', () => {
    const sale = saleWith([
      {
        saleItemId: 'ITEM-A',
        productId: 'A',
        productName: 'A',
        sku: 'A-SKU',
        quantity: 1,
        unitPrice: 0.1,
      },
      {
        saleItemId: 'ITEM-B',
        productId: 'B',
        productName: 'B',
        sku: 'B-SKU',
        quantity: 1,
        unitPrice: 0.2,
      },
    ]);
    expect(totals.calculateSaleTotal(sale)).toBe(0.3);
  });

  it('counts the units across items', () => {
    expect(totals.countSaleUnits(saleWith([laptopItem, mouseItem]))).toBe(4);
  });

  it.each<SaleStatus>(['OPEN', 'CANCELLED'])(
    'returns zero for an empty %s sale',
    (status) => {
      const empty = saleWith([], status);
      expect(totals.calculateSaleTotal(empty)).toBe(0);
      expect(totals.countSaleUnits(empty)).toBe(0);
      expect(totals.calculateSaleItemTotals(empty)).toEqual([]);
    },
  );

  it('rejects an invalid sale', () => {
    expect(() =>
      totals.calculateSaleTotal(saleWith([{ ...mouseItem, quantity: 0 }])),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_ITEM_QUANTITY));
  });
});
