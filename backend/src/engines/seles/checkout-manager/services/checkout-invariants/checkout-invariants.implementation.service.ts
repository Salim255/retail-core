import { ReservationStatus } from '../../../../inventory/inventory-reservation/types/reservation-status.enum.js';
import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { InventoryAvailabilityService } from '../../../../inventory/inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateService } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductStateService } from '../../../../product-catalog/product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleLifecycleManagerService } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import {
  ACTIVE_CHECKOUT_STATUSES,
  CHECKOUT_PAYMENT_CONDITIONS,
  CHECKOUT_PAYMENT_POLICY,
} from '../../constants/checkout-manager.constants.js';
import { InvalidCheckoutError } from '../../errors/checkout-manager.errors.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutReservationAssignment } from '../../types/checkout-reservation-assignment.type.js';
import { CheckoutReservation } from '../../types/checkout-reservation.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutClosingStatus } from '../../types/checkout-closing-status.type.js';
import {
  findProductById,
  findReservationById,
  findStockFor,
  hasDuplicates,
  isActiveCheckoutFor,
  isNonBlankString,
  matchesCheckoutReservation,
} from '../../utils/checkout-manager.utils.js';
import { CheckoutStateInvariantsService } from '../checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutInvariantsService } from './checkout-invariants.interface.service.js';

export class CheckoutInvariantsServiceImpl extends CheckoutInvariantsService {
  constructor(
    private readonly saleLifecycle: SaleLifecycleManagerService,
    private readonly checkoutStateInvariants: CheckoutStateInvariantsService,
    private readonly productState: ProductStateService,
    private readonly stockState: InventoryStockStateService,
    private readonly availability: InventoryAvailabilityService,
  ) {
    super();
  }

  validatePreparationRequest(request: CheckoutPreparationRequest): void {
    if (typeof request !== 'object' || request === null) {
      this.fail(CheckoutErrorCode.INVALID_CHECKOUT_REQUEST);
    }
  }

  validateCheckoutId(checkoutId: string): void {
    if (!isNonBlankString(checkoutId)) {
      this.fail(CheckoutErrorCode.INVALID_CHECKOUT_ID);
    }
  }

  validateReservationAssignmentList(
    assignments: readonly CheckoutReservationAssignment[],
  ): void {
    if (!Array.isArray(assignments)) {
      this.fail(CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENTS);
    }
  }

  validateReservationAssignment(
    assignment: CheckoutReservationAssignment,
  ): void {
    if (typeof assignment !== 'object' || assignment === null) {
      this.fail(CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENT);
    }
    if (!isNonBlankString(assignment.saleItemId)) {
      this.fail(CheckoutErrorCode.INVALID_SALE_ITEM_ID);
    }
    if (!isNonBlankString(assignment.reservationId)) {
      this.fail(CheckoutErrorCode.INVALID_RESERVATION_ID);
    }
  }

  validateReservationIdsAreUnique(
    assignments: readonly CheckoutReservationAssignment[],
  ): void {
    if (hasDuplicates(assignments.map((entry) => entry.reservationId))) {
      this.fail(CheckoutErrorCode.DUPLICATE_RESERVATION_ID);
    }
  }

  validateSaleIsOpen(sale: SaleState): void {
    if (!this.saleLifecycle.canTransitionTo(sale, 'PENDING_PAYMENT')) {
      this.fail(CheckoutErrorCode.SALE_NOT_OPEN);
    }
  }

  validateSaleHasItems(sale: SaleState): void {
    if (sale.items.length === 0) {
      this.fail(CheckoutErrorCode.SALE_HAS_NO_ITEMS);
    }
  }

  validateEverySaleItemHasOneReservation(
    sale: SaleState,
    assignments: readonly CheckoutReservationAssignment[],
  ): void {
    const saleItemIds = new Set(sale.items.map((item) => item.saleItemId));
    const assigned = assignments.map((entry) => entry.saleItemId);
    if (assigned.some((saleItemId) => !saleItemIds.has(saleItemId))) {
      this.fail(CheckoutErrorCode.UNKNOWN_SALE_ITEM);
    }
    if (hasDuplicates(assigned)) {
      this.fail(CheckoutErrorCode.DUPLICATE_SALE_ITEM_RESERVATION);
    }
    if (assigned.length !== saleItemIds.size) {
      this.fail(CheckoutErrorCode.MISSING_SALE_ITEM_RESERVATION);
    }
  }

