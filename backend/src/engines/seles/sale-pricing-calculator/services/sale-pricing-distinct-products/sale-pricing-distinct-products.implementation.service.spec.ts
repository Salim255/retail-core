import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SalePricingInvariantsServiceImpl } from '../sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from './sale-pricing-distinct-products.implementation.service.js';

describe('SalePricingDistinctProductsServiceImpl', () => {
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
  const service = new SalePricingDistinctProductsServiceImpl(invariants);

  it('milk, bread and coffee are 3 distinct products', () => {
    expect(service.countDistinctProducts(basket)).toBe(3);
  });

  it('is 0 for an empty sale', () => {
    expect(service.countDistinctProducts(empty)).toBe(0);
  });

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED'])(
    'works for a %s sale',
    (status) => {
      expect(
        service.countDistinctProducts(saleWith([milk, bread, coffee], status)),
      ).toBe(3);
    },
  );

  it('rejects an invalid sale', () => {
    expect(() => service.countDistinctProducts(invalidSale)).toThrow(
      expect.objectContaining({ code: 'INVALID_CURRENCY' }),
    );
  });

  it('counts products, not units', () => {
    expect(
      service.countDistinctProducts(
        saleWith([line('ITEM-1', 'Milk', 12, 1.5)]),
      ),
    ).toBe(1);
  });
});
