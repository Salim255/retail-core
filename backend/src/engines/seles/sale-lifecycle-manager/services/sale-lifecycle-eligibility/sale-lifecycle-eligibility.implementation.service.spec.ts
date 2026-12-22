import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleErrorCode } from '../../types/sale-lifecycle-error-code.enum.js';
import { SaleLifecycleInvariantsServiceImpl } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleEligibilityServiceImpl } from './sale-lifecycle-eligibility.implementation.service.js';

describe('SaleLifecycleEligibilityServiceImpl', () => {
  const saleStateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleStateInvariants,
    new SaleStateCreationServiceImpl(saleStateInvariants),
    new SaleStateIdentityServiceImpl(saleStateInvariants),
    new SaleStateTotalsServiceImpl(saleStateInvariants),
  );
  const invariants = new SaleLifecycleInvariantsServiceImpl(saleState);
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
  /** SAL-001: milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = [
    line('ITEM-1', 'Milk', 2, 1.5),
    line('ITEM-2', 'Bread', 3, 1.2),
    line('ITEM-3', 'Coffee', 1, 5.5),
  ];
  const saleWith = (
    status: SaleStatus,
    items: readonly SaleItemState[] = basket,
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: 'CUS-001',
      status,
      items: Object.freeze([...items]),
    });
  const errorWith = (code: SaleLifecycleErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });
  const eligibility = new SaleLifecycleEligibilityServiceImpl(invariants);

  /** The transition matrix, row by row: OPEN, PENDING_PAYMENT, COMPLETED, CANCELLED. */
  it.each<[SaleStatus, boolean, boolean, boolean, boolean]>([
    ['OPEN', false, true, false, true],
    ['PENDING_PAYMENT', true, false, true, true],
    ['COMPLETED', false, false, false, false],
    ['CANCELLED', false, false, false, false],
  ])('from %s', (from, open, pending, completed, cancelled) => {
    const sale = saleWith(from);
    expect(eligibility.canTransitionTo(sale, 'OPEN')).toBe(open);
    expect(eligibility.canTransitionTo(sale, 'PENDING_PAYMENT')).toBe(pending);
    expect(eligibility.canTransitionTo(sale, 'COMPLETED')).toBe(completed);
    expect(eligibility.canTransitionTo(sale, 'CANCELLED')).toBe(cancelled);
  });

  it('answers structural eligibility only: an empty open sale is eligible for checkout', () => {
    expect(
      eligibility.canTransitionTo(saleWith('OPEN', []), 'PENDING_PAYMENT'),
    ).toBe(true);
  });

  it('rejects an invalid sale state', () => {
    expect(() =>
      eligibility.canTransitionTo(
        { ...saleWith('OPEN'), currency: 'euro' },
        'OPEN',
      ),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
  });

  it.each(['PAID', 'open', '', null])(
    'rejects the target status %p',
    (target) => {
      expect(() =>
        eligibility.canTransitionTo(saleWith('OPEN'), target as SaleStatus),
      ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_TARGET_STATUS));
    },
  );
});
