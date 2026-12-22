import { ProposedSaleState } from '../../types/proposed-sale-state.type.js';
import { SaleItemState } from '../../types/sale-item-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../types/sale-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTransitionServiceImpl } from './sale-state-transition.implementation.service.js';

describe('SaleStateTransitionServiceImpl', () => {
  const transition = new SaleStateTransitionServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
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
  /** The current state's fields, with some changed. */
  const proposal = (
    current: SaleState,
    changes: Partial<ProposedSaleState>,
  ): ProposedSaleState => {
    const {
      saleId: _saleId,
      locationId: _locationId,
      cashierId: _cashierId,
      ...fields
    } = current;
    return { ...fields, ...changes };
  };

  describe('items', () => {
    it('adds, changes and removes items while OPEN', () => {
      const empty = saleWith([]);
      const added = transition.transitionSaleState(
        empty,
        proposal(empty, { items: [laptopItem, mouseItem] }),
      );
      expect(added.items).toEqual([laptopItem, mouseItem]);

      const changed = transition.transitionSaleState(
        added,
        proposal(added, { items: [{ ...mouseItem, quantity: 5 }] }),
      );
      expect(changed.items).toEqual([{ ...mouseItem, quantity: 5 }]);
    });

    it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects changing the items of a %s sale',
      (status) => {
        const locked = saleWith([laptopItem], status);
        expect(() =>
          transition.transitionSaleState(
            locked,
            proposal(locked, { items: [laptopItem, mouseItem] }),
          ),
        ).toThrow(errorWith(SaleStateErrorCode.ITEMS_CHANGE_NOT_ALLOWED));
      },
    );

    it('accepts restating the same items of a locked sale', () => {
      const locked = saleWith([laptopItem], 'COMPLETED');
      expect(
        transition.transitionSaleState(
          locked,
          proposal(locked, { items: [{ ...laptopItem }] }),
        ),
      ).toEqual(locked);
    });

    it('rejects invalid new items', () => {
      const open = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          open,
          proposal(open, {
            items: [mouseItem, { ...mouseItem, saleItemId: 'ITEM-MOUSE-2' }],
          }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT));
    });
  });

  describe('status', () => {
    it.each<[SaleStatus, SaleStatus]>([
      ['OPEN', 'PENDING_PAYMENT'],
      ['OPEN', 'CANCELLED'],
      ['PENDING_PAYMENT', 'OPEN'],
      ['PENDING_PAYMENT', 'COMPLETED'],
      ['PENDING_PAYMENT', 'CANCELLED'],
      ['OPEN', 'OPEN'],
      ['PENDING_PAYMENT', 'PENDING_PAYMENT'],
      ['COMPLETED', 'COMPLETED'],
      ['CANCELLED', 'CANCELLED'],
    ])('allows %s -> %s', (from, to) => {
      const current = saleWith([laptopItem], from);
      expect(
        transition.transitionSaleState(
          current,
          proposal(current, { status: to }),
        ).status,
      ).toBe(to);
    });

    it.each<[SaleStatus, SaleStatus]>([
      ['OPEN', 'COMPLETED'],
      ['COMPLETED', 'OPEN'],
      ['COMPLETED', 'PENDING_PAYMENT'],
      ['COMPLETED', 'CANCELLED'],
      ['CANCELLED', 'OPEN'],
      ['CANCELLED', 'PENDING_PAYMENT'],
      ['CANCELLED', 'COMPLETED'],
    ])('rejects %s -> %s', (from, to) => {
      const current = saleWith([laptopItem], from);
      expect(() =>
        transition.transitionSaleState(
          current,
          proposal(current, { status: to }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED));
    });

    it('rejects checking out a sale without items', () => {
      const empty = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          empty,
          proposal(empty, { status: 'PENDING_PAYMENT' }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.SALE_ITEMS_REQUIRED));
    });

    it('allows adding the last items and checking out in one step', () => {
      const empty = saleWith([]);
      const pending = transition.transitionSaleState(
        empty,
        proposal(empty, { items: [laptopItem], status: 'PENDING_PAYMENT' }),
      );
      expect(pending).toMatchObject({
        status: 'PENDING_PAYMENT',
        items: [laptopItem],
      });
    });

    it('rejects changing items while leaving PENDING_PAYMENT for payment', () => {
      const pending = saleWith([laptopItem], 'PENDING_PAYMENT');
      expect(() =>
        transition.transitionSaleState(
          pending,
          proposal(pending, { items: [mouseItem], status: 'COMPLETED' }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.ITEMS_CHANGE_NOT_ALLOWED));
    });

    it('allows changing items again once reopened', () => {
      const pending = saleWith([laptopItem], 'PENDING_PAYMENT');
      const reopened = transition.transitionSaleState(
        pending,
        proposal(pending, { status: 'OPEN' }),
      );
      expect(
        transition.transitionSaleState(
          reopened,
          proposal(reopened, { items: [laptopItem, mouseItem] }),
        ).items,
      ).toEqual([laptopItem, mouseItem]);
    });
  });

  describe('identity and currency', () => {
    it('always keeps the sale id, location and cashier', () => {
      const current = saleWith([]);
      const next = transition.transitionSaleState(current, {
        ...proposal(current, {}),
        saleId: 'OTHER',
        locationId: 'OTHER',
        cashierId: 'OTHER',
      } as ProposedSaleState);
      expect(next).toMatchObject({
        saleId: 'SALE-1',
        locationId: 'STORE-PARIS-01',
        cashierId: 'CASHIER-42',
      });
    });

    it('rejects a currency change', () => {
      const current = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          current,
          proposal(current, { currency: 'USD' }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED));
    });
  });

  describe('customer', () => {
    it('assigns and removes the customer while OPEN', () => {
      const current = saleWith([laptopItem]);
      const assigned = transition.transitionSaleState(
        current,
        proposal(current, { customerId: 'CUS-001' }),
      );
      expect(assigned.customerId).toBe('CUS-001');
      expect(
        transition.transitionSaleState(
          assigned,
          proposal(assigned, { customerId: null }),
        ).customerId,
      ).toBeNull();
    });

    it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects a customer change while %s',
      (status) => {
        const current = saleWith([laptopItem], status);
        expect(() =>
          transition.transitionSaleState(
            current,
            proposal(current, { customerId: 'CUS-001' }),
          ),
        ).toThrow(errorWith(SaleStateErrorCode.CUSTOMER_CHANGE_NOT_ALLOWED));
      },
    );

    it('validates the new customer id', () => {
      const current = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          current,
          proposal(current, { customerId: ' ' }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_CUSTOMER_ID));
    });
  });

  describe('immutability', () => {
    it('returns a new deeply frozen state and leaves the input untouched', () => {
      const current = saleWith([]);
      const items = [{ ...laptopItem }];
      const next = transition.transitionSaleState(
        current,
        proposal(current, { items }),
      );
      expect(Object.isFrozen(next)).toBe(true);
      expect(Object.isFrozen(next.items)).toBe(true);
      expect(Object.isFrozen(next.items[0])).toBe(true);
      expect(next.items[0]).not.toBe(items[0]);
      expect(current.items).toEqual([]);
    });
  });

  describe('check order', () => {
    it('validates the current state first', () => {
      expect(() =>
        transition.transitionSaleState(
          { ...saleWith([]), saleId: '' },
          null as never,
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ID));
    });

    it('then requires a proposal object', () => {
      expect(() =>
        transition.transitionSaleState(saleWith([]), null as never),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_STATE));
    });
  });
});
