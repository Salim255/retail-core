import { PaymentMethodOutcome } from '../../payment-method-handler/types/payment-method-outcome.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { PaymentProcessorErrorCode } from '../types/payment-processor-error-code.enum.js';
import { PaymentResolutionEvidence } from '../types/payment-resolution-evidence.type.js';
import { ProcessPaymentOutcomeCommand } from '../types/process-payment-outcome-command.type.js';
import { StartPaymentCommand } from '../types/start-payment-command.type.js';

/** The only properties a StartPaymentCommand may carry. */
export const START_PAYMENT_COMMAND_FIELDS: readonly (keyof StartPaymentCommand)[] =
  Object.freeze(['paymentId']);

/** The only properties an outcome or resolution command may carry. */
export const PAYMENT_EVIDENCE_COMMAND_FIELDS: readonly (keyof ProcessPaymentOutcomeCommand)[] =
  Object.freeze(['paymentId', 'evidence']);

/**
 * The only properties resolution evidence may carry: no command, so it
 * can never ask for another charge (PPR-03).
 */
export const RESOLUTION_EVIDENCE_FIELDS: readonly (keyof PaymentResolutionEvidence)[] =
  Object.freeze(['paymentId', 'originalExecution', 'inspectionEvidence']);

/** Starting a payment moves it into execution: PENDING -> PROCESSING. */
export const EXECUTION_STATUS: PaymentStatus = 'PROCESSING';

/** Only an UNCERTAIN payment can be resolved (PPR-01). */
export const RESOLVABLE_PAYMENT_STATUS: PaymentStatus = 'UNCERTAIN';

/** The outcome that leaves a payment unresolved (PPR-06). */
export const UNRESOLVED_PAYMENT_OUTCOME: PaymentMethodOutcome = 'UNCERTAIN';

/** A checkout with this total needs no payment attempt (PPI-10). */
export const PAYMENT_NOT_REQUIRED_AMOUNT = 0;

export const PAYMENT_PROCESSOR_ERROR_MESSAGES: Readonly<
  Record<PaymentProcessorErrorCode, string>
> = Object.freeze({
  [PaymentProcessorErrorCode.INVALID_PAYMENT_COMMAND]:
    'Payment processor command must be an object',
  [PaymentProcessorErrorCode.UNEXPECTED_COMMAND_PROPERTY]:
    'The command contains a property it may not carry',
  [PaymentProcessorErrorCode.INVALID_PAYMENT_ID]:
    'Payment id must be a non-blank string',
  [PaymentProcessorErrorCode.INVALID_EXECUTION_EVIDENCE]:
    'Execution evidence must be an object',
  [PaymentProcessorErrorCode.INVALID_RESOLUTION_EVIDENCE]:
    'Resolution evidence must be an object',
  [PaymentProcessorErrorCode.UNEXPECTED_RESOLUTION_EVIDENCE_PROPERTY]: `Resolution evidence may only contain ${RESOLUTION_EVIDENCE_FIELDS.join(', ')}: it never carries a new charge`,
  [PaymentProcessorErrorCode.INVALID_ORIGINAL_EXECUTION]:
    'Resolution evidence must carry the original execution record',
  [PaymentProcessorErrorCode.INVALID_INSPECTION_EVIDENCE]:
    'Resolution evidence must carry the inspection evidence',
  [PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH]:
    'The command names a different payment than the one supplied',
  [PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL]:
    'A terminal payment can never be executed or resolved again',
  [PaymentProcessorErrorCode.PAYMENT_NOT_PENDING]:
    'Only a PENDING payment can enter execution',
  [PaymentProcessorErrorCode.PAYMENT_NOT_PROCESSING]:
    'Only a PROCESSING payment can receive an execution outcome',
  [PaymentProcessorErrorCode.PAYMENT_NOT_UNCERTAIN]:
    'Only an UNCERTAIN payment can be resolved',
  [PaymentProcessorErrorCode.PAYMENT_NOT_IN_COLLECTION]:
    'The payment is missing from the authoritative payment collection',
  [PaymentProcessorErrorCode.STALE_PAYMENT_STATE]:
    'The payment differs from its authoritative record',
  [PaymentProcessorErrorCode.PAYMENT_CHECKOUT_MISMATCH]:
    'The payment belongs to a different checkout',
  [PaymentProcessorErrorCode.RESOLUTION_PAYMENT_MISMATCH]:
    'The resolution evidence refers to a different payment attempt',
  [PaymentProcessorErrorCode.ORIGINAL_EXECUTION_NOT_UNCERTAIN]:
    'The original execution record does not explain an unknown outcome',
  [PaymentProcessorErrorCode.UNKNOWN_PAYMENT_OUTCOME]:
    'The payment outcome is not recognised',
  [PaymentProcessorErrorCode.MULTIPLE_UNRESOLVED_PAYMENTS]:
    'The checkout has more than one unresolved payment attempt',
  [PaymentProcessorErrorCode.SUCCESSFUL_AND_UNRESOLVED_PAYMENTS]:
    'The checkout has both a successful and an unresolved payment attempt',
  [PaymentProcessorErrorCode.ZERO_TOTAL_CHECKOUT_HAS_PAYMENTS]:
    'A checkout with nothing to pay cannot have payment attempts',
});
