import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { CardExecutionOutcome } from '../types/card-execution-outcome.type.js';
import { CardPaymentCommand } from '../types/card-payment-command.type.js';
import { CashExecutionOutcome } from '../types/cash-execution-outcome.type.js';
import { CashPaymentCommand } from '../types/cash-payment-command.type.js';
import { PaymentMethodHandlerErrorCode } from '../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodInput } from '../types/payment-method-input.type.js';
import { PaymentMethodOutcome } from '../types/payment-method-outcome.type.js';

export const PAYMENT_METHOD_OUTCOMES: readonly PaymentMethodOutcome[] =
  Object.freeze(['SUCCEEDED', 'FAILED', 'UNCERTAIN']);

export const SUCCESSFUL_PAYMENT_METHOD_OUTCOME: PaymentMethodOutcome =
  'SUCCEEDED';

/** A payment is executed only once it is PROCESSING (CASH-04, CARD-04). */
export const EXECUTABLE_PAYMENT_STATUS: PaymentStatus = 'PROCESSING';

/** The only methods the handler can execute; anything else is rejected. */
export const HANDLED_PAYMENT_METHODS: readonly PaymentMethod[] = Object.freeze([
  'CASH',
  'CARD',
]);

/** Card payments never return change (CARD-08, PMH-09). */
export const CARD_CHANGE_AMOUNT = 0;

/** FAILED and UNCERTAIN results confirm no money (PMH-10). */
export const UNCONFIRMED_AMOUNT = 0;

export const PAYMENT_METHOD_INPUT_FIELDS: readonly (keyof PaymentMethodInput)[] =
  Object.freeze(['method', 'command', 'evidence']);

export const CASH_PAYMENT_COMMAND_FIELDS: readonly (keyof CashPaymentCommand)[] =
  Object.freeze(['paymentId', 'tenderedAmount']);

export const CARD_PAYMENT_COMMAND_FIELDS: readonly (keyof CardPaymentCommand)[] =
  Object.freeze(['paymentId']);

/** The properties each cash evidence outcome carries. */
export const CASH_EVIDENCE_FIELDS: Readonly<
  Record<CashExecutionOutcome, readonly string[]>
> = Object.freeze({
  COMPLETED: Object.freeze([
    'paymentId',
    'outcome',
    'receivedAmount',
    'returnedChange',
  ]),
  NOT_COLLECTED: Object.freeze(['paymentId', 'outcome']),
  UNKNOWN: Object.freeze(['paymentId', 'outcome']),
});

/** The properties each card evidence outcome carries. */
export const CARD_EVIDENCE_FIELDS: Readonly<
  Record<CardExecutionOutcome, readonly string[]>
> = Object.freeze({
  APPROVED: Object.freeze([
    'paymentId',
    'outcome',
    'chargedAmount',
    'currency',
  ]),
  DECLINED: Object.freeze(['paymentId', 'outcome', 'reason']),
  UNKNOWN: Object.freeze(['paymentId', 'outcome', 'reason']),
});

export const PAYMENT_METHOD_HANDLER_ERROR_MESSAGES: Readonly<
  Record<PaymentMethodHandlerErrorCode, string>
> = Object.freeze({
  [PaymentMethodHandlerErrorCode.INVALID_PAYMENT_METHOD_INPUT]:
    'Payment method input must be an object',
  [PaymentMethodHandlerErrorCode.UNEXPECTED_INPUT_PROPERTY]: `Payment method input may only contain ${PAYMENT_METHOD_INPUT_FIELDS.join(', ')}`,
  [PaymentMethodHandlerErrorCode.UNSUPPORTED_PAYMENT_METHOD]:
    'Payment method must be CASH or CARD',
  [PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH]:
    'The payment uses a different payment method',
  [PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING]:
    'Only a PROCESSING payment can be executed',
  [PaymentMethodHandlerErrorCode.INVALID_PAYMENT_COMMAND]:
    'Payment command must be an object',
  [PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY]:
    'The payment command contains an unexpected property',
  [PaymentMethodHandlerErrorCode.INVALID_PAYMENT_ID]:
    'Payment id must be a non-blank string',
  [PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH]:
    'The command names a different payment',
  [PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT]:
    'Tendered amount must be a positive whole number of cents',
  [PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT]:
    'Tendered amount does not cover the required amount',
  [PaymentMethodHandlerErrorCode.INVALID_EXECUTION_EVIDENCE]:
    'Execution evidence must be an object',
  [PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME]:
    'Execution evidence reports an unknown outcome',
  [PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY]:
    'Execution evidence contains an unexpected property',
  [PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH]:
    'Execution evidence belongs to a different payment and needs resolution',
  [PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT]:
    'Evidence amounts must be non-negative whole numbers of cents',
  [PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_CURRENCY]:
    'Evidence currency must be a non-blank string',
  [PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_REASON]:
    'Evidence reason must be a non-blank string',
  [PaymentMethodHandlerErrorCode.RESULT_PAYMENT_MISMATCH]:
    'The result does not preserve the payment identity, method, amount or currency',
  [PaymentMethodHandlerErrorCode.INVALID_RESULT_OUTCOME]:
    'Result outcome must be SUCCEEDED, FAILED or UNCERTAIN',
  [PaymentMethodHandlerErrorCode.INVALID_RESULT_AMOUNT]:
    'Result amounts must be non-negative whole numbers of cents',
  [PaymentMethodHandlerErrorCode.INCONSISTENT_RESULT_AMOUNTS]:
    'A successful result must apply the required amount and receive applied plus change',
  [PaymentMethodHandlerErrorCode.CARD_CHANGE_NOT_ALLOWED]:
    'A card payment never returns change',
  [PaymentMethodHandlerErrorCode.UNCONFIRMED_RESULT_AMOUNT]:
    'A failed or uncertain result confirms no money',
  [PaymentMethodHandlerErrorCode.INVALID_RESULT_REASON]:
    'A successful result has no reason; any other needs one',
});
