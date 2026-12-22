import { InvalidSaleStateError } from '../../errors/sale-state.errors.js';
import {
  SaleItem,
  SaleState,
  SaleStateErrorCode,
  SaleStatus,
} from '../../types/sale-state.types.js';
import { SaleStateInvariantsServiceImpl } from './sale-state-invariants.implementation.service.js';

describe('SaleStateInvariantsServiceImpl', () => {
  const invariants = new SaleStateInvariantsServiceImpl();
  const saleWith = (
    items: SaleItem[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
      status,
      items: Object.freeze(items.map((item) => Object.freeze(item))),
    });
  const laptopItem: SaleItem = {
    productId: 'LAPTOP',
    quantity: 1,
    unitPrice: 1299.99,
  };
  const mouseItem: SaleItem = {
    productId: 'MOUSE',
    quantity: 3,
    unitPrice: 19.99,
  };
  const errorWith = (code: SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it.each<[string, SaleState]>([
    ['an empty open sale', saleWith([])],
    ['an open sale with items', saleWith([laptopItem, mouseItem])],
    ['a completed sale', saleWith([laptopItem], 'COMPLETED')],
    ['an empty cancelled sale', saleWith([], 'CANCELLED')],
    ['a free item', saleWith([{ ...mouseItem, unitPrice: 0 }])],
  ])('accepts %s', (_label, state) => {
    expect(() => invariants.validateSaleState(state)).not.toThrow();
  });

  it('rejects a non-object as INVALID_SALE_STATE', () => {
    expect(() => invariants.validateSaleState(null as never)).toThrow(
      errorWith(SaleStateErrorCode.INVALID_SALE_STATE),
    );
  });

  describe('structure', () => {
    it.each<[Record<string, unknown>, SaleStateErrorCode]>([
      [{ saleId: ' ' }, SaleStateErrorCode.INVALID_SALE_ID],
      [{ locationId: '' }, SaleStateErrorCode.INVALID_LOCATION_ID],
      [{ cashierId: '  ' }, SaleStateErrorCode.INVALID_CASHIER_ID],
      [{ cashierId: undefined }, SaleStateErrorCode.INVALID_CASHIER_ID],
      [{ currency: 'eur' }, SaleStateErrorCode.INVALID_CURRENCY],
      [{ currency: 'EURO' }, SaleStateErrorCode.INVALID_CURRENCY],
      [{ status: 'PAID' }, SaleStateErrorCode.INVALID_SALE_STATUS],
      [{ items: {} }, SaleStateErrorCode.INVALID_SALE_ITEMS],
    ])('rejects %o', (fields, code) => {
      expect(() =>
        invariants.validateSaleState({ ...saleWith([]), ...fields } as never),
      ).toThrow(errorWith(code));
    });

    it('checks fields in order', () => {
      expect(() =>
        invariants.validateSaleState({
          ...saleWith([]),
          saleId: '',
          currency: 'x',
        }),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ID));
    });
  });

  describe('items', () => {
    it.each<[unknown, SaleStateErrorCode]>([
      [null, SaleStateErrorCode.INVALID_SALE_ITEM],
      [
        { ...laptopItem, productId: '' },
        SaleStateErrorCode.INVALID_ITEM_PRODUCT_ID,
      ],
      [
        { ...laptopItem, quantity: 0 },
        SaleStateErrorCode.INVALID_ITEM_QUANTITY,
      ],
      [
        { ...laptopItem, quantity: 1.5 },
        SaleStateErrorCode.INVALID_ITEM_QUANTITY,
      ],
      [
        { ...laptopItem, quantity: -2 },
        SaleStateErrorCode.INVALID_ITEM_QUANTITY,
      ],
      [
        { ...laptopItem, unitPrice: -1 },
        SaleStateErrorCode.INVALID_ITEM_UNIT_PRICE,
      ],
      [
        { ...laptopItem, unitPrice: 19.999 },
        SaleStateErrorCode.INVALID_ITEM_UNIT_PRICE,
      ],
      [
        { ...laptopItem, unitPrice: '19.99' },
        SaleStateErrorCode.INVALID_ITEM_UNIT_PRICE,
      ],
    ])('rejects the item %o', (item, code) => {
      expect(() =>
        invariants.validateSaleState(saleWith([mouseItem, item as SaleItem])),
      ).toThrow(errorWith(code));
    });

    it('rejects two items for the same product', () => {
      expect(() =>
        invariants.validateSaleState(
          saleWith([mouseItem, laptopItem, { ...mouseItem, quantity: 1 }]),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT));
    });
  });

  it('rejects a completed sale without items', () => {
    expect(() =>
      invariants.validateSaleState(saleWith([], 'COMPLETED')),
    ).toThrow(errorWith(SaleStateErrorCode.EMPTY_COMPLETED_SALE));
  });

  it('throws InvalidSaleStateError', () => {
    expect(() =>
      invariants.validateSaleState(saleWith([], 'COMPLETED')),
    ).toThrow(InvalidSaleStateError);
  });
});
