import {
  StockQuantities,
  StockState,
} from '../../types/inventory-stock-state.types.js';
import { StockStateCreationService } from '../stock-state-creation/stock-state-creation.interface.service.js';
import { StockStateValidationService } from '../stock-state-validation/stock-state-validation.interface.service.js';
import { StockStateTransitionService } from './stock-state-transition.interface.service.js';

export class StockStateTransitionServiceImpl extends StockStateTransitionService {
  constructor(
    private readonly validation: StockStateValidationService,
    private readonly creation: StockStateCreationService,
  ) {
    super();
  }

  transitionStockState(
    current: StockState,
    proposed: StockQuantities,
  ): StockState {
    this.validation.validateStockState(current);
    return this.creation.createStockState(
      { productId: current.productId, locationId: current.locationId },
      proposed,
    );
  }
}
