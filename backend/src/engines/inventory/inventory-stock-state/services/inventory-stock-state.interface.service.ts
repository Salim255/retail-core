import { StockIdentity } from '../types/stock-identity.type.js';
import { StockQuantities } from '../types/stock-quantities.type.js';
import { StockState } from '../types/stock-state.type.js';
import { StockStatus } from '../types/stock-status.enum.js';

/**
 * Inventory Stock State: represents, validates and protects the inventory
 * state of one product at one location.
 *
 * This is the public contract of the component. Its work is split across
 * focused sub-services, one folder each:
 * - stock-state-invariants         enforces the invariants
 * - stock-state-creation           builds validated, frozen states
 * - stock-state-derived-properties identity, available quantity, status
 * - stock-state-transition         internal: moves a state to new quantities
 *
 * Not responsible for (handled by other inventory components):
 * - receiving, removing, reserving, releasing or fulfilling stock
 * - storing, listing or deleting stock states
 * - recording stock history, transfers or availability rules
 *
 * Every operation is synchronous, deterministic and framework-independent.
 * Invalid input is rejected with an InvalidStockStateError.
 * Quantity transitions are deliberately not part of this contract.
 */
export abstract class InventoryStockStateService {
  /** @see StockStateCreationService.createStockState */
  abstract createStockState(
    identity: StockIdentity,
    quantities?: StockQuantities,
  ): StockState;

  /** @see StockStateInvariantsService.validateStockState */
  abstract validateStockState(state: StockState): void;

  /** @see StockStateDerivedPropertiesService.getStockIdentity */
  abstract getStockIdentity(state: StockState): StockIdentity;

  /** @see StockStateDerivedPropertiesService.getAvailableQuantity */
  abstract getAvailableQuantity(state: StockState): number;

  /** @see StockStateDerivedPropertiesService.getStockStatus */
  abstract getStockStatus(state: StockState): StockStatus;
}
