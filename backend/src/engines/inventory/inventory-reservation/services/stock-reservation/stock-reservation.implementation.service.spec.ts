import { InventoryAvailabilityServiceImpl } from '../../../inventory-availability/services/inventory-availability.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../../inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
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
import { StockReservationServiceImpl } from './stock-reservation.implementation.service.js';

describe('StockReservationServiceImpl', () => {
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
  const calculation = new AvailableQuantityCalculationServiceImpl(stockState);
  const availability = new InventoryAvailabilityServiceImpl(
    calculation,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      calculation,
    ),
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
  const reservations = new StockReservationServiceImpl(
    reservationValidation,
    availability,
    transition,
  );
  const request = (quantity: number) => ({
    reservationId: 'ORDER-1',
    quantity,
  });

  it('increases reserved quantity and keeps physical quantity', () => {
    const { state } = reservations.reserveStock(stateOf(100), request(20));
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 100,
      reservedQuantity: 20,
    });
    expect(stockState.getAvailableQuantity(state)).toBe(80);
  });

  it('returns an ACTIVE reservation for the stock position', () => {
    const { reservation } = reservations.reserveStock(
      stateOf(100),
      request(20),
    );
    expect(reservation).toEqual(activeReservation(20));
  });

  it('reserves exactly the available quantity', () => {
    const { state } = reservations.reserveStock(stateOf(100, 30), request(70));
    expect(state.reservedQuantity).toBe(100);
  });

  it('rejects reserving more than the available quantity', () => {
    const original = stateOf(100, 30);
    expect(() => reservations.reserveStock(original, request(71))).toThrow(
      errorWith(ReservationErrorCode.INSUFFICIENT_AVAILABLE_STOCK),
    );
    expect(original.reservedQuantity).toBe(30);
  });

  it('rejects reserving from empty stock', () => {
    expect(() => reservations.reserveStock(stateOf(0), request(1))).toThrow(
      errorWith(ReservationErrorCode.INSUFFICIENT_AVAILABLE_STOCK),
    );
  });

  it('leaves the original state unchanged and returns frozen results', () => {
    const original = stateOf(100);
    const result = reservations.reserveStock(original, request(20));
    expect(original.reservedQuantity).toBe(0);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.state)).toBe(true);
    expect(Object.isFrozen(result.reservation)).toBe(true);
  });

  it('checks the request before the state', () => {
    expect(() =>
      reservations.reserveStock(invalidState, {
        reservationId: '',
        quantity: 1,
      }),
    ).toThrow(errorWith(ReservationErrorCode.INVALID_RESERVATION_ID));
  });

  it('rejects an invalid stock state', () => {
    expect(() => reservations.reserveStock(invalidState, request(1))).toThrow(
      InvalidStockStateError,
    );
  });
});
