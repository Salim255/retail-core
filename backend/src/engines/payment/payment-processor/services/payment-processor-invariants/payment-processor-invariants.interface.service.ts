import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CheckoutPaymentCondition } from '../../types/checkout-payment-condition.type.js';
import { PaymentExecutionEvidence } from '../../types/payment-execution-evidence.type.js';
import { PaymentResolutionEvidence } from '../../types/payment-resolution-evidence.type.js';
import { ProcessPaymentOutcomeCommand } from '../../types/process-payment-outcome-command.type.js';
import { ResolvePaymentCommand } from '../../types/resolve-payment-command.type.js';
import { StartPaymentCommand } from '../../types/start-payment-command.type.js';

/** Any command the Payment Processor accepts. */
export type PaymentProcessorCommand =
  StartPaymentCommand | ProcessPaymentOutcomeCommand | ResolvePaymentCommand;

/**
 * Payment Processor Invariants: the single place where Payment Processor
 * rules are enforced, one method per rule. The other services only
 * orchestrate them. Each rule leans on the component that owns the
 * underlying knowledge: Payment State for an individual payment, the
 * Payment Lifecycle Manager for statuses, the Payment Manager for the
 * payment collection, the Checkout State invariants for checkouts.
 *
 * Commands and evidence:
 * - an object with only its known properties and a non-blank payment id
 * - execution and resolution evidence are objects; resolution evidence
 *   carries no command (PPR-03) and names the original attempt (PPR-02)
 * Current payment:
 * - PPE-01 the Payment State is valid; PPE-02 it is the named payment
 * - PPI-09 / PPR-09 never terminal; PPE-03 PENDING to start; PROCESSING
 *   to receive an outcome; PPR-01 UNCERTAIN to be resolved
 * - it is in the authoritative collection, unchanged
 * - PPE-07 it belongs to the checkout
 * Outcomes:
 * - only SUCCEEDED, FAILED or UNCERTAIN; the original execution of a
 *   resolution explains an unknown outcome (PPR-02)
 * Checkout payment collection:
 * - PPI-03 at most one unresolved; PPI-04 no unresolved beside a success
 * - PPI-10 a zero-total checkout has no attempts
 *
 * validate* methods throw InvalidPaymentProcessingError naming the
 * violated rule, except where noted; is*, requires* and determine*
 * methods answer a question and never throw.
 */
export abstract class PaymentProcessorInvariantsService {
  // ---------- commands and evidence
  /** The command is an object. */
  abstract validatePaymentCommand(command: PaymentProcessorCommand): void;

  /** The command carries no property besides the given fields. */
  abstract validateCommandHasOnlyKnownProperties(
    command: PaymentProcessorCommand,
    fields: readonly string[],
  ): void;

  /** The payment id is a non-blank string. */
  abstract validatePaymentId(paymentId: string): void;

  /** The execution evidence is an object. */
  abstract validateExecutionEvidence(evidence: PaymentExecutionEvidence): void;

  /** The resolution evidence is an object. */
  abstract validateResolutionEvidence(
    evidence: PaymentResolutionEvidence,
  ): void;

  /** PPR-03: the resolution evidence carries no command, nor anything else. */
  abstract validateResolutionEvidenceHasOnlyKnownProperties(
    evidence: PaymentResolutionEvidence,
  ): void;

  /** The resolution evidence carries the original execution record. */
  abstract validateOriginalExecution(
    originalExecution: PaymentExecutionEvidence,
  ): void;

  /** The resolution evidence carries inspection evidence. */
  abstract validateInspectionEvidence(
    inspectionEvidence: PaymentResolutionEvidence['inspectionEvidence'],
  ): void;

  /** PPR-02, PPI-05: the resolution evidence refers to this attempt. */
  abstract validateResolutionEvidenceMatchesPayment(
    evidence: PaymentResolutionEvidence,
    payment: PaymentState,
  ): void;

  // ---------- current payment
  /**
   * PPE-01: the Payment State is valid.
   * @throws InvalidPaymentStateError if it is not.
   */
  abstract validatePaymentState(payment: PaymentState): void;

  /** PPE-02, PPI-05: the command names this payment (case-sensitive). */
  abstract validateCommandMatchesPayment(
    paymentId: string,
    payment: PaymentState,
  ): void;

  /** PPI-09, PPR-09: the payment is not terminal (Lifecycle Manager). */
  abstract validatePaymentIsNotTerminal(payment: PaymentState): void;

  /**
   * PPE-03, PPI-01: the payment may enter execution, which the Lifecycle
   * Manager permits only from PENDING.
   */
  abstract validatePaymentCanStartExecution(payment: PaymentState): void;

  /** The payment is PROCESSING, awaiting its execution outcome. */
  abstract validatePaymentIsProcessing(payment: PaymentState): void;

  /** PPR-01: the payment is UNCERTAIN. */
  abstract validatePaymentIsUncertain(payment: PaymentState): void;

  // ---------- authoritative payment collection
  /**
   * The payment is in the authoritative collection (a valid list without
   * duplicate ids, as the Payment Manager defines it).
   * @throws InvalidPaymentManagementError if the collection is invalid.
   */
  abstract validatePaymentIsInCollection(
    payment: PaymentState,
    payments: readonly PaymentState[],
  ): void;

  /** The payment equals its authoritative record: it is not stale. */
  abstract validatePaymentIsAuthoritative(
    payment: PaymentState,
    payments: readonly PaymentState[],
  ): void;

  /** PPE-07: the payment belongs to the checkout. */
  abstract validatePaymentBelongsToCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void;

  // ---------- checkout
  /**
   * PPE-04: the Checkout State exists and is valid.
   * @throws InvalidCheckoutStateError if it is not.
   */
  abstract validateCheckoutState(checkout: CheckoutState): void;

  // ---------- outcomes
  /** The result's outcome is SUCCEEDED, FAILED or UNCERTAIN. */
  abstract validateMethodOutcome(result: PaymentMethodResult): void;

  /** PPR-02: the original execution record explains an unknown outcome. */
  abstract validateOriginalExecutionWasUncertain(
    originalResult: PaymentMethodResult,
  ): void;

  /** True if the result establishes the outcome (anything but UNCERTAIN). */
  abstract isResolvingOutcome(result: PaymentMethodResult): boolean;

  // ---------- checkout payment collection
  /** PPI-03: at most one of the checkout's attempts is unresolved. */
  abstract validateAtMostOneUnresolvedPayment(
    checkoutPayments: readonly PaymentState[],
  ): void;

  /** PPI-04: no unresolved attempt beside a successful one. */
  abstract validateNoUnresolvedPaymentBesideSuccess(
    checkoutPayments: readonly PaymentState[],
  ): void;

  /** PPI-10: a checkout with nothing to pay has no payment attempts. */
  abstract validateZeroTotalCheckoutHasNoPayments(
    checkout: CheckoutState,
    checkoutPayments: readonly PaymentState[],
  ): void;

  /** PENDING, PROCESSING or UNCERTAIN, as the Lifecycle Manager defines. */
  abstract isUnresolvedPayment(payment: PaymentState): boolean;

  /** True if the checkout total is zero. */
  abstract requiresNoPayment(checkout: CheckoutState): boolean;

  /**
   * The checkout's condition, from its consistent attempts:
   * NOT_REQUIRED for a zero total, else SATISFIED with a success, else
   * UNRESOLVED with an unresolved attempt, else NO_PAYMENT.
   */
  abstract determinePaymentCondition(
    checkout: CheckoutState,
    successfulPayment: PaymentState | null,
    unresolvedPayment: PaymentState | null,
  ): CheckoutPaymentCondition;
}
