import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { AvailableQuantityCalculationService } from '../available-quantity-calculation/available-quantity-calculation.interface.service.js';
import { RequestedQuantityValidationService } from '../requested-quantity-validation/requested-quantity-validation.interface.service.js';
import { StockAvailabilityCheckService } from './stock-availability-check.interface.service.js';

export class StockAvailabilityCheckServiceImpl extends StockAvailabilityCheckService {
  constructor(
    private readonly requestedQuantityValidation: RequestedQuantityValidationService,
    private readonly availableQuantityCalculation: AvailableQuantityCalculationService,
  ) {
    super();
  }

  hasAvailableStock(state: StockState): boolean {
    return (
      this.availableQuantityCalculation.calculateAvailableQuantity(state) > 0
    );
  }

  hasSufficientStock(state: StockState, requestedQuantity: number): boolean {
    this.requestedQuantityValidation.validateRequestedQuantity(
      requestedQuantity,
    );
    return (
      this.availableQuantityCalculation.calculateAvailableQuantity(state) >=
      requestedQuantity
    );
  }
}
