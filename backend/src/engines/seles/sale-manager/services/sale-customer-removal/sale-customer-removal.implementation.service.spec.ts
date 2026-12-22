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
import { SaleCustomerRemovalServiceImpl } from './sale-customer-removal.implementation.service.js';

describe('SaleCustomerRemovalServiceImpl', () => {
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
  const removal = new SaleCustomerRemovalServiceImpl(
    changeInvariants,
    new SaleIdValidationServiceImpl(changeInvariants),
    transition,
  );

  it('returns an open sale to an anonymous purchase', () => {
    const sale = saleWith('OPEN', 'CUS-001');
    expect(removal.removeCustomer(sale)).toEqual({
      state: { ...sale, customerId: null },
      previousCustomerId: 'CUS-001',
      customerId: null,
    });
  });

  it('keeps the items already scanned', () => {
    const result = removal.removeCustomer(
      saleWith('OPEN', 'CUS-001', [laptopItem]),
    );
    expect(result.state.items).toEqual([laptopItem]);
  });

  it('changes nothing else, returns frozen, and leaves the input untouched', () => {
    const sale = saleWith('OPEN', 'CUS-001');
    const result = removal.removeCustomer(sale);
    expect(result.state).toEqual({ ...sale, customerId: null });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.state)).toBe(true);
    expect(sale.customerId).toBe('CUS-001');
  });

  it('rejects a sale that is already anonymous', () => {
    expect(() => removal.removeCustomer(saleWith())).toThrow(
      errorWith(SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED),
    );
  });

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
    'rejects a %s sale',
    (status) => {
      expect(() => removal.removeCustomer(saleWith(status, 'CUS-001'))).toThrow(
        errorWith(SaleChangeErrorCode.SALE_NOT_OPEN),
      );
    },
  );

  it('rejects an invalid sale state', () => {
    expect(() =>
      removal.removeCustomer({
        ...saleWith('OPEN', 'CUS-001'),
        customerId: ' ',
      }),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_CUSTOMER_ID));
  });

  it('keeps the sale id', () => {
    expect(
      removal.removeCustomer(saleWith('OPEN', 'CUS-001')).state.saleId,
    ).toBe('SAL-001');
  });

  it('checks the status before the customer', () => {
    expect(() => removal.removeCustomer(saleWith('CANCELLED'))).toThrow(
      errorWith(SaleChangeErrorCode.SALE_NOT_OPEN),
    );
  });
});
