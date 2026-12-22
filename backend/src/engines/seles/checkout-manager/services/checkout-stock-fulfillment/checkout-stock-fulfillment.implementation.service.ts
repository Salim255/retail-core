import { InventoryReservationService } from '../../../../inventory/inventory-reservation/services/inventory-reservation.interface.service.js';
import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStockSettlement } from '../../types/checkout-stock-settlement.type.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutStockFulfillmentService } from './checkout-stock-fulfillment.interface.service.js';

export class CheckoutStockFulfillmentServiceImpl extends CheckoutStockFulfillmentService {
  constructor(
    private readonly invariants: CheckoutInvariantsService,
    private readonly inventoryReservation: InventoryReservationService,
  ) {
    super();
  }

  fulfillStock(
    checkout: CheckoutState,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutStockSettlement {
    this.invariants.validateReservationCollection(reservations);
    this.invariants.validateStockCollection(stocks);
    const lines = checkout.reservations.map((reference) => {
      const reservation = this.invariants.validateReservationIsProvided(
        reservations,
        reference,
      );
      this.invariants.validateReservationMatchesReference(
        reservation,
        reference,
      );
      this.invariants.validateReservationIsActive(reservation);
      const stock = this.invariants.validateStockIsProvided(
        stocks,
        reference.productId,
        reference.locationId,
      );
      return { reservation, stock };
    });

    const results = lines.map(({ reservation, stock }) =>
      this.inventoryReservation.fulfillReservation(stock, reservation),
    );
    return Object.freeze({
      stocks: Object.freeze(results.map((result) => result.state)),
      reservations: Object.freeze(results.map((result) => result.reservation)),
    });
  }
}
