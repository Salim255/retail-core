import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { TransferRequest } from '../../types/inventory-transfer.types.js';

/**
 * Transfer Validation: checks a transfer request and its route before any
 * stock is touched.
 *
 * Request checks run in a fixed order: is an object -> transfer id ->
 * quantity. Route checks (same product, different locations) are separate,
 * because they need two validated stock states.
 */
export abstract class TransferValidationService {
  /**
   * Validates a request to transfer stock.
   * @throws InvalidTransferError if the request, id or quantity is invalid.
   */
  abstract validateTransferRequest(request: TransferRequest): void;

  /**
   * Validates that two (valid) stock states hold the same product at
   * different locations.
   * @throws InvalidTransferError if the product differs or the location is the same.
   */
  abstract validateTransferRoute(
    source: StockState,
    destination: StockState,
  ): void;
}
