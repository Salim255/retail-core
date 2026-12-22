import { InventoryAvailabilityServiceImpl } from '../../inventory-availability/services/inventory-availability.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { ReservationErrorCode } from '../types/reservation-error-code.enum.js';
import { ReservationStatus } from '../types/reservation-status.enum.js';
import { InventoryReservationServiceImpl } from './inventory-reservation.implementation.service.js';
import { ReservationFulfillmentServiceImpl } from './reservation-fulfillment/reservation-fulfillment.implementation.service.js';
import { ReservationReleaseServiceImpl } from './reservation-release/reservation-release.implementation.service.js';
import { ReservationValidationServiceImpl } from './reservation-validation/reservation-validation.implementation.service.js';
import { StockReservationServiceImpl } from './stock-reservation/stock-reservation.implementation.service.js';

describe('InventoryReservationServiceImpl', () => {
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
  const validation = new ReservationValidationServiceImpl();
  const reservations = new InventoryReservationServiceImpl(
    new StockReservationServiceImpl(validation, availability, transition),
    new ReservationReleaseServiceImpl(validation, stockState, transition),
    new ReservationFulfillmentServiceImpl(validation, stockState, transition),
  );

  it('protects 20 laptops for one customer until payment', () => {
    const stock = creation.createStockState(
      { productId: 'LAPTOP', locationId: 'WH-1' },
      { physicalQuantity: 100, reservedQuantity: 0 },
    );

    // Customer A orders 20 laptops but has not paid yet.
    const orderA = reservations.reserveStock(stock, {
      reservationId: 'ORDER-A',
      quantity: 20,
    });
    expect(availability.getAvailableQuantity(orderA.state)).toBe(80);

    // Customer B cannot take A's laptops.
    expect(() =>
      reservations.reserveStock(orderA.state, {
        reservationId: 'ORDER-B',
        quantity: 81,
      }),
    ).toThrow(
      expect.objectContaining({
        code: ReservationErrorCode.INSUFFICIENT_AVAILABLE_STOCK,
      }),
    );
    const orderB = reservations.reserveStock(orderA.state, {
      reservationId: 'ORDER-B',
      quantity: 30,
    });

    // A pays and ships; B cancels.
    const shippedA = reservations.fulfillReservation(
      orderB.state,
      orderA.reservation,
    );
    const cancelledB = reservations.releaseReservation(
      shippedA.state,
      orderB.reservation,
    );

    expect(cancelledB.state).toEqual({
      productId: 'LAPTOP',
      locationId: 'WH-1',
      physicalQuantity: 80,
      reservedQuantity: 0,
    });
    expect(shippedA.reservation.status).toBe(ReservationStatus.FULFILLED);
    expect(cancelledB.reservation.status).toBe(ReservationStatus.RELEASED);
    expect(stock.physicalQuantity).toBe(100);
  });
});
