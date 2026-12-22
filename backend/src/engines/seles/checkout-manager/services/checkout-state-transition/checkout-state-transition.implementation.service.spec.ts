import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { CheckoutStateInvariantsServiceImpl } from '../checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutStateTransitionServiceImpl } from './checkout-state-transition.implementation.service.js';

describe('CheckoutStateTransitionServiceImpl', () => {
  const transition = new CheckoutStateTransitionServiceImpl(
    new CheckoutStateInvariantsServiceImpl(),
  );

  /** An earlier checkout attempt (another sale, completed, unless changed). */
  const checkoutOf = (changes: Partial<CheckoutState> = {}): CheckoutState =>
    Object.freeze({
      checkoutId: 'CHK-000',
      saleId: 'SAL-000',
      locationId: 'ST-001',
      currency: 'EUR',
      requiredAmount: 300,
      status: 'COMPLETED',
      reservations: [
        {
          reservationId: 'RES-000',
          saleItemId: 'ITEM-0',
          productId: 'MILK',
          locationId: 'ST-001',
          quantity: 2,
        },
      ],
      ...changes,
    });
  const errorWith = (code: string) => expect.objectContaining({ code });

  const prepared = checkoutOf({ status: 'PREPARED' });
  /** The current state's fields, with some changed. */
  const proposal = (current: CheckoutState, changes: object) => {
    const {
      checkoutId: _checkoutId,
      saleId: _saleId,
      locationId: _locationId,
      ...fields
    } = current;
    return { ...fields, ...changes };
  };

  it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
    'moves a PREPARED checkout to %s',
    (status) => {
      expect(
        transition.transitionCheckoutState(
          prepared,
          proposal(prepared, { status }),
        ).status,
      ).toBe(status);
    },
  );

  it.each<[string, string]>([
    ['COMPLETED', 'PREPARED'],
    ['COMPLETED', 'CANCELLED'],
    ['ABANDONED', 'PREPARED'],
    ['ABANDONED', 'COMPLETED'],
    ['CANCELLED', 'PREPARED'],
    ['CANCELLED', 'ABANDONED'],
  ])('CS-13 rejects %s -> %s (terminal)', (from, to) => {
    const current = checkoutOf({ status: from as never });
    expect(() =>
      transition.transitionCheckoutState(
        current,
        proposal(current, { status: to }),
      ),
    ).toThrow(errorWith(CheckoutStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED));
  });

  it('accepts restating a terminal checkout unchanged', () => {
    const completed = checkoutOf();
    expect(
      transition.transitionCheckoutState(completed, proposal(completed, {})),
    ).toEqual(completed);
  });

  it('CS-12 rejects a change of the required amount', () => {
    expect(() =>
      transition.transitionCheckoutState(
        prepared,
        proposal(prepared, { requiredAmount: 1 }),
      ),
    ).toThrow(
      errorWith(CheckoutStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED),
    );
  });

  it('CS-12 rejects a change of the reservations', () => {
    expect(() =>
      transition.transitionCheckoutState(
        prepared,
        proposal(prepared, {
          reservations: [{ ...prepared.reservations[0], quantity: 3 }],
        }),
      ),
    ).toThrow(
      errorWith(CheckoutStateErrorCode.RESERVATIONS_CHANGE_NOT_ALLOWED),
    );
  });

  it('accepts an equal copy of the reservations', () => {
    const next = transition.transitionCheckoutState(
      prepared,
      proposal(prepared, {
        status: 'COMPLETED',
        reservations: prepared.reservations.map((entry) => ({ ...entry })),
      }),
    );
    expect(next.reservations).toEqual(prepared.reservations);
  });

  it('rejects a change of currency', () => {
    expect(() =>
      transition.transitionCheckoutState(
        prepared,
        proposal(prepared, { currency: 'USD' }),
      ),
    ).toThrow(errorWith(CheckoutStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED));
  });

  it('CS-01..03 always keeps the checkout, sale and location ids', () => {
    const next = transition.transitionCheckoutState(prepared, {
      ...proposal(prepared, { status: 'CANCELLED' }),
      checkoutId: 'OTHER',
      saleId: 'OTHER',
      locationId: 'OTHER',
    } as never);
    expect(next).toMatchObject({
      checkoutId: 'CHK-000',
      saleId: 'SAL-000',
      locationId: 'ST-001',
    });
  });

  it('returns a new frozen state and leaves the input untouched', () => {
    const next = transition.transitionCheckoutState(
      prepared,
      proposal(prepared, { status: 'ABANDONED' }),
    );
    expect(Object.isFrozen(next)).toBe(true);
    expect(Object.isFrozen(next.reservations[0])).toBe(true);
    expect(prepared.status).toBe('PREPARED');
  });

  it('validates the current state first, then requires a proposal', () => {
    expect(() =>
      transition.transitionCheckoutState(
        { ...prepared, checkoutId: '' },
        null as never,
      ),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_ID));
    expect(() =>
      transition.transitionCheckoutState(prepared, null as never),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_STATE));
  });
});
