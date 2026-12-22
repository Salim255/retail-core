import { STOCK_CHANGE_REASONS_BY_TYPE } from '../../constants/inventory-stock-manager.constants.js';
import { InvalidStockChangeError } from '../../errors/inventory-stock-manager.errors.js';
import { StockChangeErrorCode } from '../../types/stock-change-error-code.enum.js';
import { StockChangeReason } from '../../types/stock-change-reason.enum.js';
import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockCountRequest } from '../../types/stock-count-request.type.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';
import { StockChangeValidationService } from './stock-change-validation.interface.service.js';

/**
 * Checks run in a fixed order: request is an object -> quantity -> reason.
 * The object check always comes first, so the fields are never read from
 * null, undefined or a non-object. The first failing check decides the error.
 */
export class StockChangeValidationServiceImpl extends StockChangeValidationService {
  validateStockMovementRequest(
    request: StockMovementRequest,
    type: StockChangeType.INCOMING | StockChangeType.OUTGOING,
  ): void {
    this.assertRequestIsObject(request);
    this.assertValidMovedQuantity(request.quantity);
    this.assertReasonAllowed(request.reason, type);
  }

  validateStockCountRequest(request: StockCountRequest): void {
    this.assertRequestIsObject(request);
    this.assertValidCountedQuantity(request.countedQuantity);
    this.assertReasonAllowed(request.reason, StockChangeType.ADJUSTMENT);
  }

  private assertRequestIsObject(request: unknown): void {
    if (typeof request !== 'object' || request === null) {
      throw new InvalidStockChangeError(StockChangeErrorCode.INVALID_REQUEST);
    }
  }

  /** A moved quantity must be a positive safe integer. */
  private assertValidMovedQuantity(quantity: number): void {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new InvalidStockChangeError(StockChangeErrorCode.INVALID_QUANTITY);
    }
  }

  /** A counted quantity must be a non-negative safe integer. */
  private assertValidCountedQuantity(countedQuantity: number): void {
    if (!Number.isSafeInteger(countedQuantity) || countedQuantity < 0) {
      throw new InvalidStockChangeError(
        StockChangeErrorCode.INVALID_COUNTED_QUANTITY,
      );
    }
  }

  private assertReasonAllowed(
    reason: StockChangeReason,
    type: StockChangeType,
  ): void {
    if (!STOCK_CHANGE_REASONS_BY_TYPE[type].includes(reason)) {
      throw new InvalidStockChangeError(
        StockChangeErrorCode.REASON_NOT_ALLOWED,
      );
    }
  }
}
