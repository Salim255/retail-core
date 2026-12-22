import {
  ProposedSaleState,
  SaleItem,
  SaleState,
  SaleStateErrorCode,
  SaleStatus,
} from '../../types/sale-state.types.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTransitionServiceImpl } from './sale-state-transition.implementation.service.js';

describe('SaleStateTransitionServiceImpl', () => {
  const transition = new SaleStateTransitionServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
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

    it.each<SaleStatus>(['COMPLETED', 'CANCELLED'])(
      'rejects changing the items of a %s sale',
      (status) => {
        const closed = saleWith([laptopItem], status);
        expect(() =>
          transition.transitionSaleState(
            closed,
            proposal(closed, { items: [laptopItem, mouseItem] }),
          ),
        ).toThrow(
          errorWith(SaleStateErrorCode.CLOSED_SALE_MODIFICATION_NOT_ALLOWED),
        );
      },
    );

    it('accepts restating the same items of a closed sale', () => {
      const closed = saleWith([laptopItem], 'COMPLETED');
      expect(
        transition.transitionSaleState(
          closed,
          proposal(closed, { items: [{ ...laptopItem }] }),
        ),
      ).toEqual(closed);
    });

    it('rejects invalid new items', () => {
      const open = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          open,
          proposal(open, { items: [mouseItem, mouseItem] }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT));
    });
  });

  describe('status', () => {
    it.each<[SaleStatus, SaleStatus]>([
      ['OPEN', 'COMPLETED'],
      ['OPEN', 'CANCELLED'],
      ['OPEN', 'OPEN'],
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
      ['COMPLETED', 'OPEN'],
      ['COMPLETED', 'CANCELLED'],
      ['CANCELLED', 'OPEN'],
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

    it('rejects completing a sale without items', () => {
      const empty = saleWith([]);
      expect(() =>
        transition.transitionSaleState(
          empty,
          proposal(empty, { status: 'COMPLETED' }),
        ),
      ).toThrow(errorWith(SaleStateErrorCode.EMPTY_COMPLETED_SALE));
    });

    it('allows adding the last items and completing in one step', () => {
      const empty = saleWith([]);
      const completed = transition.transitionSaleState(
        empty,
        proposal(empty, { items: [laptopItem], status: 'COMPLETED' }),
      );
      expect(completed).toMatchObject({
        status: 'COMPLETED',
        items: [laptopItem],
      });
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
