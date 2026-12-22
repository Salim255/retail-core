import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { AvailableQuantityCalculationService } from './available-quantity-calculation.interface.service.js';

export class AvailableQuantityCalculationServiceImpl extends AvailableQuantityCalculationService {
  constructor(private readonly stockState: InventoryStockStateService) {
    super();
  }

  calculateAvailableQuantity(state: StockState): number {
    // Validates the state, then returns physical minus reserved.
    return this.stockState.getAvailableQuantity(state);
  }
}
