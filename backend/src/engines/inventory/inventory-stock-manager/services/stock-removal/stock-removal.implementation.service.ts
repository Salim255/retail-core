import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidStockChangeError } from '../../errors/inventory-stock-manager.errors.js';
import { StockChangeErrorCode } from '../../types/stock-change-error-code.enum.js';
import { StockChangeResult } from '../../types/stock-change-result.type.js';
import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';
import { buildStockChangeResult } from '../../utils/inventory-stock-manager.utils.js';
import { StockChangeValidationService } from '../stock-change-validation/stock-change-validation.interface.service.js';
import { StockRemovalService } from './stock-removal.interface.service.js';

export class StockRemovalServiceImpl extends StockRemovalService {
  constructor(
    private readonly changeValidation: StockChangeValidationService,
    private readonly stockState: InventoryStockStateService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  removeStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult {
    this.changeValidation.validateStockMovementRequest(
      request,
      StockChangeType.OUTGOING,
    );
    // Validates the state, then gives physical minus reserved.
    const availableQuantity = this.stockState.getAvailableQuantity(state);
    if (request.quantity > availableQuantity) {
      throw new InvalidStockChangeError(
        StockChangeErrorCode.INSUFFICIENT_AVAILABLE_STOCK,
      );
    }

    const next = this.stockStateTransition.transitionStockState(state, {
      physicalQuantity: state.physicalQuantity - request.quantity,
      reservedQuantity: state.reservedQuantity,
    });
    return buildStockChangeResult(
      StockChangeType.OUTGOING,
      request.reason,
      state,
      next,
    );
  }
}
