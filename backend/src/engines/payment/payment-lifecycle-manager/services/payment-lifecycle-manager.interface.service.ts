import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { CancelPaymentCommand } from '../types/cancel-payment-command.type.js';
import { MarkPaymentFailedCommand } from '../types/mark-payment-failed-command.type.js';
import { MarkPaymentSucceededCommand } from '../types/mark-payment-succeeded-command.type.js';
import { MarkPaymentUncertainCommand } from '../types/mark-payment-uncertain-command.type.js';
import { StartPaymentProcessingCommand } from '../types/start-payment-processing-command.type.js';

/**
 * Payment Lifecycle Manager: controls how a payment evolves from creation
 * to its final outcome, and refuses unsafe transitions. A valid status is
 * not a permitted transition: a payment that collected EUR 12.10 must
 * never return to PENDING and be executed again.
 *
 *   PENDING ──▶ PROCESSING ──▶ SUCCEEDED
 *      │            │  │           ▲
 *      ▼            │  └──▶ UNCERTAIN
 *   CANCELLED       ▼          │
 *                 FAILED ◀─────┘
 *
 * UNCERTAIN is neither terminal nor FAILED. A terminal payment is never
 * reopened: a retry is a new attempt with a new id (Payment Manager).
 *
 * Lifecycle invariants: PLI-01 status recognised; PLI-02 every
 * transition follows ALLOWED_PAYMENT_TRANSITIONS; PLI-03 terminal
 * payments never change; PLI-04..07 identity, associations, method,
 * required amount and currency are immutable; PLI-08 a success fully
 * pays; PLI-09 anything else confirms no money; PLI-10 an UNCERTAIN
 * payment is never executed again; PLI-11 status and amounts stay
 * consistent; PLI-12 the original state is never modified.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-lifecycle-invariants          every rule, one method each
 * - payment-lifecycle-transition          shared steps: identity, policy,
 *                                         one validated transition
 * - payment-lifecycle-result-validation   execution result checks
 * - payment-lifecycle-processing-start    startPaymentProcessing
 * - payment-lifecycle-success             markPaymentSucceeded
 * - payment-lifecycle-failure             markPaymentFailed
 * - payment-lifecycle-uncertainty         markPaymentUncertain
 * - payment-lifecycle-cancellation        cancelPayment
 * - payment-lifecycle-eligibility         canTransitionTo,
 *                                         isTerminalPayment,
 *                                         isUnresolvedPayment
 *
 * It does not create payments, decide whether another attempt is
 * allowed, calculate amounts, interpret evidence, execute or resolve
 * payments, or complete purchases. Every operation is synchronous,
 * deterministic and framework-independent; it protects single domain
 * transitions, not concurrency or durable transactions.
 */
export abstract class PaymentLifecycleManagerService {
  /** @see PaymentLifecycleProcessingStartService.startPaymentProcessing */
  abstract startPaymentProcessing(
    currentPayment: PaymentState,
    command: StartPaymentProcessingCommand,
  ): PaymentState;

  /** @see PaymentLifecycleSuccessService.markPaymentSucceeded */
  abstract markPaymentSucceeded(
    currentPayment: PaymentState,
    command: MarkPaymentSucceededCommand,
  ): PaymentState;

  /** @see PaymentLifecycleFailureService.markPaymentFailed */
  abstract markPaymentFailed(
    currentPayment: PaymentState,
    command: MarkPaymentFailedCommand,
  ): PaymentState;

  /** @see PaymentLifecycleUncertaintyService.markPaymentUncertain */
  abstract markPaymentUncertain(
    currentPayment: PaymentState,
    command: MarkPaymentUncertainCommand,
  ): PaymentState;

  /** @see PaymentLifecycleCancellationService.cancelPayment */
  abstract cancelPayment(
    currentPayment: PaymentState,
    command: CancelPaymentCommand,
  ): PaymentState;

  /** @see PaymentLifecycleEligibilityService.canTransitionTo */
  abstract canTransitionTo(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): boolean;

  /** @see PaymentLifecycleEligibilityService.isTerminalPayment */
  abstract isTerminalPayment(currentPayment: PaymentState): boolean;

  /** @see PaymentLifecycleEligibilityService.isUnresolvedPayment */
  abstract isUnresolvedPayment(currentPayment: PaymentState): boolean;
}
