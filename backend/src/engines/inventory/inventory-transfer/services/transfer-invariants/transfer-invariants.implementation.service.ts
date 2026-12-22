import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidTransferError } from '../../errors/inventory-transfer.errors.js';
import { TransferErrorCode } from '../../types/transfer-error-code.enum.js';
import { TransferRequest } from '../../types/transfer-request.type.js';
import {
  isNonEmptyString,
  isPositiveSafeInteger,
} from '../../utils/inventory-transfer.utils.js';
import { TransferInvariantsService } from './transfer-invariants.interface.service.js';

export class TransferInvariantsServiceImpl extends TransferInvariantsService {
  validateTransferRequest(request: TransferRequest): void {
    if (typeof request !== 'object' || request === null) {
      throw new InvalidTransferError(TransferErrorCode.INVALID_REQUEST);
    }
    if (!isNonEmptyString(request.transferId)) {
      throw new InvalidTransferError(TransferErrorCode.INVALID_TRANSFER_ID);
    }
    if (!isPositiveSafeInteger(request.quantity)) {
      throw new InvalidTransferError(TransferErrorCode.INVALID_QUANTITY);
    }
  }

  validateTransferRoute(source: StockState, destination: StockState): void {
    if (source.productId !== destination.productId) {
      throw new InvalidTransferError(TransferErrorCode.PRODUCT_MISMATCH);
    }
    if (source.locationId === destination.locationId) {
      throw new InvalidTransferError(TransferErrorCode.SAME_LOCATION);
    }
  }
}
