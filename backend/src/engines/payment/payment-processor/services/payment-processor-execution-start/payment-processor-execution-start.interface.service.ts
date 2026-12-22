import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { StartPaymentCommand } from '../../types/start-payment-command.type.js';

/**
 * Payment Processor Execution Start: stage 1 of an execution. An eligible
 * PENDING attempt enters PROCESSING, ready for the monetary operation.
 * Starting proves nothing about money: only the evidence processed later
 * can establish that it was collected.
 */
export abstract class PaymentProcessorExecutionStartService {
  /**
   * Command (object, only paymentId, non-blank) -> payment (valid PPE-01,
   * the named one PPE-02, not terminal PPI-09, PENDING PPE-03) ->
   * eligibility (authoritative record, PPE-04..09) -> retry protection
   * (PPE-10, PPE-11, the payment itself excluded) -> PENDING ->
   * PROCESSING through the Payment Lifecycle Manager.
   * @returns the PROCESSING payment, frozen; no input is modified.
   * @throws InvalidPaymentProcessingError or the owning component's error
   *   naming the first violated rule.
   */
  abstract startPayment(
    currentPayment: PaymentState,
    command: StartPaymentCommand,
    sale: SaleState,
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): PaymentState;
}
