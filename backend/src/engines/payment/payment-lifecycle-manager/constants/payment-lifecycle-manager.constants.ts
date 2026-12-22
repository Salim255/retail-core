import { PaymentAmountErrorCode } from '../../payment-amount-validator/types/payment-amount-error-code.enum.js';
import { PaymentMethodOutcome } from '../../payment-method-handler/types/payment-method-outcome.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { CancelPaymentCommand } from '../types/cancel-payment-command.type.js';
import { MarkPaymentSucceededCommand } from '../types/mark-payment-succeeded-command.type.js';
import { PaymentLifecycleErrorCode } from '../types/payment-lifecycle-error-code.enum.js';

/**
 * The single authoritative payment lifecycle: exactly seven permitted
 * transitions. Same-status transitions are not listed, so they are
 * rejected; terminal statuses permit nothing.
 *
 *   PENDING     -> PROCESSING, CANCELLED
 *   PROCESSING  -> SUCCEEDED, FAILED, UNCERTAIN
 *   UNCERTAIN   -> SUCCEEDED, FAILED   (resolution; never CANCELLED)
 *   SUCCEEDED, FAILED, CANCELLED       terminal
 */
export const ALLOWED_PAYMENT_TRANSITIONS: Readonly<
  Record<PaymentStatus, readonly PaymentStatus[]>
> = Object.freeze({
  PENDING: Object.freeze<PaymentStatus[]>(['PROCESSING', 'CANCELLED']),
  PROCESSING: Object.freeze<PaymentStatus[]>([
    'SUCCEEDED',
    'FAILED',
    'UNCERTAIN',
  ]),
  UNCERTAIN: Object.freeze<PaymentStatus[]>(['SUCCEEDED', 'FAILED']),
  SUCCEEDED: Object.freeze<PaymentStatus[]>([]),
  FAILED: Object.freeze<PaymentStatus[]>([]),
  CANCELLED: Object.freeze<PaymentStatus[]>([]),
});

/** The status each lifecycle operation moves a payment to. */
export const PROCESSING_PAYMENT_STATUS: PaymentStatus = 'PROCESSING';
export const SUCCEEDED_PAYMENT_STATUS: PaymentStatus = 'SUCCEEDED';
export const FAILED_PAYMENT_STATUS: PaymentStatus = 'FAILED';
export const UNCERTAIN_PAYMENT_STATUS: PaymentStatus = 'UNCERTAIN';
export const CANCELLED_PAYMENT_STATUS: PaymentStatus = 'CANCELLED';

/** The execution outcome a result must report to reach each status. */
export const REQUIRED_RESULT_OUTCOMES: Readonly<
  Partial<Record<PaymentStatus, PaymentMethodOutcome>>
> = Object.freeze({
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  UNCERTAIN: 'UNCERTAIN',
});

/** Properties of the commands that carry only a payment id. */
export const PAYMENT_ID_COMMAND_FIELDS: readonly (keyof CancelPaymentCommand)[] =
  Object.freeze(['paymentId']);

/** Properties of the commands that carry an execution result. */
export const PAYMENT_RESULT_COMMAND_FIELDS: readonly (keyof MarkPaymentSucceededCommand)[] =
  Object.freeze(['paymentId', 'result']);

/**
 * How a Payment Amount Validator rule is reported for an execution
 * result. Codes that cannot arise for a result matching a valid payment
 * fall back to the nearest result code.
 */
export const RESULT_AMOUNT_LIFECYCLE_ERROR_CODES: Readonly<
  Record<PaymentAmountErrorCode, PaymentLifecycleErrorCode>
> = Object.freeze({
  [PaymentAmountErrorCode.NON_NUMERIC_AMOUNT]:
    PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT,
  [PaymentAmountErrorCode.FRACTIONAL_AMOUNT]:
    PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT,
  [PaymentAmountErrorCode.UNSAFE_AMOUNT]:
    PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT,
  [PaymentAmountErrorCode.NEGATIVE_AMOUNT]:
    PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT,
  [PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT]:
    PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.UNSUPPORTED_CURRENCY]:
    PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH,
  [PaymentAmountErrorCode.MONETARY_OVERFLOW]:
    PaymentLifecycleErrorCode.RECEIVED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT]:
    PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT]:
    PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT,
  [PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH]:
    PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH,
  [PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH]:
    PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT]:
    PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT,
  [PaymentAmountErrorCode.INVALID_PAYMENT_METHOD]:
    PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH,
  [PaymentAmountErrorCode.INVALID_PAYMENT_STATUS]:
    PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH,
  [PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT]:
    PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS]:
    PaymentLifecycleErrorCode.RECEIVED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    PaymentLifecycleErrorCode.CARD_CHANGE_NOT_ALLOWED,
  [PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT]:
    PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
  [PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED]:
    PaymentLifecycleErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED,
});

export const PAYMENT_LIFECYCLE_ERROR_MESSAGES: Readonly<
  Record<PaymentLifecycleErrorCode, string>
> = Object.freeze({
  [PaymentLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND]:
    'Payment lifecycle command must be an object',
  [PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY]:
    'The payment lifecycle command contains an unexpected property',
  [PaymentLifecycleErrorCode.INVALID_PAYMENT_ID]:
    'Payment id must be a non-blank string',
  [PaymentLifecycleErrorCode.PAYMENT_ID_MISMATCH]:
    'The command names a different payment',
  [PaymentLifecycleErrorCode.INVALID_TARGET_STATUS]:
    'Target status is not a known payment status',
  [PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED]:
    'The payment lifecycle does not permit this transition',
  [PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT]:
    'Execution result must be an object',
  [PaymentLifecycleErrorCode.RESULT_PAYMENT_MISMATCH]:
    'The execution result belongs to a different payment',
  [PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH]:
    'The execution result belongs to a different sale or checkout',
  [PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH]:
    'The execution result uses a different payment method',
  [PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH]:
    'The execution result requires a different amount',
  [PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH]:
    'The execution result uses a different currency',
  [PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH]:
    'The execution result reports a different outcome',
  [PaymentLifecycleErrorCode.UNEXPECTED_RESULT_REASON]:
    'A successful execution result has no failure reason',
  [PaymentLifecycleErrorCode.MISSING_RESULT_REASON]:
    'A failed or uncertain execution result must explain itself',
  [PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT]:
    'Execution result amounts must be non-negative whole numbers of cents',
  [PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH]:
    'A successful result must apply exactly the required amount',
  [PaymentLifecycleErrorCode.RECEIVED_AMOUNT_MISMATCH]:
    'The received amount must equal the applied amount plus change',
  [PaymentLifecycleErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    'A card payment cannot return change',
  [PaymentLifecycleErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED]:
    'A failed or uncertain result confirms no money',
});
