import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStockSettlement } from '../../types/checkout-stock-settlement.type.js';

/**
 * Checkout Stock Fulfillment: consumes the stock reserved for a paid
 * checkout through Inventory Reservation. Physical and reserved quantity
 * both fall by each reservation's quantity; available stock is unchanged.
 *
 * Every reference is checked before any reservation is fulfilled: its
 * Inventory reservation is given, matches the reference (id, product,
 * location, quantity) and is ACTIVE, and its stock is given. This
 * prevents acting on another customer's reservation.
 */
export abstract class CheckoutStockFulfillmentService {
  /**
   * Reservation list -> stock list -> for each checkout reference:
   * reservation given -> matches -> active -> stock given; then fulfil each.
   * @returns the new stock states and reservations, one per checkout
   *   reference in its order; no input is modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidStockStateError or InvalidReservationError if Inventory
   *   rejects a state.
   */
  abstract fulfillStock(
    checkout: CheckoutState,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutStockSettlement;
}
