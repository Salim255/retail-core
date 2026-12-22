import { SaleStateCreationServiceImpl } from '../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SaleLifecycleErrorCode } from '../types/sale-lifecycle-error-code.enum.js';
import { SaleLifecycleCancellationServiceImpl } from './sale-lifecycle-cancellation/sale-lifecycle-cancellation.implementation.service.js';
import { SaleLifecycleCompletionServiceImpl } from './sale-lifecycle-completion/sale-lifecycle-completion.implementation.service.js';
import { SaleLifecycleEligibilityServiceImpl } from './sale-lifecycle-eligibility/sale-lifecycle-eligibility.implementation.service.js';
import { SaleLifecycleInvariantsServiceImpl } from './sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleManagerServiceImpl } from './sale-lifecycle-manager.implementation.service.js';
import { SaleLifecyclePendingPaymentServiceImpl } from './sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.implementation.service.js';
import { SaleLifecycleReopeningServiceImpl } from './sale-lifecycle-reopening/sale-lifecycle-reopening.implementation.service.js';
import { SaleLifecycleTransitionServiceImpl } from './sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';

describe('SaleLifecycleManagerServiceImpl', () => {
  const saleStateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleStateInvariants,
    new SaleStateCreationServiceImpl(saleStateInvariants),
    new SaleStateIdentityServiceImpl(saleStateInvariants),
    new SaleStateTotalsServiceImpl(saleStateInvariants),
  );
  const invariants = new SaleLifecycleInvariantsServiceImpl(saleState);
  const lifecycleTransition = new SaleLifecycleTransitionServiceImpl(
    invariants,
    new SaleStateTransitionServiceImpl(saleStateInvariants),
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
  const command = Object.freeze({ saleId: 'SAL-001' });
  const errorWith = (code: SaleLifecycleErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });
  const lifecycle = new SaleLifecycleManagerServiceImpl(
    new SaleLifecyclePendingPaymentServiceImpl(invariants, lifecycleTransition),
    new SaleLifecycleReopeningServiceImpl(lifecycleTransition),
    new SaleLifecycleCompletionServiceImpl(lifecycleTransition),
    new SaleLifecycleCancellationServiceImpl(lifecycleTransition),
    new SaleLifecycleEligibilityServiceImpl(invariants),
  );

  it('happy path: OPEN -> PENDING_PAYMENT -> COMPLETED', () => {
    const open = saleWith('OPEN');
    const pending = lifecycle.markSalePendingPayment(open, command);
    expect(pending.status).toBe('PENDING_PAYMENT');
    const completed = lifecycle.completeSale(pending, command);
    expect(completed).toEqual({ ...open, status: 'COMPLETED' });
  });

  it('abandoned checkout: PENDING_PAYMENT -> OPEN, edit, checkout again', () => {
    const pending = lifecycle.markSalePendingPayment(saleWith('OPEN'), command);
    const reopened = lifecycle.reopenSale(pending, command);
    expect(reopened.status).toBe('OPEN');
    expect(lifecycle.canTransitionTo(reopened, 'PENDING_PAYMENT')).toBe(true);
    expect(lifecycle.markSalePendingPayment(reopened, command).status).toBe(
      'PENDING_PAYMENT',
    );
  });

  it('cancellation from OPEN and from PENDING_PAYMENT is final', () => {
    const fromOpen = lifecycle.cancelSale(saleWith('OPEN'), command);
    const fromPending = lifecycle.cancelSale(
      saleWith('PENDING_PAYMENT'),
      command,
    );
    for (const cancelled of [fromOpen, fromPending]) {
      expect(cancelled.status).toBe('CANCELLED');
      expect(lifecycle.canTransitionTo(cancelled, 'OPEN')).toBe(false);
      expect(() => lifecycle.reopenSale(cancelled, command)).toThrow(
        errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS),
      );
    }
  });

  it('an OPEN sale cannot skip checkout', () => {
    expect(lifecycle.canTransitionTo(saleWith('OPEN'), 'COMPLETED')).toBe(
      false,
    );
    expect(() => lifecycle.completeSale(saleWith('OPEN'), command)).toThrow(
      errorWith(SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED),
    );
  });

  it('a completed sale cannot be cancelled', () => {
    expect(() => lifecycle.cancelSale(saleWith('COMPLETED'), command)).toThrow(
      errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS),
    );
  });

  it('rejects repeating the current status', () => {
    expect(() => lifecycle.reopenSale(saleWith('OPEN'), command)).toThrow(
      errorWith(SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS),
    );
  });

  it('checkout needs items; eligibility alone does not', () => {
    const empty = saleWith('OPEN', []);
    expect(lifecycle.canTransitionTo(empty, 'PENDING_PAYMENT')).toBe(true);
    expect(() => lifecycle.markSalePendingPayment(empty, command)).toThrow(
      errorWith(SaleLifecycleErrorCode.SALE_ITEMS_REQUIRED),
    );
  });

  it('a pending sale is locked against item changes by Sale State', () => {
    const pending = lifecycle.markSalePendingPayment(saleWith('OPEN'), command);
    const transition = new SaleStateTransitionServiceImpl(saleStateInvariants);
    const { saleId: _s, locationId: _l, cashierId: _c, ...fields } = pending;
    expect(() =>
      transition.transitionSaleState(pending, {
        ...fields,
        items: [basket[0]],
      }),
    ).toThrow(errorWith(SaleStateErrorCode.ITEMS_CHANGE_NOT_ALLOWED));
  });
});
