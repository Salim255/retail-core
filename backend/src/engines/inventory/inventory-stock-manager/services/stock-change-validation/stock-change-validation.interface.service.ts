import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockCountRequest } from '../../types/stock-count-request.type.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';

/**
 * Stock Change Validation: checks that a requested stock change is
 * well-formed before any stock is touched.
 *
 * Rules:
 * - the request is an object
 * - moved quantities are positive safe integers
 * - counted quantities are non-negative safe integers
 * - the reason belongs to the type of change being made
 *
 * It does not check the stock state itself; that is the Stock State's job.
 */
export abstract class StockChangeValidationService {
  /**
   * Validates a request to move stock in (INCOMING) or out (OUTGOING).
   * @throws InvalidStockChangeError if the request, quantity or reason is invalid.
   */
  abstract validateStockMovementRequest(
    request: StockMovementRequest,
    type: StockChangeType.INCOMING | StockChangeType.OUTGOING,
  ): void;

  /**
   * Validates a request to correct stock to a counted quantity.
   * @throws InvalidStockChangeError if the request, quantity or reason is invalid.
   */
  abstract validateStockCountRequest(request: StockCountRequest): void;
}
