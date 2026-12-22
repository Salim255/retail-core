import { SUPPORTED_PAYMENT_CURRENCIES } from '../../payment-state/constants/payment-state.constants.js';
import { PaymentAmountErrorCode } from '../types/payment-amount-error-code.enum.js';

/** A proposed tender that covers the obligation leaves nothing outstanding. */
export const NO_OUTSTANDING_AMOUNT = 0;

/** Card payments never return change (invariant 04). */
export const CARD_CHANGE_AMOUNT = 0;

/** Non-successful payments confirm no money (invariant 05). */
export const UNCONFIRMED_AMOUNT = 0;

export const PAYMENT_AMOUNT_ERROR_MESSAGES: Readonly<
  Record<PaymentAmountErrorCode, string>
> = Object.freeze({
  [PaymentAmountErrorCode.NON_NUMERIC_AMOUNT]:
    'A monetary amount must be a finite number',
  [PaymentAmountErrorCode.FRACTIONAL_AMOUNT]:
    'A monetary amount must be a whole number of cents',
  [PaymentAmountErrorCode.UNSAFE_AMOUNT]:
    'A monetary amount must be within the safe integer range',
  [PaymentAmountErrorCode.NEGATIVE_AMOUNT]:
    'A monetary amount cannot be negative',
  [PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT]:
    'A required payment amount must be greater than zero',
  [PaymentAmountErrorCode.UNSUPPORTED_CURRENCY]: `Currency must be one of ${SUPPORTED_PAYMENT_CURRENCIES.join(', ')}`,
  [PaymentAmountErrorCode.MONETARY_OVERFLOW]:
    'The monetary calculation exceeds the safe integer range',
  [PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT]:
    'The amount provided does not cover the required amount',
  [PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT]:
    'Card amount validation input must be an object',
  [PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH]:
    'The charged currency differs from the required currency',
  [PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH]:
    'The charged amount differs from the required amount',
  [PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT]:
    'Payment amount consistency input must be an object',
  [PaymentAmountErrorCode.INVALID_PAYMENT_METHOD]:
    'Payment method must be CASH or CARD',
  [PaymentAmountErrorCode.INVALID_PAYMENT_STATUS]:
    'Payment status is not a known payment status',
  [PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT]:
    'The applied amount cannot exceed the required amount',
  [PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS]:
    'The received amount must equal the applied amount plus change',
  [PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    'A card payment cannot return change',
  [PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT]:
    'A successful payment must apply the full required amount',
  [PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED]:
    'A payment that has not succeeded confirms no money',
});
