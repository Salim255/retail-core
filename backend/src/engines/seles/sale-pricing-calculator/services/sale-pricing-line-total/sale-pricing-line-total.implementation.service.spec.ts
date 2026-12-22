import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SalePricingErrorCode } from '../../types/sale-pricing-error-code.enum.js';
import { SalePricingInvariantsServiceImpl } from '../sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from './sale-pricing-line-total.implementation.service.js';

describe('SalePricingLineTotalServiceImpl', () => {
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const invariants = new SalePricingInvariantsServiceImpl(
    new SaleStateServiceImpl(
      saleInvariants,
      new SaleStateCreationServiceImpl(saleInvariants),
      new SaleStateIdentityServiceImpl(saleInvariants),
      new SaleStateTotalsServiceImpl(saleInvariants),
    ),
  );
  const line = (
    saleItemId: string,
    productName: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId: productName.toUpperCase(),
      productName,
      sku: `${productName.toUpperCase()}-SKU`,
      quantity,
      unitPrice,
    });
  const milk = line('ITEM-1', 'Milk', 2, 1.5);
  const bread = line('ITEM-2', 'Bread', 3, 1.2);
  const coffee = line('ITEM-3', 'Coffee', 1, 5.5);
  const saleWith = (
    items: SaleItemState[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(items),
    });
  /** SAL-001 at ST-001 in EUR: milk, bread and coffee. */
  const basket = saleWith([milk, bread, coffee]);
  const empty = saleWith([]);
  const invalidSale = { ...basket, currency: 'euro' };
  const lineTotal = new SalePricingLineTotalServiceImpl(invariants);

  it.each<[string, number]>([
    ['ITEM-1', 3],
    ['ITEM-2', 3.6],
    ['ITEM-3', 5.5],
  ])('%s totals EUR %p', (saleItemId, expected) => {
    expect(lineTotal.calculateLineTotal(basket, saleItemId).lineTotal).toBe(
      expected,
    );
  });

  it('returns the line details with its total, frozen', () => {
    const result = lineTotal.calculateLineTotal(basket, 'ITEM-1');
    expect(result).toEqual({
      saleItemId: 'ITEM-1',
      productId: 'MILK',
      productName: 'Milk',
      sku: 'MILK-SKU',
      quantity: 2,
      unitPrice: 1.5,
      lineTotal: 3,
    });
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('3 units of milk at EUR 1.50 cost EUR 4.50', () => {
    expect(
      lineTotal.calculateLineTotal(
        saleWith([line('ITEM-1', 'Milk', 3, 1.5)]),
        'ITEM-1',
      ).lineTotal,
    ).toBe(4.5);
  });

  it('is exact to the cent', () => {
    expect(
      lineTotal.calculateLineTotal(
        saleWith([line('ITEM-1', 'Gum', 3, 0.1)]),
        'ITEM-1',
      ).lineTotal,
    ).toBe(0.3);
  });

  it('prices a line of a completed sale', () => {
    expect(
      lineTotal.calculateLineTotal(saleWith([milk], 'COMPLETED'), 'ITEM-1')
        .lineTotal,
    ).toBe(3);
  });

  it('rejects an unknown line and an invalid sale', () => {
    expect(() => lineTotal.calculateLineTotal(basket, 'ITEM-9')).toThrow(
      expect.objectContaining({
        code: SalePricingErrorCode.SALE_ITEM_NOT_FOUND,
      }),
    );
    expect(() => lineTotal.calculateLineTotal(invalidSale, 'ITEM-1')).toThrow(
      expect.objectContaining({ code: 'INVALID_CURRENCY' }),
    );
  });

  it('empty fixture has no lines', () => {
    expect(empty.items).toHaveLength(0);
  });
});
