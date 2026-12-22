import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';

/**
 * Inventory Availability: determines whether stock is available for a
 * requested operation. It only reads stock states and never modifies them.
 *
 * It answers three questions:
 * - How much stock is available?                 -> getAvailableQuantity
 * - Is any stock available?                      -> hasAvailableStock
 * - Is there enough stock for a requested amount? -> hasSufficientStock
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - requested-quantity-validation   checks the requested quantity
 * - available-quantity-calculation  how much is available
 * - stock-availability-check        yes/no availability questions
 *
 * Not responsible for (handled by other inventory components):
 * - changing physical stock                 -> inventory-stock-manager
 * - reserving or releasing stock            -> inventory-reservation
 * - availability across several locations   -> not implemented yet
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class InventoryAvailabilityService {
  /** @see AvailableQuantityCalculationService.calculateAvailableQuantity */
  abstract getAvailableQuantity(state: StockState): number;

  /** @see StockAvailabilityCheckService.hasAvailableStock */
  abstract hasAvailableStock(state: StockState): boolean;

  /** @see StockAvailabilityCheckService.hasSufficientStock */
  abstract hasSufficientStock(
    state: StockState,
    requestedQuantity: number,
  ): boolean;
}
