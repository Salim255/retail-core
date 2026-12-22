import { PaymentMethodOutcome } from '../../../payment-method-handler/types/payment-method-outcome.type.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';

/** Any lifecycle command: each carries the payment id. */
export interface PaymentLifecycleCommand {
  readonly paymentId: string;
}

/**
 * Payment Lifecycle Invariants: the single place where Payment Lifecycle
 * Manager rules are enforced, one method per rule. The state rules of the
 * resulting payment (PLI-04..09, PLI-11) stay in Payment State, which
 * every transition goes through; monetary rules come from the Payment
 * Amount Validator.
 *
 * validate* methods throw InvalidPaymentLifecycleError naming the
 * violated rule, except where noted; can* and is* methods answer a
 * question and never throw.
 */
export abstract class PaymentLifecycleInvariantsService {
  // ---------- transition policy
  /** True if the lifecycle permits from -> to (ALLOWED_PAYMENT_TRANSITIONS). */
  abstract canTransition(from: PaymentStatus, to: PaymentStatus): boolean;

  /** True if the status permits no further transition. */
  abstract isTerminalStatus(status: PaymentStatus): boolean;

  /** PLI-01: the target status is a known payment status. */
  abstract validateTargetStatus(status: PaymentStatus): void;

  /** PLI-02, PLI-03: the lifecycle permits this payment's transition. */
  abstract validateTransitionAllowed(
    payment: PaymentState,
    targetStatus: PaymentStatus,
  ): void;

  // ---------- current payment
  /**
   * PLM-01: the Payment State is valid.
   * @throws InvalidPaymentStateError if it is not.
   */
  abstract validatePaymentState(payment: PaymentState): void;

  // ---------- command
  /** The command is an object. */
  abstract validateLifecycleCommand(command: PaymentLifecycleCommand): void;

  /** The command has no property besides the given fields. */
  abstract validateCommandHasOnlyFields(
    command: PaymentLifecycleCommand,
    fields: readonly string[],
  ): void;

  /** The command's payment id is a non-blank string. */
  abstract validateCommandPaymentId(paymentId: string): void;

  /** PLM-02, PLM-38: the command names this payment (case-sensitive). */
  abstract validateCommandMatchesPayment(
    command: PaymentLifecycleCommand,
    payment: PaymentState,
  ): void;

  // ---------- execution result
  /** The result is an object. */
  abstract validatePaymentResult(result: PaymentMethodResult): void;

  /** PLM-10, PLM-31: the result is about this payment. */
  abstract validateResultPaymentIdMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** PLM-11: same sale and checkout. */
  abstract validateResultAssociationsMatch(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** PLM-12: same payment method. */
  abstract validateResultMethodMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** PLM-13, PLM-33: same required amount. */
  abstract validateResultRequiredAmountMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** PLM-13, PLM-33: same currency. */
  abstract validateResultCurrencyMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /** PLM-09, PLM-21, PLM-30: the result reports the expected outcome. */
  abstract validateResultOutcome(
    result: PaymentMethodResult,
    expectedOutcome: PaymentMethodOutcome,
  ): void;

  /** PLM-17: a successful result has no failure reason. */
  abstract validateResultHasNoReason(result: PaymentMethodResult): void;

  /** PLM-27, PLM-32: a failed or uncertain result explains itself. */
  abstract validateResultHasReason(result: PaymentMethodResult): void;

  /**
   * PLM-14..16, PLM-23..26, PLM-34, PLI-08, PLI-09: the result's amounts
   * are consistent for the target status (Payment Amount Validator): a
   * success applies exactly the required amount and receives applied plus
   * change with no card change; FAILED and UNCERTAIN confirm no money.
   */
  abstract validateResultAmountsForStatus(
    result: PaymentMethodResult,
    targetStatus: PaymentStatus,
  ): void;
}
