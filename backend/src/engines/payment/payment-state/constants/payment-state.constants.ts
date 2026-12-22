import { PaymentAmountErrorCode } from '../../payment-amount-validator/types/payment-amount-error-code.enum.js';
import { PaymentMethod } from '../types/payment-method.type.js';
import { PaymentState } from '../types/payment-state.type.js';
import { PaymentStateChanges } from '../types/payment-state-changes.type.js';
import { PaymentStateErrorCode } from '../types/payment-state-error-code.enum.js';
import { PaymentStatus } from '../types/payment-status.type.js';

export const PAYMENT_METHODS: readonly PaymentMethod[] = Object.freeze([
  'CASH',
  'CARD',
]);

export const PAYMENT_STATUSES: readonly PaymentStatus[] = Object.freeze([
  'PENDING',
  'PROCESSING',
  'UNCERTAIN',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
]);

/** Currencies payments can be taken in (PS-07). */
export const SUPPORTED_PAYMENT_CURRENCIES: readonly string[] = Object.freeze([
  'EUR',
]);

/** The values every new payment attempt starts with. */
export const INITIAL_PAYMENT_STATUS: PaymentStatus = 'PENDING';
export const DEFAULT_PAYMENT_CURRENCY = 'EUR';
export const INITIAL_CONFIRMED_AMOUNT = 0;

/** The only status in which money is confirmed (PS-17, PS-19). */
export const SUCCESSFUL_PAYMENT_STATUS: PaymentStatus = 'SUCCEEDED';

/** Final statuses: the record never changes again (PS-20). */
export const TERMINAL_PAYMENT_STATUSES: readonly PaymentStatus[] =
  Object.freeze(['SUCCEEDED', 'FAILED', 'CANCELLED']);

/** Payment methods that may return change (PS-15). */
export const CHANGE_GIVING_PAYMENT_METHODS: readonly PaymentMethod[] =
  Object.freeze(['CASH']);

/** The fields a transition may change (PaymentStateChanges). */
export const CHANGEABLE_PAYMENT_FIELDS: readonly (keyof PaymentStateChanges)[] =
  Object.freeze(['status', 'receivedAmount', 'appliedAmount', 'changeAmount']);

/** The permanent fields, and the rule a change to each would break. */
export const IMMUTABLE_PAYMENT_FIELDS: Readonly<
  Partial<Record<keyof PaymentState, PaymentStateErrorCode>>
> = Object.freeze({
  paymentId: PaymentStateErrorCode.PAYMENT_ID_CHANGE_NOT_ALLOWED,
  saleId: PaymentStateErrorCode.ASSOCIATION_CHANGE_NOT_ALLOWED,
  checkoutId: PaymentStateErrorCode.ASSOCIATION_CHANGE_NOT_ALLOWED,
  method: PaymentStateErrorCode.METHOD_CHANGE_NOT_ALLOWED,
  currency: PaymentStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED,
  requiredAmount: PaymentStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED,
});

export const PAYMENT_STATE_ERROR_MESSAGES: Readonly<
  Record<PaymentStateErrorCode, string>
> = Object.freeze({
  [PaymentStateErrorCode.INVALID_PAYMENT_STATE]:
    'Payment state must be an object',
  [PaymentStateErrorCode.INVALID_PAYMENT_ID]:
    'Payment id must be a non-blank string',
  [PaymentStateErrorCode.INVALID_SALE_ID]: 'Sale id must be a non-blank string',
  [PaymentStateErrorCode.INVALID_CHECKOUT_ID]:
    'Checkout id must be a non-blank string',
  [PaymentStateErrorCode.INVALID_PAYMENT_METHOD]: `Payment method must be one of ${PAYMENT_METHODS.join(', ')}`,
  [PaymentStateErrorCode.UNSUPPORTED_CURRENCY]: `Payment currency must be one of ${SUPPORTED_PAYMENT_CURRENCIES.join(', ')}`,
  [PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT]:
    'Required amount must be a positive safe integer of minor units',
  [PaymentStateErrorCode.INVALID_RECEIVED_AMOUNT]:
    'Received amount must be a non-negative safe integer of minor units',
  [PaymentStateErrorCode.INVALID_APPLIED_AMOUNT]:
    'Applied amount must be a non-negative safe integer of minor units',
  [PaymentStateErrorCode.INVALID_CHANGE_AMOUNT]:
    'Change amount must be a non-negative safe integer of minor units',
  [PaymentStateErrorCode.APPLIED_EXCEEDS_REQUIRED]:
    'Applied amount cannot exceed the required amount',
  [PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH]:
    'Received amount must equal applied amount plus change',
  [PaymentStateErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    'A card payment cannot return change',
  [PaymentStateErrorCode.INVALID_PAYMENT_STATUS]: `Payment status must be one of ${PAYMENT_STATUSES.join(', ')}`,
  [PaymentStateErrorCode.CARD_AMOUNT_MISMATCH]:
    'A successful card payment must receive exactly the required amount',
  [PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED]:
    'A successful payment must apply the entire required amount',
  [PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED]:
    'A payment that has not succeeded cannot have confirmed amounts',
  [PaymentStateErrorCode.INVALID_PAYMENT_CHANGES]:
    'Payment changes may only set status, received, applied and change amounts',
  [PaymentStateErrorCode.PAYMENT_ID_CHANGE_NOT_ALLOWED]:
    'The payment id cannot change',
  [PaymentStateErrorCode.ASSOCIATION_CHANGE_NOT_ALLOWED]:
    'The sale and checkout of a payment cannot change',
  [PaymentStateErrorCode.METHOD_CHANGE_NOT_ALLOWED]:
    'The payment method cannot change; start a new payment attempt instead',
  [PaymentStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED]:
    'The payment currency cannot change',
  [PaymentStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED]:
    'The required amount of a payment cannot change',
  [PaymentStateErrorCode.TERMINAL_PAYMENT_CHANGE_NOT_ALLOWED]:
    'A succeeded, failed or cancelled payment cannot change',
});

/**
 * How a Payment Amount Validator rule is reported by Payment State.
 * Field-level amount codes are reported per field before consistency is
 * checked, so they cannot reach this table; they fall back to
 * INVALID_PAYMENT_STATE.
 */
export const PAYMENT_AMOUNT_STATE_ERROR_CODES: Readonly<
  Record<PaymentAmountErrorCode, PaymentStateErrorCode>
> = Object.freeze({
  [PaymentAmountErrorCode.NON_NUMERIC_AMOUNT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.FRACTIONAL_AMOUNT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.UNSAFE_AMOUNT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.NEGATIVE_AMOUNT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT]:
    PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT,
  [PaymentAmountErrorCode.UNSUPPORTED_CURRENCY]:
    PaymentStateErrorCode.UNSUPPORTED_CURRENCY,
  [PaymentAmountErrorCode.MONETARY_OVERFLOW]:
    PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH]:
    PaymentStateErrorCode.CARD_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATE,
  [PaymentAmountErrorCode.INVALID_PAYMENT_METHOD]:
    PaymentStateErrorCode.INVALID_PAYMENT_METHOD,
  [PaymentAmountErrorCode.INVALID_PAYMENT_STATUS]:
    PaymentStateErrorCode.INVALID_PAYMENT_STATUS,
  [PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT]:
    PaymentStateErrorCode.APPLIED_EXCEEDS_REQUIRED,
  [PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS]:
    PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    PaymentStateErrorCode.CARD_CHANGE_NOT_ALLOWED,
  [PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT]:
    PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED,
  [PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED]:
    PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED,
});