  validateCheckoutCollection(checkouts: readonly CheckoutState[]): void {
    if (!Array.isArray(checkouts)) {
      this.fail(CheckoutErrorCode.INVALID_CHECKOUT_COLLECTION);
    }
    for (const checkout of checkouts) {
      this.checkoutStateInvariants.validateCheckoutState(checkout);
    }
  }

  validateCheckoutIdIsUnique(
    checkouts: readonly CheckoutState[],
    checkoutId: string,
  ): void {
    if (checkouts.some((checkout) => checkout.checkoutId === checkoutId)) {
      this.fail(CheckoutErrorCode.DUPLICATE_CHECKOUT_ID);
    }
  }

  validateNoActiveCheckout(
    checkouts: readonly CheckoutState[],
    saleId: string,
  ): void {
    if (checkouts.some((checkout) => isActiveCheckoutFor(checkout, saleId))) {
      this.fail(CheckoutErrorCode.ACTIVE_CHECKOUT_EXISTS);
    }
  }

  validateReservationIdsAreNotInUse(
    checkouts: readonly CheckoutState[],
    assignments: readonly CheckoutReservationAssignment[],
  ): void {
    const inUse = new Set(
      checkouts.flatMap((checkout) =>
        checkout.reservations.map((reservation) => reservation.reservationId),
      ),
    );
    if (assignments.some((entry) => inUse.has(entry.reservationId))) {
      this.fail(CheckoutErrorCode.RESERVATION_ID_IN_USE);
    }
  }

  validateProductCollection(products: readonly ProductState[]): void {
    if (!Array.isArray(products)) {
      this.fail(CheckoutErrorCode.INVALID_PRODUCT_COLLECTION);
    }
    if (hasDuplicates(products.map((product) => product?.productId))) {
      this.fail(CheckoutErrorCode.DUPLICATE_PRODUCT);
    }
  }

  validateProductIsProvided(
    products: readonly ProductState[],
    productId: string,
  ): ProductState {
    const product = findProductById(products, productId);
    if (product === null) {
      this.fail(CheckoutErrorCode.PRODUCT_NOT_PROVIDED);
    }
    return product;
  }

  validateProductIsSellable(product: ProductState): void {
    this.productState.validateProductState(product);
    if (!this.productState.canSellProduct(product)) {
      this.fail(CheckoutErrorCode.PRODUCT_NOT_SELLABLE);
    }
  }

  validateProductCurrency(sale: SaleState, product: ProductState): void {
    if (product.currency !== sale.currency) {
      this.fail(CheckoutErrorCode.CURRENCY_MISMATCH);
    }
  }

  validateStockCollection(stocks: readonly StockState[]): void {
    if (!Array.isArray(stocks)) {
      this.fail(CheckoutErrorCode.INVALID_STOCK_COLLECTION);
    }
    const positions = stocks.map((stock) =>
      JSON.stringify([stock?.productId, stock?.locationId]),
    );
    if (hasDuplicates(positions)) {
      this.fail(CheckoutErrorCode.DUPLICATE_STOCK);
    }
  }

  validateStockIsProvided(
    stocks: readonly StockState[],
    productId: string,
    locationId: string,
  ): StockState {
    const stock = findStockFor(stocks, productId, locationId);
    if (stock === null) {
      this.fail(CheckoutErrorCode.STOCK_NOT_PROVIDED);
    }
    this.stockState.validateStockState(stock);
    return stock;
  }

  validateStockIsSufficient(stock: StockState, quantity: number): void {
    if (!this.availability.hasSufficientStock(stock, quantity)) {
      this.fail(CheckoutErrorCode.INSUFFICIENT_STOCK);
    }
  }

  validateCheckoutIsPrepared(checkout: CheckoutState): void {
    this.checkoutStateInvariants.validateCheckoutState(checkout);
    if (!ACTIVE_CHECKOUT_STATUSES.includes(checkout.status)) {
      this.fail(CheckoutErrorCode.CHECKOUT_NOT_PREPARED);
    }
  }

