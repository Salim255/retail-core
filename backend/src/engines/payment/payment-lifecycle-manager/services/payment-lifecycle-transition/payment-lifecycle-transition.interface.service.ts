import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStateChanges } from '../../../payment-state/types/payment-state-changes.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentLifecycleCommand } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.interface.service.js';

/**
 * Payment Lifecycle Transition: the shared steps of every lifecycle
 * operation. Every change goes through Payment State's
 * transitionPaymentState(), as one complete candidate state: status and
 * amounts change together and no invalid intermediate state is ever
 * returned (PLM-18). There is deliberately no public changePaymentStatus:
 * only the operation-specific services call these steps.
 */
export abstract class PaymentLifecycleTransitionService {
  /**
   * Command (object, only the given fields, non-blank id) -> payment
   * valid (PLM-01) -> command names it (PLM-02).
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract assertPaymentIdentityMatches(
    currentPayment: PaymentState,
    command: PaymentLifecycleCommand,
    commandFields: readonly string[],
  ): void;

  /**
   * The lifecycle permits current -> target.
   * @throws InvalidPaymentLifecycleError: PAYMENT_TRANSITION_NOT_ALLOWED.
   */
  abstract assertPaymentTransitionAllowed(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): void;

  /**
   * One validated transition (PLM-19); identity, associations, method,
   * required amount and currency are immutable (PLI-04..07) and the
   * original is never modified (PLI-12).
   * @returns a new frozen Payment State.
   * @throws InvalidPaymentStateError if the resulting state is invalid.
   */
  abstract transitionPayment(
    currentPayment: PaymentState,
    changes: PaymentStateChanges,
  ): PaymentState;
}
