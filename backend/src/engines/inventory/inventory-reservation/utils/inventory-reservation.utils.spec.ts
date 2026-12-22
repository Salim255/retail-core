import { ReservationStatus } from '../types/inventory-reservation.types.js';
import {
  buildReservationResult,
  isNonEmptyString,
  isPositiveSafeInteger,
} from './inventory-reservation.utils.js';

describe('inventory reservation utils', () => {
  it.each([
    ['A', true],
    [' A ', true],
    ['', false],
    ['  ', false],
    [5, false],
    [null, false],
  ])('isNonEmptyString(%j) -> %s', (value, expected) => {
    expect(isNonEmptyString(value)).toBe(expected);
  });

  it.each([
    [1, true],
    [Number.MAX_SAFE_INTEGER, true],
    [0, false],
    [-1, false],
    [1.5, false],
    [Number.NaN, false],
    [Number.POSITIVE_INFINITY, false],
    [Number.MAX_SAFE_INTEGER + 1, false],
    ['5', false],
  ])('isPositiveSafeInteger(%s) -> %s', (value, expected) => {
    expect(isPositiveSafeInteger(value)).toBe(expected);
  });

  it('builds a frozen result whose identity comes from the state', () => {
    const state = Object.freeze({
      productId: 'P',
      locationId: 'L',
      physicalQuantity: 5,
      reservedQuantity: 2,
    });
    const result = buildReservationResult(
      state,
      'R-1',
      2,
      ReservationStatus.ACTIVE,
    );
    expect(result).toEqual({
      state,
      reservation: {
        reservationId: 'R-1',
        productId: 'P',
        locationId: 'L',
        quantity: 2,
        status: ReservationStatus.ACTIVE,
      },
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.reservation)).toBe(true);
  });
});
