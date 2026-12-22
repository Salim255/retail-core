import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';

/**
 * Payment Method Card Handling: the required amount is collected through
 * a simulated card capability. Approval means collected, not merely
 * authorized. A successful card payment receives and applies exactly the
 * required amount and returns no change; overpayments and partial
 * charges are not supported.
 *
 *   Required  Charged  Result
 *   1210      1210     SUCCEEDED
 *   1210      1000     UNCERTAIN (money collected, wrong amount)
 *   1210      2000     UNCERTAIN
 *
 * The Payment Amount Validator checks the charge against the obligation.
 * An approved charge for the wrong amount or currency is never FAILED:
 * money may already have been collected, so it stays unresolved.
 *
 * The payment must already be PROCESSING; the handler never creates a
 * payment, changes its status or retries it (CARD-12).
 */
export abstract class PaymentMethodCardHandlingService {
  /**
   * Command (object, known properties, id) -> payment (valid CARD-01,
   * CARD CARD-03, PROCESSING CARD-04) -> command matches the payment
   * (CARD-02) -> evidence (object, known outcome and properties, this
   * payment, valid amount, currency or reason) -> interpretation, the
   * requested charge being the required amount (CARD-05):
   * - APPROVED in the payment currency (CARD-06) for exactly the
   *   required amount (CARD-07): SUCCEEDED, no change (CARD-08)
   * - APPROVED otherwise: UNCERTAIN (CARD-11)
   * - DECLINED: FAILED, nothing charged (CARD-09)
   * - UNKNOWN: UNCERTAIN (CARD-10)
   * @returns a frozen result; the payment is not modified.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract handleCardPayment(
    currentPayment: PaymentState,
    command: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult;

  /**
   * Interprets new evidence about the original card charge of an
   * UNCERTAIN payment, with the same rules as handleCardPayment. It takes
   * the original command, never a new one: the card is never charged
   * again.
   * @returns a frozen result; the payment is not modified.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule, PAYMENT_NOT_UNCERTAIN for any other status.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract resolveCardPayment(
    currentPayment: PaymentState,
    originalCommand: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult;
}
