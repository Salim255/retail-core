import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeResult } from '../types/stock-change-result.type.js';
import { StockCountRequest } from '../types/stock-count-request.type.js';
import { StockMovementRequest } from '../types/stock-movement-request.type.js';
import { InventoryStockManagerService } from './inventory-stock-manager.interface.service.js';
import { StockAdjustmentService } from './stock-adjustment/stock-adjustment.interface.service.js';
import { StockReceivingService } from './stock-receiving/stock-receiving.interface.service.js';
import { StockRemovalService } from './stock-removal/stock-removal.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class InventoryStockManagerServiceImpl extends InventoryStockManagerService {
  constructor(
    private readonly receiving: StockReceivingService,
    private readonly removal: StockRemovalService,
    private readonly adjustment: StockAdjustmentService,
  ) {
    super();
  }

  receiveStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult {
    return this.receiving.receiveStock(state, request);
  }

  removeStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult {
    return this.removal.removeStock(state, request);
  }

  adjustStockToCountedQuantity(
    state: StockState,
    request: StockCountRequest,
  ): StockChangeResult {
    return this.adjustment.adjustStockToCountedQuantity(state, request);
  }
}
