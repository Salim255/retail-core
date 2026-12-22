import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateChanges } from '../../types/payment-state-changes.type.js';

/**
 * Payment State Transition: the only way to move a payment attempt to a
 * new state. Status and amounts are changed together and validated as one
 * resulting state.
 *
 * Transition rules:
 * - only status, receivedAmount, appliedAmount and changeAmount may be
 *   given; any other property is rejected, even a permanent field with
 *   its current value, and an explicit null is validated, not ignored
 * - PS-04 paymentId, PS-05 saleId and checkoutId, PS-06 method, PS-07
 *   currency and PS-09 requiredAmount never change (switching from card
 *   to cash is a new payment attempt, not a change of method)
 * - PS-20 a SUCCEEDED, FAILED or CANCELLED payment never changes again
 * - the result satisfies every Payment State invariant
 *
 * Which status may follow which is not decided here: that is the Payment
 * Lifecycle Manager's policy. Whether an outcome is genuine is the
 * Payment Processor's.
 *
 * Internal to the Payment Engine: never an unrestricted update operation
 * for callers.
 */
export abstract class PaymentStateTransitionService {
  /**
   * Validates the current state and the changes, then returns the
   * resulting state.
   * @returns a new, frozen state; neither input is modified.
   * @throws InvalidPaymentStateError naming the first violated rule.
   */
  abstract transitionPaymentState(
    currentState: PaymentState,
    changes: PaymentStateChanges,
  ): PaymentState;
}
