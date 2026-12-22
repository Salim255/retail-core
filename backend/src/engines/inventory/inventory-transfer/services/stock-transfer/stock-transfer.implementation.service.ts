import { InventoryAvailabilityService } from '../../../inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidTransferError } from '../../errors/inventory-transfer.errors.js';
import { TransferErrorCode } from '../../types/transfer-error-code.enum.js';
import { TransferRequest } from '../../types/transfer-request.type.js';
import { TransferResult } from '../../types/transfer-result.type.js';
import { buildTransferResult } from '../../utils/inventory-transfer.utils.js';
import { TransferInvariantsService } from '../transfer-invariants/transfer-invariants.interface.service.js';
import { StockTransferService } from './stock-transfer.interface.service.js';

export class StockTransferServiceImpl extends StockTransferService {
  constructor(
    private readonly transferInvariants: TransferInvariantsService,
    private readonly stockState: InventoryStockStateService,
    private readonly availability: InventoryAvailabilityService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  transferStock(
    source: StockState,
    destination: StockState,
    request: TransferRequest,
  ): TransferResult {
    // 1. Request, then both states, then the route between them.
    this.transferInvariants.validateTransferRequest(request);
    this.stockState.validateStockState(source);
    this.stockState.validateStockState(destination);
    this.transferInvariants.validateTransferRoute(source, destination);

    // 2. Both sides can take the change.
    if (!this.availability.hasSufficientStock(source, request.quantity)) {
      throw new InvalidTransferError(
        TransferErrorCode.INSUFFICIENT_AVAILABLE_STOCK,
      );
    }
    const destinationPhysicalQuantity =
      destination.physicalQuantity + request.quantity;
    if (!Number.isSafeInteger(destinationPhysicalQuantity)) {
      throw new InvalidTransferError(
        TransferErrorCode.RESULTING_QUANTITY_TOO_LARGE,
      );
    }

    // 3. Only now build both new states.
    const nextSource = this.stockStateTransition.transitionStockState(source, {
      physicalQuantity: source.physicalQuantity - request.quantity,
      reservedQuantity: source.reservedQuantity,
    });
    const nextDestination = this.stockStateTransition.transitionStockState(
      destination,
      {
        physicalQuantity: destinationPhysicalQuantity,
        reservedQuantity: destination.reservedQuantity,
      },
    );
    return buildTransferResult(
      request.transferId,
      request.quantity,
      nextSource,
      nextDestination,
    );
  }
}
