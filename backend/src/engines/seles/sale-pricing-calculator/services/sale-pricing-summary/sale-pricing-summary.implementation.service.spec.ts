import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SalePricingInvariantsServiceImpl } from '../sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingSummaryServiceImpl } from './sale-pricing-summary.implementation.service.js';

describe('SalePricingSummaryServiceImpl', () => {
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
  const summary = new SalePricingSummaryServiceImpl(invariants);

  it('summarises SAL-001: 3 products, 6 units, EUR 12.10', () => {
    expect(summary.calculateSaleSummary(basket)).toEqual({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      status: 'OPEN',
      lines: [
        expect.objectContaining({
          productName: 'Milk',
          quantity: 2,
          unitPrice: 1.5,
          lineTotal: 3,
        }),
        expect.objectContaining({
          productName: 'Bread',
          quantity: 3,
          unitPrice: 1.2,
          lineTotal: 3.6,
        }),
        expect.objectContaining({
          productName: 'Coffee',
          quantity: 1,
          unitPrice: 5.5,
          lineTotal: 5.5,
        }),
      ],
      distinctProducts: 3,
      totalQuantity: 6,
      totalAmount: 12.1,
    });
  });

  it('summarises an empty sale', () => {
    expect(summary.calculateSaleSummary(empty)).toEqual({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      status: 'OPEN',
      lines: [],
      distinctProducts: 0,
      totalQuantity: 0,
      totalAmount: 0,
    });
  });

  it('reports the sale status', () => {
    expect(
      summary.calculateSaleSummary(saleWith([milk], 'COMPLETED')).status,
    ).toBe('COMPLETED');
  });

  it('returns a deeply frozen summary', () => {
    const result = summary.calculateSaleSummary(basket);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.lines)).toBe(true);
    expect(Object.isFrozen(result.lines[0])).toBe(true);
  });

  it('leaves the sale untouched', () => {
    const unfrozen = { ...basket, items: [{ ...milk }, { ...bread }] };
    summary.calculateSaleSummary(unfrozen);
    expect(Object.isFrozen(unfrozen.items)).toBe(false);
    expect(Object.isFrozen(unfrozen.items[0])).toBe(false);
    expect(unfrozen.items).toEqual([milk, bread]);
  });

  it('rejects an invalid sale', () => {
    expect(() => summary.calculateSaleSummary(invalidSale)).toThrow(
      expect.objectContaining({ code: 'INVALID_CURRENCY' }),
    );
  });

  it('coffee fixture is priced', () => {
    expect(summary.calculateSaleSummary(saleWith([coffee])).totalAmount).toBe(
      5.5,
    );
  });
});
