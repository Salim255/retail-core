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
import { ReservationReleaseServiceImpl } from './reservation-release.implementation.service.js';

describe('ReservationReleaseServiceImpl', () => {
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
  const release = new ReservationReleaseServiceImpl(
    reservationValidation,
    stockState,
    transition,
  );

  it('returns reserved stock to available stock', () => {
    const { state } = release.releaseReservation(
      stateOf(100, 30),
      activeReservation(20),
    );
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 100,
      reservedQuantity: 10,
    });
    expect(stockState.getAvailableQuantity(state)).toBe(90);
  });

  it('marks the reservation RELEASED and keeps its quantity', () => {
    const { reservation } = release.releaseReservation(
      stateOf(100, 20),
      activeReservation(20),
    );
    expect(reservation).toEqual({
      ...activeReservation(20),
      status: ReservationStatus.RELEASED,
    });
  });

  it('cannot release the same reservation twice', () => {
    const first = release.releaseReservation(
      stateOf(100, 20),
      activeReservation(20),
    );
    expect(() =>
      release.releaseReservation(first.state, first.reservation),
    ).toThrow(errorWith(ReservationErrorCode.RESERVATION_NOT_ACTIVE));
  });

  it('rejects a reservation for another stock position', () => {
    expect(() =>
      release.releaseReservation(stateOf(100, 20), {
        ...activeReservation(20),
        locationId: 'WH-2',
      }),
    ).toThrow(errorWith(ReservationErrorCode.RESERVATION_STOCK_MISMATCH));
  });

  it('rejects a reservation larger than the reserved stock', () => {
    expect(() =>
      release.releaseReservation(stateOf(100, 10), activeReservation(20)),
    ).toThrow(
      errorWith(ReservationErrorCode.RESERVATION_EXCEEDS_RESERVED_STOCK),
    );
  });

  it('leaves both inputs unchanged', () => {
    const state = stateOf(100, 20);
    const reservation = activeReservation(20);
    release.releaseReservation(state, reservation);
    expect(state.reservedQuantity).toBe(20);
    expect(reservation.status).toBe(ReservationStatus.ACTIVE);
  });

  it('rejects an invalid stock state', () => {
    expect(() =>
      release.releaseReservation(invalidState, activeReservation(1)),
    ).toThrow(InvalidStockStateError);
  });
});
