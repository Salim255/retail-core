import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutReservationAssignment } from '../../types/checkout-reservation-assignment.type.js';
import { CheckoutStockAllocation } from '../../types/checkout-stock-allocation.type.js';

/**
 * Checkout Stock Allocation: checks the current authoritative stock again
 * and reserves each sale item's quantity, so it cannot be sold to anyone
 * else while the customer pays.
 *
 * Checking is not allocating: availability confirmed when an item was
 * added may be gone by checkout (e.g. 5 available, customer A adds 4,
 * customer B buys 3, customer A checks out: 2 available, rejected).
 *
 * Every item is checked before any stock is reserved. Reserving goes
 * through Inventory Reservation: reserved quantity rises, physical stock
 * does not change. Each reservation uses the id assigned to its sale item.
 */
export abstract class CheckoutStockAllocationService {
  /**
   * Stock list -> for each sale item: stock at the sale's location given
   * -> enough available; then reserve each item.
   * @returns the new stock states and ACTIVE reservations, one per sale
   *   item in line order; the given states are never modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidStockStateError if a stock state is invalid.
   */
  abstract allocateStock(
    sale: SaleState,
    assignments: readonly CheckoutReservationAssignment[],
    stocks: readonly StockState[],
  ): CheckoutStockAllocation;
}
