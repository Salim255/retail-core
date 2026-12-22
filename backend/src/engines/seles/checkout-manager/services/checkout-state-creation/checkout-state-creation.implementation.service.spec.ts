import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { CheckoutStateInvariantsServiceImpl } from '../checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutStateCreationServiceImpl } from './checkout-state-creation.implementation.service.js';

describe('CheckoutStateCreationServiceImpl', () => {
  const creation = new CheckoutStateCreationServiceImpl(
    new CheckoutStateInvariantsServiceImpl(),
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

  const definition = {
    checkoutId: 'CHK-001',
    saleId: 'SAL-001',
    locationId: 'ST-001',
    currency: 'EUR',
    requiredAmount: 1210,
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
      {
        reservationId: 'RES-003',
        saleItemId: 'ITEM-3',
        productId: 'COFFEE',
        locationId: 'ST-001',
        quantity: 1,
      },
    ],
  };

  it('records a PREPARED checkout for SAL-001: 1210 cents, 3 reservations', () => {
    expect(creation.createCheckoutState(definition)).toEqual({
      ...definition,
      status: 'PREPARED',
    });
  });

  it('returns a deeply frozen copy and leaves the definition untouched', () => {
    const state = creation.createCheckoutState(definition);
    expect(Object.isFrozen(state)).toBe(true);
    expect(Object.isFrozen(state.reservations)).toBe(true);
    expect(Object.isFrozen(state.reservations[0])).toBe(true);
    expect(state.reservations[0]).not.toBe(definition.reservations[0]);
    expect(Object.isFrozen(definition.reservations[0])).toBe(false);
  });

  it('keeps only the declared reservation fields', () => {
    const state = creation.createCheckoutState({
      ...definition,
      reservations: [{ ...definition.reservations[0], extra: true } as never],
    });
    expect(state.reservations[0]).toEqual(definition.reservations[0]);
  });

  it('rejects a missing definition', () => {
    expect(() => creation.createCheckoutState(null as never)).toThrow(
      errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_STATE),
    );
  });

  it('rejects a definition that breaks an invariant', () => {
    expect(() =>
      creation.createCheckoutState({ ...definition, reservations: [] }),
    ).toThrow(errorWith(CheckoutStateErrorCode.RESERVATIONS_REQUIRED));
  });
});
