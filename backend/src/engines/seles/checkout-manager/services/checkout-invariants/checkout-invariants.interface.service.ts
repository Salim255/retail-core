import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutReservationAssignment } from '../../types/checkout-reservation-assignment.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';

/**
 * Checkout Invariants: the single place where Checkout Manager rules are
 * enforced, one method per rule. They are the cross-component checks:
 * each one asks the component that owns the knowledge (Sale State, Sale
 * Lifecycle Manager, Product State, Inventory) instead of repeating it.
 *
 * Request:
 * - the request is an object with a non-blank checkout id
 * - reservation assignments are a list of { saleItemId, reservationId },
 *   both non-blank, with no reservation id used twice
 * Sale:
 * - the sale is valid and OPEN (the Sale Lifecycle Manager decides)
 * - the sale has at least one item
 * - every sale item has exactly one reservation assignment (CS-09)
 * Checkout attempts:
 * - existing checkouts are a list of valid checkout states
 * - the checkout id is not used by another checkout
 * - the sale has no PREPARED checkout already
 * - no reservation id already belongs to another checkout
 * Product Catalog:
 * - products are a list with each product at most once
 * - the current product of every sale item is given, still sellable and
 *   still priced in the sale's currency
 * Inventory:
 * - stock states are a list with each position at most once
 * - the stock of every sale item at the sale's location is given
 * - its current available quantity covers the item's quantity
 *
 * Every validate method throws InvalidCheckoutError naming the violated
 * rule, except where noted.
 */
export abstract class CheckoutInvariantsService {
  /** The request is an object. */
  abstract validatePreparationRequest(
    request: CheckoutPreparationRequest,
  ): void;

  /** The checkout id is a non-blank string. */
  abstract validateCheckoutId(checkoutId: string): void;

  /** The reservation assignments are a list. */
  abstract validateReservationAssignmentList(
    assignments: readonly CheckoutReservationAssignment[],
  ): void;

  /** Object -> non-blank sale item id -> non-blank reservation id. */
  abstract validateReservationAssignment(
    assignment: CheckoutReservationAssignment,
  ): void;

  /** No reservation id is assigned twice. */
  abstract validateReservationIdsAreUnique(
    assignments: readonly CheckoutReservationAssignment[],
  ): void;

  /**
   * The sale is valid and can enter checkout (it is OPEN).
   * @throws InvalidSaleStateError if the sale is invalid.
   */
  abstract validateSaleIsOpen(sale: SaleState): void;

  /** The sale has at least one item. */
  abstract validateSaleHasItems(sale: SaleState): void;

  /** Every sale item has exactly one assignment, and nothing else does. */
  abstract validateEverySaleItemHasOneReservation(
    sale: SaleState,
    assignments: readonly CheckoutReservationAssignment[],
  ): void;

  /**
   * The existing checkouts are a list of valid checkout states.
   * @throws InvalidCheckoutStateError if one is invalid.
   */
  abstract validateCheckoutCollection(
    checkouts: readonly CheckoutState[],
  ): void;

  /** No existing checkout uses this checkout id (case-sensitive). */
  abstract validateCheckoutIdIsUnique(
    checkouts: readonly CheckoutState[],
    checkoutId: string,
  ): void;

  /** The sale has no PREPARED checkout. */
  abstract validateNoActiveCheckout(
    checkouts: readonly CheckoutState[],
    saleId: string,
  ): void;

  /** No reservation id already belongs to an existing checkout. */
  abstract validateReservationIdsAreNotInUse(
    checkouts: readonly CheckoutState[],
    assignments: readonly CheckoutReservationAssignment[],
  ): void;

  /** The products are a list with each product at most once. */
  abstract validateProductCollection(products: readonly ProductState[]): void;

  /** The current product of a sale item is given; returns it. */
  abstract validateProductIsProvided(
    products: readonly ProductState[],
    productId: string,
  ): ProductState;

  /**
   * The product is valid and sellable in its current status.
   * @throws InvalidProductStateError if the product is invalid.
   */
  abstract validateProductIsSellable(product: ProductState): void;

  /** The product is priced in the sale's currency. */
  abstract validateProductCurrency(
    sale: SaleState,
    product: ProductState,
  ): void;

  /** The stock states are a list with each position at most once. */
  abstract validateStockCollection(stocks: readonly StockState[]): void;

  /**
   * The valid stock of a product at a location is given; returns it.
   * @throws InvalidStockStateError if that stock state is invalid.
   */
  abstract validateStockIsProvided(
    stocks: readonly StockState[],
    productId: string,
    locationId: string,
  ): StockState;

  /** The available quantity covers the requested quantity. */
  abstract validateStockIsSufficient(stock: StockState, quantity: number): void;
}
