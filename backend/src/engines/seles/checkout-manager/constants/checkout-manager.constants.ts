import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';
import { CheckoutErrorCode } from '../types/checkout-error-code.enum.js';
import { CheckoutStateErrorCode } from '../types/checkout-state-error-code.enum.js';
import { CheckoutStatus } from '../types/checkout-status.type.js';
import { CheckoutPaymentCondition } from '../../../payment/payment-processor/types/checkout-payment-condition.type.js';
import { CheckoutClosingStatus } from '../types/checkout-closing-status.type.js';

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

/** Every payment condition the Payment Processor can assess. */
export const CHECKOUT_PAYMENT_CONDITIONS: readonly CheckoutPaymentCondition[] =
  Object.freeze(['NO_PAYMENT', 'UNRESOLVED', 'SATISFIED', 'NOT_REQUIRED']);

/**
 * Whether the payment condition permits closing the checkout: null when
 * it does, otherwise the reason it does not. This is payment eligibility
 * only; the checkout's own lifecycle and inventory rules still apply.
 *
 *   Condition     Complete  Abandon  Cancel
 *   NO_PAYMENT    no        yes      yes
 *   UNRESOLVED    no        no       no
 *   SATISFIED     yes       no       no
 *   NOT_REQUIRED  yes       yes      yes
 *
 * An unresolved payment must be settled (a PENDING one safely cancelled)
 * before the checkout ends. Collected money is never walked away from: if
 * fulfilment fails after a success, the payment stays SUCCEEDED and the
 * checkout is resolved without collecting again.
 */
export const CHECKOUT_PAYMENT_POLICY: Readonly<
  Record<
    CheckoutClosingStatus,
    Readonly<Record<CheckoutPaymentCondition, CheckoutErrorCode | null>>
  >
> = deepFreeze({
  COMPLETED: {
    NO_PAYMENT: CheckoutErrorCode.PAYMENT_NOT_SATISFIED,
    UNRESOLVED: CheckoutErrorCode.PAYMENT_UNRESOLVED,
    SATISFIED: null,
    NOT_REQUIRED: null,
  },
  ABANDONED: {
    NO_PAYMENT: null,
    UNRESOLVED: CheckoutErrorCode.PAYMENT_UNRESOLVED,
    SATISFIED: CheckoutErrorCode.PAYMENT_ALREADY_COLLECTED,
    NOT_REQUIRED: null,
  },
  CANCELLED: {
    NO_PAYMENT: null,
    UNRESOLVED: CheckoutErrorCode.PAYMENT_UNRESOLVED,
    SATISFIED: CheckoutErrorCode.PAYMENT_ALREADY_COLLECTED,
    NOT_REQUIRED: null,
  },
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
  [CheckoutErrorCode.CHECKOUT_NOT_PREPARED]:
    'Only a prepared checkout can be completed, abandoned or cancelled',
  [CheckoutErrorCode.CHECKOUT_SALE_MISMATCH]:
    'The checkout belongs to a different sale',
  [CheckoutErrorCode.SALE_NOT_PENDING_PAYMENT]:
    'The sale is not awaiting payment',
  [CheckoutErrorCode.INVALID_RESERVATION_COLLECTION]:
    'Reservations must be a list',
  [CheckoutErrorCode.DUPLICATE_RESERVATION]:
    'Each reservation must be given only once',
  [CheckoutErrorCode.RESERVATION_NOT_PROVIDED]:
    'Every reservation of the checkout must be given',
  [CheckoutErrorCode.RESERVATION_MISMATCH]:
    'A reservation does not match the checkout reference',
  [CheckoutErrorCode.RESERVATION_NOT_ACTIVE]:
    'A reservation of the checkout is no longer active',
  [CheckoutErrorCode.INVALID_PAYMENT_ASSESSMENT]:
    'The payment assessment must be an object',
  [CheckoutErrorCode.UNKNOWN_PAYMENT_CONDITION]:
    'The payment condition is not recognised',
  [CheckoutErrorCode.PAYMENT_CHECKOUT_MISMATCH]:
    'The payment assessment is for a different checkout',
  [CheckoutErrorCode.PAYMENT_SALE_MISMATCH]:
    'The payment assessment is for a different sale',
  [CheckoutErrorCode.PAYMENT_CURRENCY_MISMATCH]:
    'The payment assessment is in a different currency',
  [CheckoutErrorCode.PAYMENT_AMOUNT_MISMATCH]:
    'The payment assessment is for a different required amount',
  [CheckoutErrorCode.PAYMENT_NOT_SATISFIED]: 'The checkout has not been paid',
  [CheckoutErrorCode.PAYMENT_UNRESOLVED]:
    'The checkout has a payment whose outcome is not resolved yet',
  [CheckoutErrorCode.PAYMENT_ALREADY_COLLECTED]:
    'The checkout has already been paid and cannot be closed without it',
  [CheckoutErrorCode.CONFIRMED_AMOUNT_MISMATCH]:
    'The confirmed payment differs from the required amount',
});
