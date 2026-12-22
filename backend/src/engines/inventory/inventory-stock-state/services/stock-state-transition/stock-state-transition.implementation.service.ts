import {
  StockQuantities,
  StockState,
} from '../../types/inventory-stock-state.types.js';
import { StockStateCreationService } from '../stock-state-creation/stock-state-creation.interface.service.js';
import { StockStateInvariantsService } from '../stock-state-invariants/stock-state-invariants.interface.service.js';
import { StockStateTransitionService } from './stock-state-transition.interface.service.js';

export class StockStateTransitionServiceImpl extends StockStateTransitionService {
  constructor(
    private readonly invariants: StockStateInvariantsService,
    private readonly creation: StockStateCreationService,
  ) {
    super();
  }

  transitionStockState(
    current: StockState,
    proposed: StockQuantities,
  ): StockState {
    this.invariants.validateStockState(current);
    return this.creation.createStockState(
      { productId: current.productId, locationId: current.locationId },
      proposed,
    );
  }
}
