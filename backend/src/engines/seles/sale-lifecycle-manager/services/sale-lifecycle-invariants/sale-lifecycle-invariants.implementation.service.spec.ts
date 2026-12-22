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
import { SaleLifecycleInvariantsServiceImpl } from './sale-lifecycle-invariants.implementation.service.js';

describe('SaleLifecycleInvariantsServiceImpl', () => {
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
  const command = Object.freeze({ saleId: 'SAL-001' });
  const errorWith = (code: SaleLifecycleErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it('validateSaleState delegates to Sale State', () => {
    expect(() => invariants.validateSaleState(saleWith('OPEN'))).not.toThrow();
    expect(() =>
      invariants.validateSaleState({
        ...saleWith('OPEN'),
        status: 'PAID' as never,
      }),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_STATUS));
  });

  it.each([null, undefined, 'SAL-001'])(
    'validateLifecycleCommand rejects %p',
    (value) => {
      expect(() => invariants.validateLifecycleCommand(value as never)).toThrow(
        errorWith(SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND),
      );
    },
  );

  it('validateLifecycleCommand accepts an object', () => {
    expect(() => invariants.validateLifecycleCommand(command)).not.toThrow();
  });

  it.each(['', '  ', 1, null])('validateCommandSaleId rejects %p', (saleId) => {
    expect(() => invariants.validateCommandSaleId({ saleId } as never)).toThrow(
      errorWith(SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID),
    );
  });

  it('validateCommandTargetsSale is case-sensitive', () => {
    expect(() =>
      invariants.validateCommandTargetsSale(saleWith('OPEN'), command),
    ).not.toThrow();
    expect(() =>
      invariants.validateCommandTargetsSale(saleWith('OPEN'), {
        saleId: 'sal-001',
      }),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ID_MISMATCH));
  });

  it('validateTargetStatus accepts only sale statuses', () => {
    expect(() => invariants.validateTargetStatus('CANCELLED')).not.toThrow();
    expect(() => invariants.validateTargetStatus('PAID' as SaleStatus)).toThrow(
      errorWith(SaleLifecycleErrorCode.INVALID_TARGET_STATUS),
    );
  });

  it.each<[SaleStatus, boolean]>([
    ['OPEN', false],
    ['PENDING_PAYMENT', false],
    ['COMPLETED', true],
    ['CANCELLED', true],
  ])('validateSaleIsNotTerminal on %s throws: %p', (status, throws) => {
    const check = () => invariants.validateSaleIsNotTerminal(saleWith(status));
    if (throws) {
      expect(check).toThrow(
        errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS),
      );
    } else {
      expect(check).not.toThrow();
    }
  });

  it('validateSaleIsNotAlreadyIn rejects the current status', () => {
    expect(() =>
      invariants.validateSaleIsNotAlreadyIn(
        saleWith('OPEN'),
        'PENDING_PAYMENT',
      ),
    ).not.toThrow();
    expect(() =>
      invariants.validateSaleIsNotAlreadyIn(saleWith('OPEN'), 'OPEN'),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS));
  });

  it('validateTransitionIsPermitted follows the state machine', () => {
    expect(() =>
      invariants.validateTransitionIsPermitted(
        saleWith('PENDING_PAYMENT'),
        'COMPLETED',
      ),
    ).not.toThrow();
    expect(() =>
      invariants.validateTransitionIsPermitted(saleWith('OPEN'), 'COMPLETED'),
    ).toThrow(
      errorWith(SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED),
    );
  });

  it('isTransitionPermitted answers the same rule without throwing', () => {
    expect(
      invariants.isTransitionPermitted(saleWith('OPEN'), 'PENDING_PAYMENT'),
    ).toBe(true);
    expect(
      invariants.isTransitionPermitted(saleWith('OPEN'), 'COMPLETED'),
    ).toBe(false);
    expect(invariants.isTransitionPermitted(saleWith('OPEN'), 'OPEN')).toBe(
      false,
    );
  });

  it('validateSaleHasItems requires at least one item', () => {
    expect(() =>
      invariants.validateSaleHasItems(saleWith('OPEN')),
    ).not.toThrow();
    expect(() => invariants.validateSaleHasItems(saleWith('OPEN', []))).toThrow(
      errorWith(SaleLifecycleErrorCode.SALE_ITEMS_REQUIRED),
    );
  });
});