  validateCheckoutBelongsToSale(
    sale: SaleState,
    checkout: CheckoutState,
  ): void {
    if (
      checkout.saleId !== sale.saleId ||
      checkout.locationId !== sale.locationId ||
      checkout.currency !== sale.currency
    ) {
      this.fail(CheckoutErrorCode.CHECKOUT_SALE_MISMATCH);
    }
  }

  /** Only a PENDING_PAYMENT sale may be completed, so the lifecycle answers. */
  validateSaleIsPendingPayment(sale: SaleState): void {
    if (!this.saleLifecycle.canTransitionTo(sale, 'COMPLETED')) {
      this.fail(CheckoutErrorCode.SALE_NOT_PENDING_PAYMENT);
    }
  }

  validateReservationCollection(reservations: readonly Reservation[]): void {
    if (!Array.isArray(reservations)) {
      this.fail(CheckoutErrorCode.INVALID_RESERVATION_COLLECTION);
    }
    if (hasDuplicates(reservations.map((entry) => entry?.reservationId))) {
      this.fail(CheckoutErrorCode.DUPLICATE_RESERVATION);
    }
  }

  validateReservationIsProvided(
    reservations: readonly Reservation[],
    reference: CheckoutReservation,
  ): Reservation {
    const reservation = findReservationById(
      reservations,
      reference.reservationId,
    );
    if (reservation === null) {
      this.fail(CheckoutErrorCode.RESERVATION_NOT_PROVIDED);
    }
    return reservation;
  }

  validateReservationMatchesReference(
    reservation: Reservation,
    reference: CheckoutReservation,
  ): void {
    if (!matchesCheckoutReservation(reservation, reference)) {
      this.fail(CheckoutErrorCode.RESERVATION_MISMATCH);
    }
  }

  validateReservationIsActive(reservation: Reservation): void {
    if (reservation.status !== ReservationStatus.ACTIVE) {
      this.fail(CheckoutErrorCode.RESERVATION_NOT_ACTIVE);
    }
  }

  validatePaymentAssessment(payment: CheckoutPaymentAssessment): void {
    if (typeof payment !== 'object' || payment === null) {
      this.fail(CheckoutErrorCode.INVALID_PAYMENT_ASSESSMENT);
    }
  }

  validatePaymentCondition(payment: CheckoutPaymentAssessment): void {
    if (!CHECKOUT_PAYMENT_CONDITIONS.includes(payment.condition)) {
      this.fail(CheckoutErrorCode.UNKNOWN_PAYMENT_CONDITION);
    }
  }

  validatePaymentIsForCheckout(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
  ): void {
    if (payment.checkoutId !== checkout.checkoutId) {
      this.fail(CheckoutErrorCode.PAYMENT_CHECKOUT_MISMATCH);
    }
  }

  validatePaymentIsForSale(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
  ): void {
    if (payment.saleId !== checkout.saleId) {
      this.fail(CheckoutErrorCode.PAYMENT_SALE_MISMATCH);
    }
  }

  validatePaymentCurrency(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
  ): void {
    if (payment.currency !== checkout.currency) {
      this.fail(CheckoutErrorCode.PAYMENT_CURRENCY_MISMATCH);
    }
  }

  validatePaymentAmount(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
  ): void {
    if (payment.requiredAmount !== checkout.requiredAmount) {
      this.fail(CheckoutErrorCode.PAYMENT_AMOUNT_MISMATCH);
    }
  }

  validatePaymentConditionAllows(
    payment: CheckoutPaymentAssessment,
    status: CheckoutClosingStatus,
  ): void {
    const rejection = CHECKOUT_PAYMENT_POLICY[status][payment.condition];
    if (rejection !== null) {
      this.fail(rejection);
    }
  }

  validateConfirmedPaymentAmount(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
  ): void {
    if (payment.confirmedAppliedAmount !== checkout.requiredAmount) {
      this.fail(CheckoutErrorCode.CONFIRMED_AMOUNT_MISMATCH);
    }
  }

  private fail(code: CheckoutErrorCode): never {
    throw new InvalidCheckoutError(code);
  }
}
