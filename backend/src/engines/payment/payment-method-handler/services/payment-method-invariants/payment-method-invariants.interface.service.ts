import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';

/** Evidence of either method, as far as their shared fields go. */
type ExecutionEvidence = CashExecutionEvidence | CardExecutionEvidence;

/**
 * Payment Method Invariants: the single place where Payment Method
 * Handler rules are enforced, one method per rule. The handling services
 * only orchestrate them.
 *
 * An invalid command is rejected before any money moves. Evidence that
 * is malformed or names another payment is rejected and needs resolution.
 * Well-formed evidence that contradicts the expected amounts never
 * becomes a success or a failure: it is UNCERTAIN, because money may
 * already have moved.
 *
 * Every monetary rule (amount validity, sufficiency, card charge,
 * result amount consistency) comes from the Payment Amount Validator; its
 * errors are reported here with handler codes.
 *
 * validate* methods throw InvalidPaymentMethodHandlingError naming the
 * violated rule, except where noted; confirms* and find* methods answer a
 * question about the evidence and never throw for a discrepancy.
 */
export abstract class PaymentMethodInvariantsService {
  // ---------- method selection
  /** The input is an object. */
  abstract validatePaymentMethodInput(input: PaymentMethodInput): void;

  /** The input has no property besides method, command and evidence. */
  abstract validateInputHasOnlyKnownProperties(input: PaymentMethodInput): void;

  /** The method is CASH or CARD. */
  abstract validatePaymentMethodIsSupported(method: PaymentMethod): void;

  /** The method is the payment's own, immutable method. */
  abstract validateMethodMatchesPayment(
    payment: PaymentState,
    method: PaymentMethod,
  ): void;

  // ---------- current payment
  /**
   * CASH-01, CARD-01: the Payment State is valid.
   * @throws InvalidPaymentStateError if it is not.
   */
  abstract validatePaymentState(payment: PaymentState): void;

  /** CASH-04, CARD-04: the payment is PROCESSING. */
  abstract validatePaymentIsProcessing(payment: PaymentState): void;

  /** Resolution: the payment is UNCERTAIN. */
  abstract validatePaymentIsUncertain(payment: PaymentState): void;

  // ---------- command
  /** The command is an object. */
  abstract validatePaymentCommand(
    command: CashPaymentCommand | CardPaymentCommand,
  ): void;

  /** A cash command has only paymentId and tenderedAmount. */
  abstract validateCashCommandHasOnlyKnownProperties(
    command: CashPaymentCommand,
  ): void;

  /** A card command has only paymentId. */
  abstract validateCardCommandHasOnlyKnownProperties(
    command: CardPaymentCommand,
  ): void;

  /** The command's payment id is a non-blank string. */
  abstract validateCommandPaymentId(paymentId: string): void;

  /** CASH-02, CARD-02: the command names the payment (case-sensitive). */
  abstract validateCommandMatchesPayment(
    command: CashPaymentCommand | CardPaymentCommand,
    payment: PaymentState,
  ): void;

  /** CASH-05: the tender is a positive safe integer (cents). */
  abstract validateTenderedAmount(tenderedAmount: number): void;

  /** CASH-06: the tender covers the required amount. */
  abstract validateTenderCoversRequiredAmount(
    payment: PaymentState,
    tenderedAmount: number,
  ): void;

  // ---------- evidence
  /** The evidence is an object. */
  abstract validateExecutionEvidence(evidence: ExecutionEvidence): void;

  /** The cash evidence reports COMPLETED, NOT_COLLECTED or UNKNOWN. */
  abstract validateCashEvidenceOutcome(evidence: CashExecutionEvidence): void;

  /** The card evidence reports APPROVED, DECLINED or UNKNOWN. */
  abstract validateCardEvidenceOutcome(evidence: CardExecutionEvidence): void;

  /** The cash evidence carries only the properties of its outcome. */
  abstract validateCashEvidenceHasOnlyKnownProperties(
    evidence: CashExecutionEvidence,
  ): void;

  /** The card evidence carries only the properties of its outcome. */
  abstract validateCardEvidenceHasOnlyKnownProperties(
    evidence: CardExecutionEvidence,
  ): void;

  /** The evidence is about this payment (case-sensitive). */
  abstract validateEvidenceMatchesPayment(
    evidence: ExecutionEvidence,
    payment: PaymentState,
  ): void;

  /** A confirmed amount is a non-negative safe integer (cents). */
  abstract validateConfirmedAmount(amount: number): void;

  /** A confirmed currency is a non-blank string. */
  abstract validateConfirmedCurrency(currency: string): void;

  /** A declined or unknown outcome explains itself. */
  abstract validateEvidenceReason(reason: string): void;

  /** CASH-08: the cash received is exactly the tender. */
  abstract confirmsCashReceipt(
    receivedAmount: number,
    tenderedAmount: number,
  ): boolean;

  /** CASH-09: the change returned is exactly the required change. */
  abstract confirmsReturnedChange(
    returnedChange: number,
    requiredChange: number,
  ): boolean;

  /**
   * CARD-05..07: why an approved charge does not match the payment (a
   * currency, then an amount discrepancy), or null if it matches exactly.
   */
  abstract findCardChargeDiscrepancy(
    chargedAmount: number,
    chargedCurrency: string,
    payment: PaymentState,
  ): PaymentMethodResultReason | null;

  // ---------- normalized result
  /**
   * PMH-01..05: same payment, sale, checkout, method, required amount and
   * currency as the payment.
   */
  abstract validateResultMatchesPayment(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** The outcome is SUCCEEDED, FAILED or UNCERTAIN. */
  abstract validateResultOutcome(result: PaymentMethodResult): void;

  /**
   * PMH-06..10, CASH-10, CARD-08: the result's amounts are consistent for
   * its method and outcome (valid amounts; received = applied + change; a
   * success applies the required amount; no card change; FAILED and
   * UNCERTAIN confirm no money).
   */
  abstract validateResultAmountConsistency(result: PaymentMethodResult): void;

  /** A successful result has a null reason; any other a non-blank one. */
  abstract validateResultReason(result: PaymentMethodResult): void;
}
