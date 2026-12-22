import { SaleStateErrorCode } from '../types/sale-state.types.js';
import { SaleStateCreationServiceImpl } from './sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from './sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from './sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from './sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from './sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from './sale-state.implementation.service.js';

describe('SaleStateServiceImpl', () => {
  const invariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    invariants,
    new SaleStateCreationServiceImpl(invariants),
    new SaleStateIdentityServiceImpl(invariants),
    new SaleStateTotalsServiceImpl(invariants),
  );
  const transition = new SaleStateTransitionServiceImpl(invariants);

  it('follows a sale from the first scan to completion', () => {
    const sale = saleState.createSaleState({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
    });
    expect(saleState.getSaleIdentity(sale)).toEqual({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
    });
    expect(saleState.calculateSaleTotal(sale)).toBe(0);

    const scanned = transition.transitionSaleState(sale, {
      currency: 'EUR',
      status: 'OPEN',
      items: [
        { productId: 'LAPTOP', quantity: 1, unitPrice: 1299.99 },
        { productId: 'MOUSE', quantity: 2, unitPrice: 19.99 },
      ],
    });
    expect(saleState.countSaleUnits(scanned)).toBe(3);
    expect(saleState.calculateSaleTotal(scanned)).toBe(1339.97);
    expect(
      saleState.calculateSaleItemTotals(scanned).map((l) => l.itemTotal),
    ).toEqual([1299.99, 39.98]);

    const completed = transition.transitionSaleState(scanned, {
      ...scanned,
      status: 'COMPLETED',
    });
    expect(() => saleState.validateSaleState(completed)).not.toThrow();
    expect(() =>
      transition.transitionSaleState(completed, {
        ...completed,
        items: [{ productId: 'LAPTOP', quantity: 2, unitPrice: 1299.99 }],
      }),
    ).toThrow(
      expect.objectContaining({
        code: SaleStateErrorCode.CLOSED_SALE_MODIFICATION_NOT_ALLOWED,
      }),
    );
  });
});
