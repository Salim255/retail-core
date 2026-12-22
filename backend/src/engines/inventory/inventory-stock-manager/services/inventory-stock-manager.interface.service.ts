import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  StockChangeResult,
  StockCountRequest,
  StockMovementRequest,
} from '../types/inventory-stock-manager.types.js';

/**
 * Inventory Stock Manager: manages the physical quantity of a product at a
 * location. It decides how and why physical stock changes; the Stock State
 * guarantees the resulting state is valid.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - stock-change-validation  checks requests: quantity and reason
 * - stock-receiving          INCOMING: adds units
 * - stock-removal            OUTGOING: removes available units only
 * - stock-adjustment         ADJUSTMENT: corrects to a counted quantity
 *
 * Every change returns the new immutable state plus a StockChange record
 * (type, reason, delta, before, after). The given state is never modified.
 *
 * Not responsible for (handled by other inventory components):
 * - reserving, releasing or fulfilling reserved stock -> inventory-reservation
 * - recording the history of changes                  -> inventory-movement-journal
 * - moving stock between locations                    -> inventory-transfer
 * - storing stock states
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class InventoryStockManagerService {
  /** @see StockReceivingService.receiveStock */
  abstract receiveStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult;

  /** @see StockRemovalService.removeStock */
  abstract removeStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult;

  /** @see StockAdjustmentService.adjustStockToCountedQuantity */
  abstract adjustStockToCountedQuantity(
    state: StockState,
    request: StockCountRequest,
  ): StockChangeResult;
}
