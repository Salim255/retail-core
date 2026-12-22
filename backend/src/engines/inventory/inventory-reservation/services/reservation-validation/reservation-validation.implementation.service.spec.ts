import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidReservationError } from '../../errors/inventory-reservation.errors.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationErrorCode } from '../../types/reservation-error-code.enum.js';
import { ReservationRequest } from '../../types/reservation-request.type.js';
import { ReservationStatus } from '../../types/reservation-status.enum.js';
import { ReservationValidationServiceImpl } from './reservation-validation.implementation.service.js';

describe('ReservationValidationServiceImpl', () => {
  const validation = new ReservationValidationServiceImpl();
  const identity = { productId: 'LAPTOP', locationId: 'WH-1' };
  const active: Reservation = {
    reservationId: 'ORDER-1',
    ...identity,
    quantity: 20,
    status: ReservationStatus.ACTIVE,
  };
  const state: StockState = {
    ...identity,
    physicalQuantity: 100,
    reservedQuantity: 20,
  };
  const errorWith = (code: ReservationErrorCode) =>
    expect.objectContaining({ name: InvalidReservationError.name, code });
  const request = (value: unknown) => () =>
    validation.validateReservationRequest(value as ReservationRequest);
  const reservation = (value: unknown) => () =>
    validation.validateActiveReservation(value as Reservation);

  const invalidIds = ['', '   ', undefined, 5];
  const invalidQuantities = [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
    '5',
  ];

  describe('validateReservationRequest', () => {
    it('accepts a valid request', () => {
      expect(request({ reservationId: 'ORDER-1', quantity: 1 })).not.toThrow();
    });

    it.each([null, undefined, 'request', 5])('rejects request %j', (value) => {
      expect(request(value)).toThrow(
        errorWith(ReservationErrorCode.INVALID_REQUEST),
      );
    });

    it.each(invalidIds)('rejects reservation id %j', (reservationId) => {
      expect(request({ reservationId, quantity: 1 })).toThrow(
        errorWith(ReservationErrorCode.INVALID_RESERVATION_ID),
      );
    });

    it.each(invalidQuantities)('rejects quantity %s', (quantity) => {
      expect(request({ reservationId: 'ORDER-1', quantity })).toThrow(
        errorWith(ReservationErrorCode.INVALID_QUANTITY),
      );
    });

    it('checks the reservation id before the quantity', () => {
      expect(request({ reservationId: '', quantity: 0 })).toThrow(
        errorWith(ReservationErrorCode.INVALID_RESERVATION_ID),
      );
    });
  });

  describe('validateActiveReservation', () => {
    it('accepts an active reservation', () => {
      expect(reservation(active)).not.toThrow();
    });

    it.each([null, undefined, 'reservation'])('rejects %j', (value) => {
      expect(reservation(value)).toThrow(
        errorWith(ReservationErrorCode.INVALID_RESERVATION),
      );
    });

    it.each(invalidIds)('rejects reservation id %j', (reservationId) => {
      expect(reservation({ ...active, reservationId })).toThrow(
        errorWith(ReservationErrorCode.INVALID_RESERVATION_ID),
      );
    });

    it.each(invalidQuantities)('rejects quantity %s', (quantity) => {
      expect(reservation({ ...active, quantity })).toThrow(
        errorWith(ReservationErrorCode.INVALID_QUANTITY),
      );
    });

    it.each([ReservationStatus.RELEASED, ReservationStatus.FULFILLED, 'X'])(
      'rejects status %s',
      (status) => {
        expect(reservation({ ...active, status })).toThrow(
          errorWith(ReservationErrorCode.RESERVATION_NOT_ACTIVE),
        );
      },
    );
  });

  describe('validateReservationMatchesStock', () => {
    it('accepts a reservation covered by the reserved stock', () => {
      expect(() =>
        validation.validateReservationMatchesStock(active, state),
      ).not.toThrow();
    });

    it.each([
      ['product', { productId: 'PHONE' }],
      ['location', { locationId: 'WH-2' }],
    ])('rejects a reservation for another %s', (_, override) => {
      expect(() =>
        validation.validateReservationMatchesStock(
          { ...active, ...override },
          state,
        ),
      ).toThrow(errorWith(ReservationErrorCode.RESERVATION_STOCK_MISMATCH));
    });

    it('rejects a reservation larger than the reserved stock', () => {
      expect(() =>
        validation.validateReservationMatchesStock(
          { ...active, quantity: 21 },
          state,
        ),
      ).toThrow(
        errorWith(ReservationErrorCode.RESERVATION_EXCEEDS_RESERVED_STOCK),
      );
    });
  });
});
