import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';
import { SaleChangeInvariantsServiceImpl } from '../sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleIdValidationServiceImpl } from '../sale-id-validation/sale-id-validation.implementation.service.js';
import { SaleCreationServiceImpl } from './sale-creation.implementation.service.js';

describe('SaleCreationServiceImpl', () => {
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
  const creation = new SaleCreationServiceImpl(
    changeInvariants,
    new SaleIdValidationServiceImpl(changeInvariants),
    saleState,
  );
  const request: SaleCreationRequest = {
    saleId: 'SAL-001',
    locationId: 'ST-001',
    cashierId: 'CSH-001',
    currency: 'EUR',
  };

  it('the Sale State factory builds SAL-001: open, empty, anonymous, frozen', () => {
    const created = creation.createSale(request, []);
    expect(created).toEqual({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'OPEN',
      items: [],
    });
    expect(Object.isFrozen(created)).toBe(true);
    expect(Object.isFrozen(created.items)).toBe(true);
  });

  it('the caller accepts and retains each result; ids stay unique', () => {
    let sales: readonly SaleState[] = [];
    for (const saleId of ['SAL-001', 'SAL-002']) {
      sales = [...sales, creation.createSale({ ...request, saleId }, sales)];
    }
    expect(sales.map((item) => item.saleId)).toEqual(['SAL-001', 'SAL-002']);
    expect(() => creation.createSale(request, sales)).toThrow(
      errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID),
    );
  });

  it('rejects SAL-001 for store ST-002 once ST-001 holds it', () => {
    const st001 = creation.createSale(request, []);
    expect(() =>
      creation.createSale(
        { ...request, locationId: 'ST-002', cashierId: 'CSH-002' },
        [st001],
      ),
    ).toThrow(errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID));
  });

  it('never reuses the id of a completed or cancelled sale', () => {
    expect(() =>
      creation.createSale(request, [sale('SAL-001', { status: 'COMPLETED' })]),
    ).toThrow(errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID));
    expect(() =>
      creation.createSale(request, [sale('SAL-001', { status: 'CANCELLED' })]),
    ).toThrow(errorWith(SaleChangeErrorCode.DUPLICATE_SALE_ID));
  });

  it('does not modify the existing collection', () => {
    const sales = Object.freeze([sale('SAL-002')]);
    creation.createSale(request, sales);
    expect(sales).toEqual([sale('SAL-002')]);
  });

  it('ignores a supplied status, customer or items', () => {
    const created = creation.createSale(
      {
        ...request,
        status: 'COMPLETED',
        customerId: 'CUS-001',
        items: [laptopItem],
      } as SaleCreationRequest,
      [],
    );
    expect(created).toMatchObject({
      status: 'OPEN',
      customerId: null,
      items: [],
    });
  });

  it.each<[Partial<SaleCreationRequest>, SaleChangeErrorCode]>([
    [{ saleId: ' ' }, SaleChangeErrorCode.INVALID_SALE_ID],
    [{ locationId: '' }, SaleChangeErrorCode.INVALID_LOCATION_ID],
    [{ cashierId: ' ' }, SaleChangeErrorCode.INVALID_CASHIER_ID],
    [{ currency: 'eur' }, SaleChangeErrorCode.INVALID_CURRENCY],
  ])('rejects %o', (change, code) => {
    expect(() => creation.createSale({ ...request, ...change }, [])).toThrow(
      errorWith(code),
    );
  });

  describe('check order', () => {
    it('checks the request before the sale id', () => {
      expect(() =>
        creation.createSale(
          null as unknown as SaleCreationRequest,
          null as never,
        ),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_SALE_CREATION_REQUEST));
    });

    it('checks the request fields before uniqueness', () => {
      expect(() =>
        creation.createSale({ ...request, currency: 'eur' }, [sale('SAL-001')]),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_CURRENCY));
    });

    it('checks the collection before uniqueness', () => {
      expect(() =>
        creation.createSale(request, 'SAL-001' as unknown as SaleState[]),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_EXISTING_SALES));
    });
  });

  it('fixture sales are valid', () => {
    expect(() => saleState.validateSaleState(sale('SAL-009'))).not.toThrow();
  });
});
