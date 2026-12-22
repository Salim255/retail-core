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
import { SaleLifecycleTransitionServiceImpl } from './sale-lifecycle-transition.implementation.service.js';

describe('SaleLifecycleTransitionServiceImpl', () => {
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

  describe('the transition matrix', () => {
    it.each<[SaleStatus, SaleStatus]>([
      ['OPEN', 'PENDING_PAYMENT'],
      ['OPEN', 'CANCELLED'],
      ['PENDING_PAYMENT', 'OPEN'],
      ['PENDING_PAYMENT', 'COMPLETED'],
      ['PENDING_PAYMENT', 'CANCELLED'],
    ])('permits %s -> %s', (from, to) => {
      expect(
        lifecycleTransition.performLifecycleTransition(
          saleWith(from),
          command,
          to,
        ).status,
      ).toBe(to);
    });

    it.each<[SaleStatus, SaleStatus, SaleLifecycleErrorCode]>([
      ['OPEN', 'OPEN', SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS],
      [
        'OPEN',
        'COMPLETED',
        SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED,
      ],
      [
        'PENDING_PAYMENT',
        'PENDING_PAYMENT',
        SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS,
      ],
      ['COMPLETED', 'OPEN', SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS],
      [
        'COMPLETED',
        'PENDING_PAYMENT',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
      [
        'COMPLETED',
        'COMPLETED',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
      [
        'COMPLETED',
        'CANCELLED',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
      ['CANCELLED', 'OPEN', SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS],
      [
        'CANCELLED',
        'PENDING_PAYMENT',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
      [
        'CANCELLED',
        'COMPLETED',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
      [
        'CANCELLED',
        'CANCELLED',
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      ],
    ])('rejects %s -> %s with %s', (from, to, code) => {
      expect(() =>
        lifecycleTransition.performLifecycleTransition(
          saleWith(from),
          command,
          to,
        ),
      ).toThrow(errorWith(code));
    });
  });

  it('validates without changing anything', () => {
    const current = saleWith('OPEN');
    expect(() =>
      lifecycleTransition.validateLifecycleTransition(
        current,
        command,
        'CANCELLED',
      ),
    ).not.toThrow();
    expect(current.status).toBe('OPEN');
  });

  it('still lets Sale State reject an empty checkout', () => {
    expect(() =>
      lifecycleTransition.performLifecycleTransition(
        saleWith('OPEN', []),
        command,
        'PENDING_PAYMENT',
      ),
    ).toThrow(errorWith(SaleStateErrorCode.SALE_ITEMS_REQUIRED));
  });

  describe('check order', () => {
    it('command object before the sale state', () => {
      expect(() =>
        lifecycleTransition.validateLifecycleTransition(
          { ...saleWith('OPEN'), saleId: '' },
          null as never,
          'CANCELLED',
        ),
      ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND));
    });

    it('command sale id before the sale state', () => {
      expect(() =>
        lifecycleTransition.validateLifecycleTransition(
          { ...saleWith('OPEN'), saleId: '' },
          { saleId: ' ' },
          'CANCELLED',
        ),
      ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID));
    });

    it('sale state before the sale id match', () => {
      expect(() =>
        lifecycleTransition.validateLifecycleTransition(
          { ...saleWith('OPEN'), currency: 'euro' },
          { saleId: 'SAL-002' },
          'CANCELLED',
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
    });

    it('sale id match before the status', () => {
      expect(() =>
        lifecycleTransition.validateLifecycleTransition(
          saleWith('COMPLETED'),
          { saleId: 'SAL-002' },
          'OPEN',
        ),
      ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ID_MISMATCH));
    });
  });
});
