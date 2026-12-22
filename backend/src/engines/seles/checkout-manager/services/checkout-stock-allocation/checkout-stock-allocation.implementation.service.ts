import { InventoryReservationService } from '../../../../inventory/inventory-reservation/services/inventory-reservation.interface.service.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutReservationAssignment } from '../../types/checkout-reservation-assignment.type.js';
import { CheckoutStockAllocation } from '../../types/checkout-stock-allocation.type.js';
import { findAssignedReservationId } from '../../utils/checkout-manager.utils.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutStockAllocationService } from './checkout-stock-allocation.interface.service.js';

export class CheckoutStockAllocationServiceImpl extends CheckoutStockAllocationService {
  constructor(
    private readonly invariants: CheckoutInvariantsService,
    private readonly inventoryReservation: InventoryReservationService,
  ) {
    super();
  }

  allocateStock(
    sale: SaleState,
    assignments: readonly CheckoutReservationAssignment[],
    stocks: readonly StockState[],
  ): CheckoutStockAllocation {
    this.invariants.validateStockCollection(stocks);
    const lines = sale.items.map((item) => {
      const stock = this.invariants.validateStockIsProvided(
        stocks,
        item.productId,
        sale.locationId,
      );
      this.invariants.validateStockIsSufficient(stock, item.quantity);
      return { item, stock };
    });

    const results = lines.map(({ item, stock }) =>
      this.inventoryReservation.reserveStock(stock, {
        reservationId: findAssignedReservationId(assignments, item.saleItemId),
        quantity: item.quantity,
      }),
    );
    return Object.freeze({
      stocks: Object.freeze(results.map((result) => result.state)),
      reservations: Object.freeze(results.map((result) => result.reservation)),
    });
  }
}
