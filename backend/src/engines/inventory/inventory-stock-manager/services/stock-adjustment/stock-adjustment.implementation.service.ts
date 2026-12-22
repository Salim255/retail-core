import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { InvalidStockChangeError } from '../../errors/inventory-stock-manager.errors.js';
import {
  StockChangeErrorCode,
  StockChangeResult,
  StockChangeType,
  StockCountRequest,
} from '../../types/inventory-stock-manager.types.js';
import { buildStockChangeResult } from '../../utils/inventory-stock-manager.utils.js';
import { StockChangeValidationService } from '../stock-change-validation/stock-change-validation.interface.service.js';
import { StockAdjustmentService } from './stock-adjustment.interface.service.js';

export class StockAdjustmentServiceImpl extends StockAdjustmentService {
  constructor(
    private readonly changeValidation: StockChangeValidationService,
    private readonly stockState: InventoryStockStateService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  adjustStockToCountedQuantity(
    state: StockState,
    request: StockCountRequest,
  ): StockChangeResult {
    this.changeValidation.validateStockCountRequest(request);
    this.stockState.validateStockState(state);

    if (request.countedQuantity < state.reservedQuantity) {
      throw new InvalidStockChangeError(
        StockChangeErrorCode.COUNT_BELOW_RESERVED,
      );
    }

    const next = this.stockStateTransition.transitionStockState(state, {
      physicalQuantity: request.countedQuantity,
      reservedQuantity: state.reservedQuantity,
    });
    return buildStockChangeResult(
      StockChangeType.ADJUSTMENT,
      request.reason,
      state,
      next,
    );
  }
}
