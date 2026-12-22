import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import { AvailableQuantityCalculationService } from './available-quantity-calculation/available-quantity-calculation.interface.service.js';
import { InventoryAvailabilityService } from './inventory-availability.interface.service.js';
import { StockAvailabilityCheckService } from './stock-availability-check/stock-availability-check.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class InventoryAvailabilityServiceImpl extends InventoryAvailabilityService {
  constructor(
    private readonly availableQuantityCalculation: AvailableQuantityCalculationService,
    private readonly stockAvailabilityCheck: StockAvailabilityCheckService,
  ) {
    super();
  }

  getAvailableQuantity(state: StockState): number {
    return this.availableQuantityCalculation.calculateAvailableQuantity(state);
  }

  hasAvailableStock(state: StockState): boolean {
    return this.stockAvailabilityCheck.hasAvailableStock(state);
  }

  hasSufficientStock(state: StockState, requestedQuantity: number): boolean {
    return this.stockAvailabilityCheck.hasSufficientStock(
      state,
      requestedQuantity,
    );
  }
}
