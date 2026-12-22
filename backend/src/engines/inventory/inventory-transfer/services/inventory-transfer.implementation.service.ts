import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { TransferRequest } from '../types/transfer-request.type.js';
import { TransferResult } from '../types/transfer-result.type.js';
import { InventoryTransferService } from './inventory-transfer.interface.service.js';
import { StockTransferService } from './stock-transfer/stock-transfer.interface.service.js';

/** Public entry point: delegates to the stock transfer sub-service. */
export class InventoryTransferServiceImpl extends InventoryTransferService {
  constructor(private readonly stockTransfer: StockTransferService) {
    super();
  }

  transferStock(
    source: StockState,
    destination: StockState,
    request: TransferRequest,
  ): TransferResult {
    return this.stockTransfer.transferStock(source, destination, request);
  }
}
