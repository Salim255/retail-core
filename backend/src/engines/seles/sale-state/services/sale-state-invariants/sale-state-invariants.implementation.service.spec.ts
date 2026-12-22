import { InvalidSaleStateError } from '../../errors/sale-state.errors.js';
import { SaleItemState } from '../../types/sale-item-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../types/sale-status.type.js';
import { SaleStateInvariantsServiceImpl } from './sale-state-invariants.implementation.service.js';

describe('SaleStateInvariantsServiceImpl', () => {
  const invariants = new SaleStateInvariantsServiceImpl();
  const saleWith = (
    items: SaleItemState[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(items.map((item) => Object.freeze(item))),
    });
  const laptopItem: SaleItemState = {
    saleItemId: 'ITEM-LAPTOP',
    productId: 'LAPTOP',
    productName: 'Laptop',
    sku: 'LAPTOP-SKU',
    quantity: 1,
    unitPrice: 1299.99,
  };
  const mouseItem: SaleItemState = {
    saleItemId: 'ITEM-MOUSE',
    productId: 'MOUSE',
    productName: 'Mouse',
    sku: 'MOUSE-SKU',
    quantity: 3,
    unitPrice: 19.99,
  };
  const errorWith = (code: SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it.each<[string, SaleState]>([
    ['an empty open sale', saleWith([])],
    ['an open sale with items', saleWith([laptopItem, mouseItem])],
    ['a sale pending payment', saleWith([laptopItem], 'PENDING_PAYMENT')],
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
      [{ customerId: ' ' }, SaleStateErrorCode.INVALID_CUSTOMER_ID],
      [{ customerId: 42 }, SaleStateErrorCode.INVALID_CUSTOMER_ID],
      [{ customerId: undefined }, SaleStateErrorCode.INVALID_CUSTOMER_ID],
      [{ status: 'PAID' }, SaleStateErrorCode.INVALID_SALE_STATUS],
      [{ items: {} }, SaleStateErrorCode.INVALID_SALE_ITEMS],
    ])('rejects %o', (fields, code) => {
      expect(() =>
        invariants.validateSaleState({ ...saleWith([]), ...fields } as never),
      ).toThrow(errorWith(code));
    });

    it.each([null, 'CUS-001'])('accepts the customer id %p', (id) => {
      expect(() =>
        invariants.validateSaleState({ ...saleWith([]), customerId: id }),
      ).not.toThrow();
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
        { ...laptopItem, saleItemId: ' ' },
        SaleStateErrorCode.INVALID_SALE_ITEM_ID,
      ],
      [
        { ...laptopItem, productId: '' },
        SaleStateErrorCode.INVALID_ITEM_PRODUCT_ID,
      ],
      [
        { ...laptopItem, productName: '' },
        SaleStateErrorCode.INVALID_ITEM_PRODUCT_NAME,
      ],
      [{ ...laptopItem, sku: undefined }, SaleStateErrorCode.INVALID_ITEM_SKU],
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
        invariants.validateSaleState(
          saleWith([mouseItem, item as SaleItemState]),
        ),
      ).toThrow(errorWith(code));
    });

    it('checks item fields in order', () => {
      expect(() =>
        invariants.validateSaleState(
          saleWith([{ ...laptopItem, saleItemId: '', sku: '' }]),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ITEM_ID));
    });

    it('rejects two items with the same sale item id', () => {
      expect(() =>
        invariants.validateSaleState(
          saleWith([mouseItem, { ...laptopItem, saleItemId: 'ITEM-MOUSE' }]),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.DUPLICATE_SALE_ITEM_ID));
    });

    it('rejects two items for the same product', () => {
      expect(() =>
        invariants.validateSaleState(
          saleWith([
            mouseItem,
            laptopItem,
            { ...mouseItem, saleItemId: 'ITEM-MOUSE-2', quantity: 1 },
          ]),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT));
    });
  });

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED'])(
    'rejects a %s sale without items',
    (status) => {
      expect(() => invariants.validateSaleState(saleWith([], status))).toThrow(
        errorWith(SaleStateErrorCode.SALE_ITEMS_REQUIRED),
      );
    },
  );

  it('throws InvalidSaleStateError', () => {
    expect(() =>
      invariants.validateSaleState(saleWith([], 'COMPLETED')),
    ).toThrow(InvalidSaleStateError);
  });
});
