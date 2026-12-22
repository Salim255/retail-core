import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationErrorCode } from '../../types/reservation-error-code.enum.js';
import { ReservationStatus } from '../../types/reservation-status.enum.js';
import { ReservationValidationServiceImpl } from '../reservation-validation/reservation-validation.implementation.service.js';
import { ReservationFulfillmentServiceImpl } from './reservation-fulfillment.implementation.service.js';

describe('ReservationFulfillmentServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const transition = new StockStateTransitionServiceImpl(
    stateInvariants,
    creation,
  );
  const reservationValidation = new ReservationValidationServiceImpl();

  const identity = { productId: 'LAPTOP', locationId: 'WH-1' };
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    creation.createStockState(identity, { physicalQuantity, reservedQuantity });
  const activeReservation = (quantity: number): Reservation => ({
    reservationId: 'ORDER-1',
    ...identity,
    quantity,
    status: ReservationStatus.ACTIVE,
  });
  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const errorWith = (code: ReservationErrorCode) =>
    expect.objectContaining({ code });
  const fulfillment = new ReservationFulfillmentServiceImpl(
    reservationValidation,
    stockState,
    transition,
  );

  it('consumes reserved stock and reduces physical stock', () => {
    const { state } = fulfillment.fulfillReservation(
      stateOf(100, 30),
      activeReservation(20),
    );
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 80,
      reservedQuantity: 10,
    });
  });

  it('leaves the available quantity unchanged', () => {
    const before = stateOf(100, 30);
    const { state } = fulfillment.fulfillReservation(
      before,
      activeReservation(20),
    );
    expect(stockState.getAvailableQuantity(state)).toBe(
      stockState.getAvailableQuantity(before),
    );
  });

  it('marks the reservation FULFILLED', () => {
    const { reservation } = fulfillment.fulfillReservation(
      stateOf(20, 20),
      activeReservation(20),
    );
    expect(reservation.status).toBe(ReservationStatus.FULFILLED);
  });

  it('can empty the stock completely', () => {
    const { state } = fulfillment.fulfillReservation(
      stateOf(20, 20),
      activeReservation(20),
    );
    expect(state.physicalQuantity).toBe(0);
    expect(state.reservedQuantity).toBe(0);
  });

  it('cannot fulfil a released or already fulfilled reservation', () => {
    for (const status of [
      ReservationStatus.RELEASED,
      ReservationStatus.FULFILLED,
    ]) {
      expect(() =>
        fulfillment.fulfillReservation(stateOf(100, 20), {
          ...activeReservation(20),
          status,
        }),
      ).toThrow(errorWith(ReservationErrorCode.RESERVATION_NOT_ACTIVE));
    }
  });

  it('rejects a reservation for another product', () => {
    expect(() =>
      fulfillment.fulfillReservation(stateOf(100, 20), {
        ...activeReservation(20),
        productId: 'PHONE',
      }),
    ).toThrow(errorWith(ReservationErrorCode.RESERVATION_STOCK_MISMATCH));
  });

  it('rejects a reservation larger than the reserved stock', () => {
    expect(() =>
      fulfillment.fulfillReservation(stateOf(100, 5), activeReservation(20)),
    ).toThrow(
      errorWith(ReservationErrorCode.RESERVATION_EXCEEDS_RESERVED_STOCK),
    );
  });

  it('rejects an invalid stock state', () => {
    expect(() =>
      fulfillment.fulfillReservation(invalidState, activeReservation(1)),
    ).toThrow(InvalidStockStateError);
  });
});
