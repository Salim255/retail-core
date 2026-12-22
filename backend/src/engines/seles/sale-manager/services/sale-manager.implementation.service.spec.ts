import { SaleStateCreationServiceImpl } from '../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../sale-state/services/sale-state.implementation.service.js';
import { SaleChangeErrorCode } from '../types/sale-change-error-code.enum.js';
import { SaleCreationRequest } from '../types/sale-creation-request.type.js';
import { SaleChangeInvariantsServiceImpl } from './sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleCreationServiceImpl } from './sale-creation/sale-creation.implementation.service.js';
import { SaleCustomerAssignmentServiceImpl } from './sale-customer-assignment/sale-customer-assignment.implementation.service.js';
import { SaleCustomerRemovalServiceImpl } from './sale-customer-removal/sale-customer-removal.implementation.service.js';
import { SaleIdValidationServiceImpl } from './sale-id-validation/sale-id-validation.implementation.service.js';
import { SaleManagerServiceImpl } from './sale-manager.implementation.service.js';

describe('SaleManagerServiceImpl', () => {
  const stateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    stateInvariants,
    new SaleStateCreationServiceImpl(stateInvariants),
    new SaleStateIdentityServiceImpl(stateInvariants),
    new SaleStateTotalsServiceImpl(stateInvariants),
  );
  const transition = new SaleStateTransitionServiceImpl(stateInvariants);
  const changeInvariants = new SaleChangeInvariantsServiceImpl(saleState);
  const saleIdValidation = new SaleIdValidationServiceImpl(changeInvariants);
  const manager = new SaleManagerServiceImpl(
    new SaleCreationServiceImpl(changeInvariants, saleIdValidation, saleState),
    new SaleCustomerAssignmentServiceImpl(
      changeInvariants,
      saleIdValidation,
      transition,
    ),
    new SaleCustomerRemovalServiceImpl(
      changeInvariants,
      saleIdValidation,
      transition,
    ),
  );
  const request: SaleCreationRequest = {
    saleId: 'SAL-001',
    locationId: 'ST-001',
    cashierId: 'CSH-001',
    currency: 'EUR',
  };

  it('creates a sale, assigns a customer, corrects it, and scans', () => {
    // Create Sale: cashier CSH-001 at store ST-001 requests SAL-001.
    const sale = manager.createSale(request, []);
    expect(saleState.getSaleIdentity(sale)).toEqual({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
    });
    expect(sale.customerId).toBeNull();

    // Assign Customer: the wrong customer is assigned...
    const wrong = manager.assignCustomer(sale, 'CUS-002').state;
    expect(() => manager.assignCustomer(wrong, 'CUS-001')).toThrow(
      expect.objectContaining({
        code: SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED,
      }),
    );

    // Remove Customer Association: ...removed, then the right one assigned.
    const anonymous = manager.removeCustomer(wrong).state;
    expect(anonymous.customerId).toBeNull();
    const assigned = manager.assignCustomer(anonymous, 'CUS-001').state;
    expect(assigned.customerId).toBe('CUS-001');

    // The sale is still empty and open: available for product scanning.
    expect(assigned).toMatchObject({ status: 'OPEN', items: [] });
    const scanned = transition.transitionSaleState(assigned, {
      currency: assigned.currency,
      customerId: assigned.customerId,
      status: 'OPEN',
      items: [
        {
          saleItemId: 'ITEM-LAPTOP',
          productId: 'LAPTOP',
          productName: 'Laptop',
          sku: 'LAPTOP-SKU',
          quantity: 1,
          unitPrice: 1299.99,
        },
      ],
    });
    expect(scanned.customerId).toBe('CUS-001');
  });

  it('the customer can no longer change once the sale is past checkout', () => {
    const sale = manager.assignCustomer(
      manager.createSale(request, []),
      'CUS-001',
    ).state;
    const cancelled = transition.transitionSaleState(sale, {
      currency: sale.currency,
      customerId: sale.customerId,
      status: 'CANCELLED',
      items: [],
    });
    expect(() => manager.removeCustomer(cancelled)).toThrow(
      expect.objectContaining({ code: SaleChangeErrorCode.SALE_NOT_OPEN }),
    );
  });

  it('rejects an id already used at another store', () => {
    const st001 = manager.createSale(request, []);
    expect(() =>
      manager.createSale(
        { ...request, locationId: 'ST-002', cashierId: 'CSH-002' },
        [st001],
      ),
    ).toThrow(
      expect.objectContaining({ code: SaleChangeErrorCode.DUPLICATE_SALE_ID }),
    );
    expect(
      manager.createSale(
        {
          ...request,
          saleId: 'SAL-002',
          locationId: 'ST-002',
          cashierId: 'CSH-002',
        },
        [st001],
      ).saleId,
    ).toBe('SAL-002');
  });

  it('exposes exactly the three business operations', () => {
    const operations = Object.getOwnPropertyNames(
      Object.getPrototypeOf(manager),
    ).filter((name) => name !== 'constructor');
    expect(operations.sort()).toEqual([
      'assignCustomer',
      'createSale',
      'removeCustomer',
    ]);
  });
});
