import { StockQuantities } from '../../types/stock-quantities.type.js';
import { StockState } from '../../types/stock-state.type.js';

/**
 * Stock State Transition: internal domain mechanism that moves a valid
 * stock state to proposed quantities. It is meant for other inventory
 * components (stock manager, reservations, ...) and is deliberately not
 * part of the public InventoryStockStateService contract.
 */
export abstract class StockStateTransitionService {
  /**
   * Returns a new immutable state with the proposed quantities.
   * Identity is always taken from the current state; the current state is
   * never modified, whether the transition succeeds or fails.
   * @throws InvalidStockStateError if the current or proposed state is invalid.
   */
  abstract transitionStockState(
    current: StockState,
    proposed: StockQuantities,
  ): StockState;
}
