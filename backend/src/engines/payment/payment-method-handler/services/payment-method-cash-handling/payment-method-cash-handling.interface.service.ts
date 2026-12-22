import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';

/**
 * Payment Method Cash Handling: the customer hands over physical money.
 * With R required, T tendered, C change and A applied (integer cents):
 * T >= R, C = T - R, A = T - C = R.
 *
 *   Required  Tendered  Change  Result
 *   1210      1210      0       exact payment
 *   1210      2000      790     overpayment, change returned
 *   1210      1000      -       rejected before any cash is collected
 *
 * The change comes from the Payment Amount Validator's cash breakdown.
 * Calculating it proves nothing: the evidence must confirm that the
 * tender was received and the change returned.
 *
 * Rejection is not failure: a tender that does not cover the purchase is
 * rejected before collection, while a FAILED result means cash was
 * attempted and none retained.
 *
 * The payment must already be PROCESSING; the handler never creates a
 * payment, changes its status or retries it.
 */
export abstract class PaymentMethodCashHandlingService {
  /**
   * Command (object, known properties, id, positive tender) -> payment
   * (valid CASH-01, CASH CASH-03, PROCESSING CASH-04) -> command matches
   * the payment (CASH-02) -> tender covers the amount (CASH-06) ->
   * evidence (object, known outcome and properties, this payment, valid
   * amounts) -> interpretation:
   * - COMPLETED with the tender received (CASH-08) and the exact change
   *   returned (CASH-07, CASH-09): SUCCEEDED, applying the required
   *   amount (CASH-10)
   * - COMPLETED with any other receipt or change: UNCERTAIN (CASH-12)
   * - NOT_COLLECTED: FAILED, nothing retained (CASH-11)
   * - UNKNOWN: UNCERTAIN (CASH-12)
   * @returns a frozen result; the payment is not modified.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract handleCashPayment(
    currentPayment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult;

  /**
   * Interprets new evidence about the original cash operation of an
   * UNCERTAIN payment, with the same rules as handleCashPayment. It takes
   * the original command, never a new one: no other cash is collected.
   * @returns a frozen result; the payment is not modified.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule, PAYMENT_NOT_UNCERTAIN for any other status.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract resolveCashPayment(
    currentPayment: PaymentState,
    originalCommand: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult;
}
