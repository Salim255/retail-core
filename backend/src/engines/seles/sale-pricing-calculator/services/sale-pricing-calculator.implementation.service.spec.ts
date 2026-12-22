import { SaleStateCreationServiceImpl } from '../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SalePricingErrorCode } from '../types/sale-pricing-error-code.enum.js';
import { SalePricingCalculatorServiceImpl } from './sale-pricing-calculator.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from './sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from './sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from './sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from './sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingSummaryServiceImpl } from './sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from './sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';

describe('SalePricingCalculatorServiceImpl', () => {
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
  const calculator = new SalePricingCalculatorServiceImpl(
    new SalePricingLineTotalServiceImpl(invariants),
    new SalePricingSaleTotalServiceImpl(invariants),
    new SalePricingTotalQuantityServiceImpl(invariants),
    new SalePricingDistinctProductsServiceImpl(invariants),
    new SalePricingSummaryServiceImpl(invariants),
  );

  it('prices SAL-001: milk, bread and coffee', () => {
    expect(calculator.calculateLineTotal(basket, 'ITEM-1').lineTotal).toBe(3);
    expect(calculator.calculateLineTotal(basket, 'ITEM-2').lineTotal).toBe(3.6);
    expect(calculator.calculateLineTotal(basket, 'ITEM-3').lineTotal).toBe(5.5);
    expect(calculator.countDistinctProducts(basket)).toBe(3);
    expect(calculator.calculateTotalQuantity(basket)).toBe(6);
    expect(calculator.calculateSaleTotal(basket)).toBe(12.1);
  });

  it('the summary agrees with the individual calculations', () => {
    const summary = calculator.calculateSaleSummary(basket);
    expect(summary.totalAmount).toBe(calculator.calculateSaleTotal(basket));
    expect(summary.totalQuantity).toBe(
      calculator.calculateTotalQuantity(basket),
    );
    expect(summary.distinctProducts).toBe(
      calculator.countDistinctProducts(basket),
    );
    expect(summary.lines).toEqual(
      basket.items.map((item) =>
        calculator.calculateLineTotal(basket, item.saleItemId),
      ),
    );
  });

  it('is read-only: the sale is never modified', () => {
    const unfrozen = {
      ...basket,
      items: basket.items.map((item) => ({ ...item })),
    };
    const snapshot = structuredClone(unfrozen);
    calculator.calculateLineTotal(unfrozen, 'ITEM-1');
    calculator.calculateSaleTotal(unfrozen);
    calculator.calculateTotalQuantity(unfrozen);
    calculator.countDistinctProducts(unfrozen);
    calculator.calculateSaleSummary(unfrozen);
    expect(unfrozen).toEqual(snapshot);
  });

  it('is deterministic', () => {
    expect(calculator.calculateSaleSummary(basket)).toEqual(
      calculator.calculateSaleSummary(basket),
    );
  });

  it('rejects an unknown line', () => {
    expect(() => calculator.calculateLineTotal(basket, 'ITEM-9')).toThrow(
      expect.objectContaining({
        code: SalePricingErrorCode.SALE_ITEM_NOT_FOUND,
      }),
    );
  });

  it('an empty sale costs nothing', () => {
    expect(calculator.calculateSaleTotal(empty)).toBe(0);
    expect(invalidSale.currency).toBe('euro');
  });
});
