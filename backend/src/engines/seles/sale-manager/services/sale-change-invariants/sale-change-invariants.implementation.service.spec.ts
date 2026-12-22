import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';
import { SaleChangeInvariantsServiceImpl } from './sale-change-invariants.implementation.service.js';

describe('SaleChangeInvariantsServiceImpl', () => {
  const stateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    stateInvariants,
    new SaleStateCreationServiceImpl(stateInvariants),
    new SaleStateIdentityServiceImpl(stateInvariants),
    new SaleStateTotalsServiceImpl(stateInvariants),
  );
  const changeInvariants = new SaleChangeInvariantsServiceImpl(saleState);
  const laptopItem = Object.freeze({
    saleItemId: 'ITEM-LAPTOP',
    productId: 'LAPTOP',
    productName: 'Laptop',
    sku: 'LAPTOP-SKU',
    quantity: 1,
    unitPrice: 1299.99,
  });
  /** A sale; PENDING_PAYMENT and COMPLETED sales hold one item. */
  const sale = (
    saleId: string,
    changes: Partial<Omit<SaleState, 'saleId'>> = {},
  ): SaleState => {
    const status = changes.status ?? 'OPEN';
    return Object.freeze({
      saleId,
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(
        status === 'PENDING_PAYMENT' || status === 'COMPLETED'
          ? [laptopItem]
          : [],
      ),
      ...changes,
    });
  };
  const errorWith = (code: SaleChangeErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });
  const invariants = changeInvariants;
  const request: SaleCreationRequest = {
    saleId: 'SAL-001',
    locationId: 'ST-001',
    cashierId: 'CSH-001',
    currency: 'EUR',
  };

  describe('validateSaleCreationRequest', () => {
    it('accepts a location, cashier and currency', () => {
      expect(() =>
        invariants.validateSaleCreationRequest(request),
      ).not.toThrow();
    });

    it('leaves the sale id to the sale id rules', () => {
      expect(() =>
        invariants.validateSaleCreationRequest({ ...request, saleId: '' }),
      ).not.toThrow();
    });

    it.each([null, undefined, 'SAL-001', 1])('rejects %p', (value) => {
      expect(() =>
        invariants.validateSaleCreationRequest(
          value as unknown as SaleCreationRequest,
        ),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_SALE_CREATION_REQUEST));
    });

    it.each<[Record<string, unknown>, SaleChangeErrorCode]>([
      [{ locationId: '' }, SaleChangeErrorCode.INVALID_LOCATION_ID],
      [{ locationId: 1 }, SaleChangeErrorCode.INVALID_LOCATION_ID],
      [{ cashierId: ' ' }, SaleChangeErrorCode.INVALID_CASHIER_ID],
      [{ cashierId: undefined }, SaleChangeErrorCode.INVALID_CASHIER_ID],
      [{ currency: 'eur' }, SaleChangeErrorCode.INVALID_CURRENCY],
      [{ currency: undefined }, SaleChangeErrorCode.INVALID_CURRENCY],
    ])('rejects %o', (change, code) => {
      expect(() =>
        invariants.validateSaleCreationRequest({
          ...request,
          ...change,
        } as never),
      ).toThrow(errorWith(code));
    });

    it('checks location, then cashier, then currency', () => {
      expect(() =>
        invariants.validateSaleCreationRequest({
          ...request,
          locationId: '',
          cashierId: '',
          currency: '',
        }),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_LOCATION_ID));
      expect(() =>
        invariants.validateSaleCreationRequest({
          ...request,
          cashierId: '',
          currency: '',
        }),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CASHIER_ID));
    });
  });

  describe('assertSaleIdIsValid', () => {
    it.each(['SAL-001', 'sal-001', 'any-id'])('accepts %p', (saleId) => {
      expect(() => invariants.assertSaleIdIsValid(saleId)).not.toThrow();
    });

    it.each(['', ' ', '\t\n', null, undefined, 1, {}])(
      'rejects %p',
      (saleId) => {
        expect(() =>
          invariants.assertSaleIdIsValid(saleId as unknown as string),
        ).toThrow(errorWith(SaleChangeErrorCode.INVALID_SALE_ID));
      },
    );
  });

  describe('assertSalesCollectionIsValid', () => {
    it.each([[[]], [[sale('SAL-001')]]])('accepts %o', (sales) => {
      expect(() =>
        invariants.assertSalesCollectionIsValid(sales),
      ).not.toThrow();
    });

    it.each([null, undefined, {}, [null], ['SAL-001']])(
      'rejects %p',
      (sales) => {
        expect(() =>
          invariants.assertSalesCollectionIsValid(
            sales as unknown as SaleState[],
          ),
        ).toThrow(errorWith(SaleChangeErrorCode.INVALID_EXISTING_SALES));
      },
    );
  });

  describe('assertSaleIdIsUnique', () => {
    it('accepts an id no sale uses', () => {
      expect(() =>
        invariants.assertSaleIdIsUnique('SAL-002', [sale('SAL-001')]),
      ).not.toThrow();
    });

    it.each<SaleStatus>(['OPEN', 'PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects an id used by a %s sale',
      (status) => {
        expect(() =>
          invariants.assertSaleIdIsUnique('SAL-001', [
            sale('SAL-001', { status }),
          ]),
        ).toThrow(errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID));
      },
    );

    it('compares ids case-sensitively', () => {
      expect(() =>
        invariants.assertSaleIdIsUnique('sal-001', [sale('SAL-001')]),
      ).not.toThrow();
    });
  });

  describe('assertSaleIdIsPermanent', () => {
    it('accepts a change that keeps the id', () => {
      expect(() =>
        invariants.assertSaleIdIsPermanent(
          sale('SAL-001'),
          sale('SAL-001', { customerId: 'CUS-001' }),
        ),
      ).not.toThrow();
    });

    it('rejects a change of id', () => {
      expect(() =>
        invariants.assertSaleIdIsPermanent(sale('SAL-001'), sale('SAL-002')),
      ).toThrow(errorWith(SaleChangeErrorCode.SALE_ID_CHANGED));
    });
  });

  describe('validateCustomerId', () => {
    it('accepts a customer id', () => {
      expect(() => invariants.validateCustomerId('CUS-001')).not.toThrow();
    });

    it.each(['', ' ', null, undefined, 12345])('rejects %p', (value) => {
      expect(() =>
        invariants.validateCustomerId(value as unknown as string),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CUSTOMER_ID));
    });
  });

  describe('validateSaleIsOpen', () => {
    it('accepts an open sale', () => {
      expect(() =>
        invariants.validateSaleIsOpen(sale('SAL-001')),
      ).not.toThrow();
    });

    it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects a %s sale',
      (status) => {
        expect(() =>
          invariants.validateSaleIsOpen(sale('SAL-001', { status })),
        ).toThrow(errorWith(SaleChangeErrorCode.SALE_NOT_OPEN));
      },
    );

    it('rejects an invalid sale state', () => {
      expect(() => invariants.validateSaleIsOpen(sale(' '))).toThrow(
        errorWith(SaleStateErrorCode.INVALID_SALE_ID),
      );
    });
  });

  describe('validateSaleIsAnonymous', () => {
    it('accepts an anonymous sale', () => {
      expect(() =>
        invariants.validateSaleIsAnonymous(sale('SAL-001')),
      ).not.toThrow();
    });

    it('rejects a sale with a customer', () => {
      expect(() =>
        invariants.validateSaleIsAnonymous(
          sale('SAL-001', { customerId: 'CUS-001' }),
        ),
      ).toThrow(errorWith(SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED));
    });
  });

  describe('validateSaleHasCustomer', () => {
    it('accepts a sale with a customer', () => {
      expect(() =>
        invariants.validateSaleHasCustomer(
          sale('SAL-001', { customerId: 'CUS-001' }),
        ),
      ).not.toThrow();
    });

    it('rejects an anonymous sale', () => {
      expect(() => invariants.validateSaleHasCustomer(sale('SAL-001'))).toThrow(
        errorWith(SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED),
      );
    });
  });
});
