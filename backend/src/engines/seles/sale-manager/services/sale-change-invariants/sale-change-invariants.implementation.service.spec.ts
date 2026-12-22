import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';
import { SaleChangeInvariantsServiceImpl } from './sale-change-invariants.implementation.service.js';

describe('SaleChangeInvariantsServiceImpl', () => {
  const stateInvariants = new SaleStateInvariantsServiceImpl();
  const invariants = new SaleChangeInvariantsServiceImpl(
    new SaleStateServiceImpl(
      stateInvariants,
      new SaleStateCreationServiceImpl(stateInvariants),
      new SaleStateIdentityServiceImpl(stateInvariants),
      new SaleStateTotalsServiceImpl(stateInvariants),
    ),
  );
  const laptopItem = Object.freeze({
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
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId,
      status,
      items: Object.freeze(
        status === 'PENDING_PAYMENT' || status === 'COMPLETED'
          ? [laptopItem]
          : [],
      ),
    });
  const initiation: SaleInitiation = {
    cashierId: 'CSH-001',
    locationId: 'ST-001',
    currency: 'EUR',
  };
  const errorWith = (code: SaleChangeErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });

  describe('validateSaleInitiation', () => {
    it('accepts a cashier, location and currency', () => {
      expect(() => invariants.validateSaleInitiation(initiation)).not.toThrow();
    });

    it.each([null, undefined, 'CSH-001', 1])('rejects %p', (value) => {
      expect(() =>
        invariants.validateSaleInitiation(value as unknown as SaleInitiation),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_SALE_INITIATION));
    });

    it.each<[Record<string, unknown>, SaleChangeErrorCode]>([
      [{ cashierId: ' ' }, SaleChangeErrorCode.INVALID_CASHIER_ID],
      [{ cashierId: undefined }, SaleChangeErrorCode.INVALID_CASHIER_ID],
      [{ locationId: '' }, SaleChangeErrorCode.INVALID_LOCATION_ID],
      [{ locationId: 1 }, SaleChangeErrorCode.INVALID_LOCATION_ID],
      [{ currency: 'eur' }, SaleChangeErrorCode.INVALID_CURRENCY],
      [{ currency: undefined }, SaleChangeErrorCode.INVALID_CURRENCY],
    ])('rejects %o', (change, code) => {
      expect(() =>
        invariants.validateSaleInitiation({
          ...initiation,
          ...change,
        } as never),
      ).toThrow(errorWith(code));
    });

    it('checks cashier, then location, then currency', () => {
      expect(() =>
        invariants.validateSaleInitiation({
          cashierId: '',
          locationId: '',
          currency: '',
        }),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CASHIER_ID));
      expect(() =>
        invariants.validateSaleInitiation({
          ...initiation,
          locationId: '',
          currency: '',
        }),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_LOCATION_ID));
    });
  });

  describe('validateExistingSales', () => {
    it.each([[[]], [[saleWith()]]])('accepts %o', (sales) => {
      expect(() => invariants.validateExistingSales(sales)).not.toThrow();
    });

    it.each([null, undefined, {}, [null], ['SAL-001']])(
      'rejects %p',
      (sales) => {
        expect(() =>
          invariants.validateExistingSales(sales as unknown as SaleState[]),
        ).toThrow(errorWith(SaleChangeErrorCode.INVALID_EXISTING_SALES));
      },
    );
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
      expect(() => invariants.validateSaleIsOpen(saleWith())).not.toThrow();
    });

    it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects a %s sale',
      (status) => {
        expect(() => invariants.validateSaleIsOpen(saleWith(status))).toThrow(
          errorWith(SaleChangeErrorCode.SALE_NOT_OPEN),
        );
      },
    );

    it('rejects an invalid sale state', () => {
      expect(() =>
        invariants.validateSaleIsOpen({ ...saleWith(), saleId: ' ' }),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ID));
    });
  });

  describe('validateSaleIsAnonymous', () => {
    it('accepts an anonymous sale', () => {
      expect(() =>
        invariants.validateSaleIsAnonymous(saleWith()),
      ).not.toThrow();
    });

    it('rejects a sale with a customer', () => {
      expect(() =>
        invariants.validateSaleIsAnonymous(saleWith('OPEN', 'CUS-001')),
      ).toThrow(errorWith(SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED));
    });
  });

  describe('validateSaleHasCustomer', () => {
    it('accepts a sale with a customer', () => {
      expect(() =>
        invariants.validateSaleHasCustomer(saleWith('OPEN', 'CUS-001')),
      ).not.toThrow();
    });

    it('rejects an anonymous sale', () => {
      expect(() => invariants.validateSaleHasCustomer(saleWith())).toThrow(
        errorWith(SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED),
      );
    });
  });
});
