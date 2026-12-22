import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';
import { CheckoutErrorCode } from '../types/checkout-error-code.enum.js';
import { CheckoutStateErrorCode } from '../types/checkout-state-error-code.enum.js';
import { CheckoutStatus } from '../types/checkout-status.type.js';

export const CHECKOUT_STATUSES: readonly CheckoutStatus[] = Object.freeze([
  'PREPARED',
  'COMPLETED',
  'ABANDONED',
  'CANCELLED',
]);

/** Every checkout attempt starts PREPARED. */
export const INITIAL_CHECKOUT_STATUS: CheckoutStatus = 'PREPARED';

/** Statuses that still hold stock: a sale has at most one such checkout. */
export const ACTIVE_CHECKOUT_STATUSES: readonly CheckoutStatus[] =
  Object.freeze(['PREPARED']);

/**
 * Which checkout status may follow which (CS-13). Only PREPARED moves;
 * COMPLETED, ABANDONED and CANCELLED are terminal. An abandoned attempt
 * stays abandoned even though its sale returns to OPEN: checking out
 * again starts a new checkout.
 *
 *   PREPARED --> COMPLETED | ABANDONED | CANCELLED
 */
export const ALLOWED_CHECKOUT_STATUS_TRANSITIONS: Readonly<
  Record<CheckoutStatus, readonly CheckoutStatus[]>
> = deepFreeze({
  PREPARED: ['COMPLETED', 'ABANDONED', 'CANCELLED'] as CheckoutStatus[],
  COMPLETED: [] as CheckoutStatus[],
  ABANDONED: [] as CheckoutStatus[],
  CANCELLED: [] as CheckoutStatus[],
});

export const CHECKOUT_STATE_ERROR_MESSAGES: Readonly<
  Record<CheckoutStateErrorCode, string>
> = Object.freeze({
  [CheckoutStateErrorCode.INVALID_CHECKOUT_STATE]:
    'Checkout state must be an object',
  [CheckoutStateErrorCode.INVALID_CHECKOUT_ID]:
    'Checkout id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_SALE_ID]:
    'Checkout sale id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_LOCATION_ID]:
    'Checkout location id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_CURRENCY]:
    'Checkout currency must be a 3-letter ISO 4217 code, e.g. EUR',
  [CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT]:
    'Required amount must be a non-negative safe integer of minor units',
  [CheckoutStateErrorCode.INVALID_CHECKOUT_STATUS]: `Checkout status must be one of ${CHECKOUT_STATUSES.join(', ')}`,
  [CheckoutStateErrorCode.RESERVATIONS_REQUIRED]:
    'A checkout must reference at least one reservation',
  [CheckoutStateErrorCode.INVALID_RESERVATION]:
    'Each checkout reservation must be an object',
  [CheckoutStateErrorCode.INVALID_RESERVATION_ID]:
    'Checkout reservation id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_RESERVATION_SALE_ITEM_ID]:
    'Checkout reservation sale item id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_RESERVATION_PRODUCT_ID]:
    'Checkout reservation product id must be a non-blank string',
  [CheckoutStateErrorCode.INVALID_RESERVATION_QUANTITY]:
    'Checkout reservation quantity must be a positive safe integer',
  [CheckoutStateErrorCode.RESERVATION_LOCATION_MISMATCH]:
    'Every reservation must be at the checkout location',
  [CheckoutStateErrorCode.DUPLICATE_RESERVATION_ID]:
    'Reservation ids must be unique within a checkout',
  [CheckoutStateErrorCode.DUPLICATE_RESERVATION_SALE_ITEM]:
    'Each sale item has exactly one reservation in a checkout',
  [CheckoutStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED]:
    'The currency of a checkout cannot change',
  [CheckoutStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED]:
    'The required amount of a checkout cannot change',
  [CheckoutStateErrorCode.RESERVATIONS_CHANGE_NOT_ALLOWED]:
    'The reservations of a checkout cannot change',
  [CheckoutStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED]:
    'This checkout status change is not allowed',
});

export const CHECKOUT_ERROR_MESSAGES: Readonly<
  Record<CheckoutErrorCode, string>
> = Object.freeze({
  [CheckoutErrorCode.INVALID_CHECKOUT_REQUEST]:
    'Checkout request must be an object',
  [CheckoutErrorCode.INVALID_CHECKOUT_ID]:
    'Checkout id must be a non-blank string',
  [CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENTS]:
    'Reservation assignments must be a list',
  [CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENT]:
    'Each reservation assignment must be an object',
  [CheckoutErrorCode.INVALID_SALE_ITEM_ID]:
    'Assignment sale item id must be a non-blank string',
  [CheckoutErrorCode.INVALID_RESERVATION_ID]:
    'Assignment reservation id must be a non-blank string',
  [CheckoutErrorCode.DUPLICATE_RESERVATION_ID]:
    'Each sale item needs its own reservation id',
  [CheckoutErrorCode.SALE_NOT_OPEN]: 'Only an open sale can enter checkout',
  [CheckoutErrorCode.SALE_HAS_NO_ITEMS]:
    'A sale needs at least one item before checkout',
  [CheckoutErrorCode.UNKNOWN_SALE_ITEM]:
    'A reservation is assigned to an item that is not in the sale',
  [CheckoutErrorCode.DUPLICATE_SALE_ITEM_RESERVATION]:
    'A sale item is assigned more than one reservation',
  [CheckoutErrorCode.MISSING_SALE_ITEM_RESERVATION]:
    'Every sale item needs a reservation',
  [CheckoutErrorCode.INVALID_CHECKOUT_COLLECTION]:
    'Existing checkouts must be a list',
  [CheckoutErrorCode.DUPLICATE_CHECKOUT_ID]: 'This checkout id is already used',
  [CheckoutErrorCode.ACTIVE_CHECKOUT_EXISTS]:
    'The sale already has a prepared checkout',
  [CheckoutErrorCode.RESERVATION_ID_IN_USE]:
    'This reservation id already belongs to another checkout',
  [CheckoutErrorCode.INVALID_PRODUCT_COLLECTION]: 'Products must be a list',
  [CheckoutErrorCode.DUPLICATE_PRODUCT]: 'Each product must be given only once',
  [CheckoutErrorCode.PRODUCT_NOT_PROVIDED]:
    'The current product of every sale item must be given',
  [CheckoutErrorCode.PRODUCT_NOT_SELLABLE]:
    'A product in the sale can no longer be sold',
  [CheckoutErrorCode.CURRENCY_MISMATCH]:
    'A product is no longer priced in the sale currency',
  [CheckoutErrorCode.INVALID_STOCK_COLLECTION]: 'Stock states must be a list',
  [CheckoutErrorCode.DUPLICATE_STOCK]:
    'Each stock position must be given only once',
  [CheckoutErrorCode.STOCK_NOT_PROVIDED]:
    'The stock of every sale item at the sale location must be given',
  [CheckoutErrorCode.INSUFFICIENT_STOCK]:
    'Not enough available stock for a sale item',
});
