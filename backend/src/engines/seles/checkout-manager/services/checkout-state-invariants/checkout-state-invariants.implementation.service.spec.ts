import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { CheckoutStateInvariantsServiceImpl } from './checkout-state-invariants.implementation.service.js';

describe('CheckoutStateInvariantsServiceImpl', () => {
  const stateInvariants = new CheckoutStateInvariantsServiceImpl();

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

  const prepared = checkoutOf({
    checkoutId: 'CHK-001',
    saleId: 'SAL-001',
    requiredAmount: 1210,
    status: 'PREPARED',
    reservations: [
      {
        reservationId: 'RES-001',
        saleItemId: 'ITEM-1',
        productId: 'MILK',
        locationId: 'ST-001',
        quantity: 2,
      },
      {
        reservationId: 'RES-002',
        saleItemId: 'ITEM-2',
        productId: 'BREAD',
        locationId: 'ST-001',
        quantity: 3,
      },
    ],
  });
  const withReservation = (changes: object): CheckoutState => ({
    ...prepared,
    reservations: [
      prepared.reservations[0],
      { ...prepared.reservations[1], ...changes },
    ],
  });

  it.each(['PREPARED', 'COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
    'accepts a valid %s checkout',
    (status) => {
      expect(() =>
        stateInvariants.validateCheckoutState({ ...prepared, status }),
      ).not.toThrow();
    },
  );

  it('accepts a required amount of 0 (free purchase)', () => {
    expect(() =>
      stateInvariants.validateCheckoutState({ ...prepared, requiredAmount: 0 }),
    ).not.toThrow();
  });

  it.each([null, undefined, 'CHK-001'])(
    'rejects %p as a checkout state',
    (value) => {
      expect(() =>
        stateInvariants.validateCheckoutState(value as never),
      ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_STATE));
    },
  );

  it.each<[string, object, CheckoutStateErrorCode]>([
    [
      'CS-01 blank checkout id',
      { checkoutId: ' ' },
      CheckoutStateErrorCode.INVALID_CHECKOUT_ID,
    ],
    [
      'CS-02 blank sale id',
      { saleId: '' },
      CheckoutStateErrorCode.INVALID_SALE_ID,
    ],
    [
      'CS-03 blank location id',
      { locationId: '' },
      CheckoutStateErrorCode.INVALID_LOCATION_ID,
    ],
    [
      'CS-05 unsupported currency',
      { currency: 'euro' },
      CheckoutStateErrorCode.INVALID_CURRENCY,
    ],
    [
      'CS-04 negative amount',
      { requiredAmount: -1 },
      CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
    [
      'CS-04 amount in major units',
      { requiredAmount: 12.1 },
      CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
    [
      'CS-04 unsafe amount',
      { requiredAmount: Number.MAX_SAFE_INTEGER + 1 },
      CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
    [
      'CS-06 unknown status',
      { status: 'PAID' },
      CheckoutStateErrorCode.INVALID_CHECKOUT_STATUS,
    ],
    [
      'CS-07 no reservations',
      { reservations: [] },
      CheckoutStateErrorCode.RESERVATIONS_REQUIRED,
    ],
    [
      'CS-07 reservations not a list',
      { reservations: null },
      CheckoutStateErrorCode.RESERVATIONS_REQUIRED,
    ],
  ])('rejects %s', (_label, changes, code) => {
    expect(() =>
      stateInvariants.validateCheckoutState({
        ...prepared,
        ...changes,
      } as CheckoutState),
    ).toThrow(errorWith(code));
  });

  it.each<[string, object, CheckoutStateErrorCode]>([
    [
      'a blank reservation id',
      { reservationId: '' },
      CheckoutStateErrorCode.INVALID_RESERVATION_ID,
    ],
    [
      'a blank sale item id',
      { saleItemId: ' ' },
      CheckoutStateErrorCode.INVALID_RESERVATION_SALE_ITEM_ID,
    ],
    [
      'a blank product id',
      { productId: '' },
      CheckoutStateErrorCode.INVALID_RESERVATION_PRODUCT_ID,
    ],
    [
      'CS-10 a zero quantity',
      { quantity: 0 },
      CheckoutStateErrorCode.INVALID_RESERVATION_QUANTITY,
    ],
    [
      'CS-10 a fractional quantity',
      { quantity: 1.5 },
      CheckoutStateErrorCode.INVALID_RESERVATION_QUANTITY,
    ],
    [
      'CS-11 another location',
      { locationId: 'ST-002' },
      CheckoutStateErrorCode.RESERVATION_LOCATION_MISMATCH,
    ],
    [
      'CS-08 a repeated reservation id',
      { reservationId: 'RES-001' },
      CheckoutStateErrorCode.DUPLICATE_RESERVATION_ID,
    ],
    [
      'CS-09 a second reservation for one sale item',
      { saleItemId: 'ITEM-1' },
      CheckoutStateErrorCode.DUPLICATE_RESERVATION_SALE_ITEM,
    ],
  ])('rejects a reservation with %s', (_label, changes, code) => {
    expect(() =>
      stateInvariants.validateCheckoutState(withReservation(changes)),
    ).toThrow(errorWith(code));
  });

  it('rejects a reservation that is not an object', () => {
    expect(() =>
      stateInvariants.validateCheckoutState({
        ...prepared,
        reservations: [null as never],
      }),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_RESERVATION));
  });

  it('checks the structure before the reservations', () => {
    expect(() =>
      stateInvariants.validateCheckoutState({
        ...withReservation({ quantity: 0 }),
        status: 'PAID' as never,
      }),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_STATUS));
  });
});
