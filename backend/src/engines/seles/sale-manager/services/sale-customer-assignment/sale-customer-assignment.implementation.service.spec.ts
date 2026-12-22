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
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleChangeInvariantsServiceImpl } from '../sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleIdValidationServiceImpl } from '../sale-id-validation/sale-id-validation.implementation.service.js';
import { SaleCustomerAssignmentServiceImpl } from './sale-customer-assignment.implementation.service.js';

describe('SaleCustomerAssignmentServiceImpl', () => {
  const stateInvariants = new SaleStateInvariantsServiceImpl();
  const changeInvariants = new SaleChangeInvariantsServiceImpl(
    new SaleStateServiceImpl(
      stateInvariants,
      new SaleStateCreationServiceImpl(stateInvariants),
      new SaleStateIdentityServiceImpl(stateInvariants),
      new SaleStateTotalsServiceImpl(stateInvariants),
    ),
  );
  const transition = new SaleStateTransitionServiceImpl(stateInvariants);
  const laptopItem: SaleItemState = Object.freeze({
    saleItemId: 'ITEM-LAPTOP',
    productId: 'LAPTOP',
    productName: 'Laptop',
    sku: 'LAPTOP-SKU',
    quantity: 1,
    unitPrice: 1299.99,
  });
  const saleWith = (
    status: SaleStatus = 'OPEN',
    customerId: string | null = null,
    items: SaleItemState[] = status === 'PENDING_PAYMENT' ||
    status === 'COMPLETED'
      ? [laptopItem]
      : [],
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId,
      status,
      items: Object.freeze(items),
    });
  const errorWith = (code: SaleChangeErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });
  const assignment = new SaleCustomerAssignmentServiceImpl(
    changeInvariants,
    new SaleIdValidationServiceImpl(changeInvariants),
    transition,
  );

  it('associates an open, anonymous sale with a customer', () => {
    const sale = saleWith();
    expect(assignment.assignCustomer(sale, 'CUS-001')).toEqual({
      state: { ...sale, customerId: 'CUS-001' },
      previousCustomerId: null,
      customerId: 'CUS-001',
    });
  });

  it('works after scanning has started, keeping the items', () => {
    const result = assignment.assignCustomer(
      saleWith('OPEN', null, [laptopItem]),
      'CUS-001',
    );
    expect(result.state.items).toEqual([laptopItem]);
  });

  it('changes nothing else, returns frozen, and leaves the input untouched', () => {
    const sale = saleWith();
    const result = assignment.assignCustomer(sale, 'CUS-001');
    expect(result.state).toEqual({ ...sale, customerId: 'CUS-001' });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.state)).toBe(true);
    expect(sale.customerId).toBeNull();
  });

  it.each(['', ' ', null, undefined, 12345])(
    'rejects the customer id %p',
    (id) => {
      expect(() =>
        assignment.assignCustomer(saleWith(), id as unknown as string),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CUSTOMER_ID));
    },
  );

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
    'rejects a %s sale',
    (status) => {
      expect(() =>
        assignment.assignCustomer(saleWith(status), 'CUS-001'),
      ).toThrow(errorWith(SaleChangeErrorCode.SALE_NOT_OPEN));
    },
  );

  it.each(['CUS-002', 'CUS-001'])(
    'rejects assigning %s when a customer is already assigned',
    (customerId) => {
      expect(() =>
        assignment.assignCustomer(saleWith('OPEN', 'CUS-001'), customerId),
      ).toThrow(errorWith(SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED));
    },
  );

  it('rejects an invalid sale state', () => {
    expect(() =>
      assignment.assignCustomer({ ...saleWith(), currency: 'euro' }, 'CUS-001'),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
  });

  it('keeps the sale id', () => {
    expect(assignment.assignCustomer(saleWith(), 'CUS-001').state.saleId).toBe(
      'SAL-001',
    );
  });

  describe('check order', () => {
    it('checks the customer id before the sale', () => {
      expect(() =>
        assignment.assignCustomer(saleWith('COMPLETED'), ' '),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CUSTOMER_ID));
    });

    it('checks the status before the current customer', () => {
      expect(() =>
        assignment.assignCustomer(
          saleWith('PENDING_PAYMENT', 'CUS-001'),
          'CUS-002',
        ),
      ).toThrow(errorWith(SaleChangeErrorCode.SALE_NOT_OPEN));
    });
  });
});
