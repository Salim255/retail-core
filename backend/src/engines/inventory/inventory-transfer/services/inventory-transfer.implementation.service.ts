import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  TransferRequest,
  TransferResult,
} from '../types/inventory-transfer.types.js';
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
