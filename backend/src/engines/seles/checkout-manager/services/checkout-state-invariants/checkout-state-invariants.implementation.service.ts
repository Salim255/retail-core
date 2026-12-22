import { CURRENCY_PATTERN } from '../../../sale-state/constants/sale-state.constants.js';
import { InvalidCheckoutStateError } from '../../errors/checkout-manager.errors.js';
import { CheckoutReservation } from '../../types/checkout-reservation.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import {
  isCheckoutStatus,
  isNonBlankString,
  isNonNegativeSafeInteger,
  isPositiveWholeNumber,
} from '../../utils/checkout-manager.utils.js';
import { CheckoutStateInvariantsService } from './checkout-state-invariants.interface.service.js';

export class CheckoutStateInvariantsServiceImpl extends CheckoutStateInvariantsService {
  validateCheckoutState(state: CheckoutState): void {
    this.assertStructure(state);
    this.assertReservations(state.reservations, state.locationId);
  }

  /**
   * Object -> checkoutId -> saleId -> locationId -> currency -> required
   * amount -> status -> reservations list.
   */
  private assertStructure(state: CheckoutState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(CheckoutStateErrorCode.INVALID_CHECKOUT_STATE);
    }
    if (!isNonBlankString(state.checkoutId)) {
      this.fail(CheckoutStateErrorCode.INVALID_CHECKOUT_ID);
    }
    if (!isNonBlankString(state.saleId)) {
      this.fail(CheckoutStateErrorCode.INVALID_SALE_ID);
    }
    if (!isNonBlankString(state.locationId)) {
      this.fail(CheckoutStateErrorCode.INVALID_LOCATION_ID);
    }
    if (
      typeof state.currency !== 'string' ||
      !CURRENCY_PATTERN.test(state.currency)
    ) {
      this.fail(CheckoutStateErrorCode.INVALID_CURRENCY);
    }
    if (!isNonNegativeSafeInteger(state.requiredAmount)) {
      this.fail(CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT);
    }
    if (!isCheckoutStatus(state.status)) {
      this.fail(CheckoutStateErrorCode.INVALID_CHECKOUT_STATUS);
    }
    if (!Array.isArray(state.reservations) || state.reservations.length === 0) {
      this.fail(CheckoutStateErrorCode.RESERVATIONS_REQUIRED);
    }
  }

  /**
   * Each reference in order: object -> reservation id -> sale item ->
   * product -> quantity -> location; then no repeated reservation id or
   * sale item.
   */
  private assertReservations(
    reservations: readonly CheckoutReservation[],
    locationId: string,
  ): void {
    const seenReservationIds = new Set<string>();
    const seenSaleItemIds = new Set<string>();
    for (const reservation of reservations) {
      if (typeof reservation !== 'object' || reservation === null) {
        this.fail(CheckoutStateErrorCode.INVALID_RESERVATION);
      }
      if (!isNonBlankString(reservation.reservationId)) {
        this.fail(CheckoutStateErrorCode.INVALID_RESERVATION_ID);
      }
      if (!isNonBlankString(reservation.saleItemId)) {
        this.fail(CheckoutStateErrorCode.INVALID_RESERVATION_SALE_ITEM_ID);
      }
      if (!isNonBlankString(reservation.productId)) {
        this.fail(CheckoutStateErrorCode.INVALID_RESERVATION_PRODUCT_ID);
      }
      if (!isPositiveWholeNumber(reservation.quantity)) {
        this.fail(CheckoutStateErrorCode.INVALID_RESERVATION_QUANTITY);
      }
      if (reservation.locationId !== locationId) {
        this.fail(CheckoutStateErrorCode.RESERVATION_LOCATION_MISMATCH);
      }
      if (seenReservationIds.has(reservation.reservationId)) {
        this.fail(CheckoutStateErrorCode.DUPLICATE_RESERVATION_ID);
      }
      if (seenSaleItemIds.has(reservation.saleItemId)) {
        this.fail(CheckoutStateErrorCode.DUPLICATE_RESERVATION_SALE_ITEM);
      }
      seenReservationIds.add(reservation.reservationId);
      seenSaleItemIds.add(reservation.saleItemId);
    }
  }

  private fail(code: CheckoutStateErrorCode): never {
    throw new InvalidCheckoutStateError(code);
  }
}
