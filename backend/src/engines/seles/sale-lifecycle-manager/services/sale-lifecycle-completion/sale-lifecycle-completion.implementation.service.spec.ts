import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleErrorCode } from '../../types/sale-lifecycle-error-code.enum.js';
import { SaleLifecycleInvariantsServiceImpl } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleTransitionServiceImpl } from '../sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';
import { SaleLifecycleCompletionServiceImpl } from './sale-lifecycle-completion.implementation.service.js';

describe('SaleLifecycleCompletionServiceImpl', () => {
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
  const completion = new SaleLifecycleCompletionServiceImpl(
    lifecycleTransition,
  );

  it('moves a PENDING_PAYMENT sale to COMPLETED', () => {
    expect(
      completion.completeSale(saleWith('PENDING_PAYMENT'), command).status,
    ).toBe('COMPLETED');
  });

  it('changes only the status, returns frozen and leaves the input untouched', () => {
    const current = saleWith('PENDING_PAYMENT');
    const next = completion.completeSale(current, command);
    expect(next).toEqual({ ...current, status: 'COMPLETED' });
    expect(next).not.toBe(current);
    expect(Object.isFrozen(next)).toBe(true);
    expect(Object.isFrozen(next.items)).toBe(true);
    expect(current.status).toBe('PENDING_PAYMENT');
  });

  it('rejects a OPEN sale', () => {
    expect(() => completion.completeSale(saleWith('OPEN'), command)).toThrow(
      errorWith(SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED),
    );
  });

  it('rejects a COMPLETED sale', () => {
    expect(() =>
      completion.completeSale(saleWith('COMPLETED'), command),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS));
  });

  it('rejects a CANCELLED sale', () => {
    expect(() =>
      completion.completeSale(saleWith('CANCELLED'), command),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS));
  });

  it('is final: a completed sale cannot be completed, reopened or cancelled', () => {
    const completed = completion.completeSale(
      saleWith('PENDING_PAYMENT'),
      command,
    );
    for (const target of ['COMPLETED', 'OPEN', 'CANCELLED'] as SaleStatus[]) {
      expect(() =>
        lifecycleTransition.performLifecycleTransition(
          completed,
          command,
          target,
        ),
      ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS));
    }
  });

  describe('request and cross-checks', () => {
    it('rejects a missing command', () => {
      expect(() =>
        completion.completeSale(saleWith('PENDING_PAYMENT'), null as never),
      ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND));
    });

    it.each(['', ' ', undefined])(
      'rejects the command sale id %p',
      (saleId) => {
        expect(() =>
          completion.completeSale(saleWith('PENDING_PAYMENT'), {
            saleId,
          } as never),
        ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID));
      },
    );

    it('rejects an invalid sale state', () => {
      expect(() =>
        completion.completeSale(
          { ...saleWith('PENDING_PAYMENT'), currency: 'euro' },
          command,
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
    });

    it.each(['SAL-002', 'sal-001'])(
      'rejects a command meant for %s',
      (saleId) => {
        expect(() =>
          completion.completeSale(saleWith('PENDING_PAYMENT'), { saleId }),
        ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ID_MISMATCH));
      },
    );
  });
});
