import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleChangeInvariantsServiceImpl } from '../sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleIdValidationServiceImpl } from './sale-id-validation.implementation.service.js';

describe('SaleIdValidationServiceImpl', () => {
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
  const saleIdValidation = new SaleIdValidationServiceImpl(changeInvariants);
  const validate = (saleId: unknown, existingSales: unknown) => () =>
    saleIdValidation.validateNewSaleId(
      saleId as string,
      existingSales as SaleState[],
    );

  /** Store ST-001, cashier CSH-001: SAL-001, total EUR 150.00. */
  const st001Sale = sale('SAL-001', {
    locationId: 'ST-001',
    cashierId: 'CSH-001',
    status: 'COMPLETED',
    items: Object.freeze([{ ...laptopItem, unitPrice: 150 }]),
  });
  const collection = Object.freeze([
    st001Sale,
    sale('SAL-002', { status: 'OPEN' }),
    sale('SAL-003', { status: 'PENDING_PAYMENT' }),
    sale('SAL-004', { status: 'CANCELLED' }),
  ]);

  describe('edge cases', () => {
    it('accepts a unique sale id', () => {
      expect(validate('SAL-005', collection)).not.toThrow();
    });

    it('accepts a valid id against an empty existing sales collection', () => {
      expect(validate('SAL-001', [])).not.toThrow();
    });

    it('rejects a duplicate open sale id', () => {
      expect(validate('SAL-002', collection)).toThrow(
        errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
      );
    });

    it('rejects a duplicate pending-payment sale id', () => {
      expect(validate('SAL-003', collection)).toThrow(
        errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
      );
    });

    it('rejects a duplicate completed sale id (never reused)', () => {
      expect(validate('SAL-001', collection)).toThrow(
        errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
      );
    });

    it('rejects a duplicate cancelled sale id (never reused)', () => {
      expect(validate('SAL-004', collection)).toThrow(
        errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
      );
    });

    it('rejects the same id at another store (ST-002 requesting SAL-001)', () => {
      const st001Open = sale('SAL-001', { locationId: 'ST-001' });
      expect(validate('SAL-001', [st001Open])).toThrow(
        errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
      );
    });

    it('rejects the same id with another cashier', () => {
      expect(
        validate('SAL-001', [sale('SAL-001', { cashierId: 'CSH-002' })]),
      ).toThrow(errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID));
    });

    it('rejects an empty string', () => {
      expect(validate('', collection)).toThrow(
        errorWith(SaleChangeErrorCode.INVALID_SALE_ID),
      );
    });

    it('rejects a whitespace-only string', () => {
      expect(validate('   ', collection)).toThrow(
        errorWith(SaleChangeErrorCode.INVALID_SALE_ID),
      );
    });

    it('rejects a null sale id', () => {
      expect(validate(null, collection)).toThrow(
        errorWith(SaleChangeErrorCode.INVALID_SALE_ID),
      );
    });

    it('rejects a numeric sale id', () => {
      expect(validate(1, collection)).toThrow(
        errorWith(SaleChangeErrorCode.INVALID_SALE_ID),
      );
    });

    it('accepts the same id with different letter case (case-sensitive policy)', () => {
      expect(validate('sal-001', collection)).not.toThrow();
      expect(validate('Sal-001', collection)).not.toThrow();
    });

    it('never modifies the existing collection', () => {
      const sales = [sale('SAL-002'), sale('SAL-001')];
      const snapshot = structuredClone(sales);
      const references = [...sales];

      expect(validate('SAL-003', sales)).not.toThrow();
      expect(validate('SAL-001', sales)).toThrow();

      expect(sales).toEqual(snapshot);
      expect(sales).toHaveLength(2);
      sales.forEach((item, index) => expect(item).toBe(references[index]));
      expect(Object.isFrozen(sales)).toBe(false);
    });

    it('works on a frozen collection, so it cannot modify it', () => {
      expect(validate('SAL-005', collection)).not.toThrow();
      expect(Object.isFrozen(collection)).toBe(true);
    });
  });

  describe('check order', () => {
    it('checks the id before the collection', () => {
      expect(validate('', null)).toThrow(
        errorWith(SaleChangeErrorCode.INVALID_SALE_ID),
      );
    });

    it.each([null, undefined, {}, 'SAL-001', [null]])(
      'rejects the collection %p',
      (sales) => {
        expect(validate('SAL-001', sales)).toThrow(
          errorWith(SaleChangeErrorCode.INVALID_EXISTING_SALES),
        );
      },
    );
  });

  it('is synchronous and deterministic', () => {
    const results = [1, 2, 3].map(() =>
      saleIdValidation.validateNewSaleId('SAL-005', collection),
    );
    expect(results).toEqual([undefined, undefined, undefined]);
    const errors = [1, 2].map(() => {
      try {
        saleIdValidation.validateNewSaleId('SAL-001', collection);
        return null;
      } catch (error) {
        return (error as { code: SaleChangeErrorCode }).code;
      }
    });
    expect(errors).toEqual([
      SaleChangeErrorCode.DUPLICATE_SALE_ID,
      SaleChangeErrorCode.DUPLICATE_SALE_ID,
    ]);
  });

  describe('validateSaleIdIsPermanent', () => {
    it('accepts a change that keeps the id', () => {
      expect(() =>
        saleIdValidation.validateSaleIdIsPermanent(
          sale('SAL-001'),
          sale('SAL-001', { customerId: 'CUS-001' }),
        ),
      ).not.toThrow();
    });

    it('rejects a change of id', () => {
      expect(() =>
        saleIdValidation.validateSaleIdIsPermanent(
          sale('SAL-001'),
          sale('SAL-002'),
        ),
      ).toThrow(errorWith(SaleChangeErrorCode.SALE_ID_CHANGED));
    });
  });

  it('sale fixtures are valid sale states', () => {
    collection.forEach((item) => saleState.validateSaleState(item));
  });
});
