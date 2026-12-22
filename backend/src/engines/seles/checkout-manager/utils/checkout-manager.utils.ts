import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';
import {
  ACTIVE_CHECKOUT_STATUSES,
  CHECKOUT_STATUSES,
} from '../constants/checkout-manager.constants.js';
import { CheckoutReservation } from '../types/checkout-reservation.type.js';
import { CheckoutReservationAssignment } from '../types/checkout-reservation-assignment.type.js';
import { CheckoutState } from '../types/checkout-state.type.js';
import { CheckoutStatus } from '../types/checkout-status.type.js';

export {
  isNonBlankString,
  isPositiveWholeNumber,
  toMinorUnits,
} from '../../sale-state/utils/sale-state.utils.js';

export function isCheckoutStatus(value: unknown): value is CheckoutStatus {
  return CHECKOUT_STATUSES.includes(value as CheckoutStatus);
}

export function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

/** True if some value appears more than once. */
export function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

/** True if the checkout still holds stock for the given sale. */
export function isActiveCheckoutFor(
  checkout: CheckoutState,
  saleId: string,
): boolean {
  return (
    checkout.saleId === saleId &&
    ACTIVE_CHECKOUT_STATUSES.includes(checkout.status)
  );
}

export function findProductById(
  products: readonly ProductState[],
  productId: string,
): ProductState | null {
  return products.find((product) => product?.productId === productId) ?? null;
}

export function findStockFor(
  stocks: readonly StockState[],
  productId: string,
  locationId: string,
): StockState | null {
  return (
    stocks.find(
      (stock) =>
        stock?.productId === productId && stock.locationId === locationId,
    ) ?? null
  );
}

export function findReservationById(
  reservations: readonly Reservation[],
  reservationId: string,
): Reservation | null {
  return (
    reservations.find(
      (reservation) => reservation?.reservationId === reservationId,
    ) ?? null
  );
}

/** True if the Inventory reservation is the one the checkout refers to. */
export function matchesCheckoutReservation(
  reservation: Reservation,
  reference: CheckoutReservation,
): boolean {
  return (
    reservation.reservationId === reference.reservationId &&
    reservation.productId === reference.productId &&
    reservation.locationId === reference.locationId &&
    reservation.quantity === reference.quantity
  );
}

/** The reservation id assigned to a sale item (validated to exist first). */
export function findAssignedReservationId(
  assignments: readonly CheckoutReservationAssignment[],
  saleItemId: string,
): string {
  const assignment = assignments.find(
    (entry) => entry.saleItemId === saleItemId,
  );
  return assignment?.reservationId ?? '';
}

/** The checkout's reference to the reservation of one sale item. */
export function buildCheckoutReservation(
  item: SaleItemState,
  reservationId: string,
  locationId: string,
): CheckoutReservation {
  return {
    reservationId,
    saleItemId: item.saleItemId,
    productId: item.productId,
    locationId,
    quantity: item.quantity,
  };
}

const CHECKOUT_RESERVATION_FIELDS: readonly (keyof CheckoutReservation)[] =
  Object.freeze([
    'reservationId',
    'saleItemId',
    'productId',
    'locationId',
    'quantity',
  ]);

/** A plain copy of a reservation reference, keeping only its fields. */
export function copyCheckoutReservation(
  reservation: CheckoutReservation,
): CheckoutReservation {
  return {
    reservationId: reservation.reservationId,
    saleItemId: reservation.saleItemId,
    productId: reservation.productId,
    locationId: reservation.locationId,
    quantity: reservation.quantity,
  };
}

/** True if both lists hold the same references, in the same order. */
export function areCheckoutReservationsEqual(
  left: readonly CheckoutReservation[],
  right: readonly CheckoutReservation[],
): boolean {
  return (
    left.length === right.length &&
    left.every((reservation, index) =>
      CHECKOUT_RESERVATION_FIELDS.every(
        (field) => reservation[field] === right[index][field],
      ),
    )
  );
}

/** A frozen copy of the references, each reference frozen too. */
export function freezeCheckoutReservations(
  reservations: readonly CheckoutReservation[],
): readonly CheckoutReservation[] {
  return deepFreeze(reservations.map(copyCheckoutReservation));
}
