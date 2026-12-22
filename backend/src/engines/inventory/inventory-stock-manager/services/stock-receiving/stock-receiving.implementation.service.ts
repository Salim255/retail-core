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
import { StockReceivingService } from './stock-receiving.interface.service.js';

export class StockReceivingServiceImpl extends StockReceivingService {
  constructor(
    private readonly changeValidation: StockChangeValidationService,
    private readonly stockState: InventoryStockStateService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  receiveStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult {
    this.changeValidation.validateStockMovementRequest(
      request,
      StockChangeType.INCOMING,
    );
    this.stockState.validateStockState(state);

    const physicalQuantity = state.physicalQuantity + request.quantity;
    if (!Number.isSafeInteger(physicalQuantity)) {
      throw new InvalidStockChangeError(
        StockChangeErrorCode.RESULTING_QUANTITY_TOO_LARGE,
      );
    }

    const next = this.stockStateTransition.transitionStockState(state, {
      physicalQuantity,
      reservedQuantity: state.reservedQuantity,
    });
    return buildStockChangeResult(
      StockChangeType.INCOMING,
      request.reason,
      state,
      next,
    );
  }
}
