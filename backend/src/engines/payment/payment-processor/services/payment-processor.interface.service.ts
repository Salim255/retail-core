import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CheckoutPaymentAssessment } from '../types/checkout-payment-assessment.type.js';
import { PaymentProcessingResult } from '../types/payment-processing-result.type.js';
import { PaymentResolutionResult } from '../types/payment-resolution-result.type.js';
import { ProcessPaymentOutcomeCommand } from '../types/process-payment-outcome-command.type.js';
import { ResolvePaymentCommand } from '../types/resolve-payment-command.type.js';
import { StartPaymentCommand } from '../types/start-payment-command.type.js';

/**
 * Payment Processor: coordinates the complete execution of a payment,
 * from a PENDING attempt to a confirmed or unresolved monetary outcome,
 * protecting the customer against being charged twice. It is a business
 * coordinator: every rule it applies belongs to an existing component.
 *
 *   Component                  Answers
 *   Payment State              Is this payment valid?
 *   Payment Manager            May this checkout take this attempt?
 *   Payment Amount Validator   Are the amounts right? (via the handler)
 *   Payment Method Handler     What does this evidence mean?
 *   Payment Lifecycle Manager  Is this status change permitted?
 *
 * An execution has three stages, kept apart because money may move even
 * when the system never hears back; it is not a calculation that can be
 * safely repeated:
 * 1. startPayment()           eligibility, PENDING -> PROCESSING
 * 2. the monetary operation   simulated cash or card capability
 * 3. processPaymentOutcome()  evidence -> SUCCEEDED, FAILED or UNCERTAIN
 * An UNCERTAIN payment is settled by resolvePayment(), from new evidence
 * about the same operation, never by charging again.
 * assessCheckoutPayment() tells the Checkout Manager where payment stands.
 *
 * Invariants: PPI-01 only eligible PENDING payments enter execution;
 * PPI-02 at most one successful and PPI-03 at most one unresolved
 * attempt per checkout, PPI-04 never both; PPI-05 every accepted result
 * belongs to its payment; PPI-06 a success pays the full amount; PPI-07
 * an unknown outcome blocks retries; PPI-08 resolution never charges;
 * PPI-09 terminal payments never run again; PPI-10 a zero total needs
 * no attempt; PPI-11 execution and resolution evidence are preserved;
 * PPI-12 payment satisfaction comes from Payment States; PPI-13 sale and
 * inventory states are never modified here.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-processor-invariants               every rule, one method each
 * - payment-processor-execution-eligibility    01 execution eligibility (internal)
 * - payment-processor-execution-start          02 startPayment
 * - payment-processor-outcome-routing          03 lifecycle routing (internal)
 * - payment-processor-outcome-processing       03 processPaymentOutcome
 * - payment-processor-uncertainty-resolution   04 resolvePayment
 * - payment-processor-retry-protection         05 retry protection (internal)
 * - payment-processor-checkout-assessment      06 assessCheckoutPayment
 *
 * Creating attempts stays with the Payment Manager and cancelling them
 * with the Payment Lifecycle Manager. It never defines payment
 * invariants, creates ids, calculates change, interprets evidence on its
 * own, changes a status directly, prices or completes the sale, fulfils
 * inventory, records accounting entries or refunds money.
 *
 * Every operation is synchronous, deterministic for the evidence given
 * and framework-independent, and never modifies its inputs. Returning
 * evidence is not durably recording it; exactly-once execution,
 * durability and concurrency come later. Scope: simulated cash and card,
 * EUR, integer cents, full payments only.
 */
export abstract class PaymentProcessorService {
  /** @see PaymentProcessorExecutionStartService.startPayment */
  abstract startPayment(
    currentPayment: PaymentState,
    command: StartPaymentCommand,
    sale: SaleState,
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): PaymentState;

  /** @see PaymentProcessorOutcomeProcessingService.processPaymentOutcome */
  abstract processPaymentOutcome(
    currentPayment: PaymentState,
    command: ProcessPaymentOutcomeCommand,
  ): PaymentProcessingResult;

  /** @see PaymentProcessorUncertaintyResolutionService.resolvePayment */
  abstract resolvePayment(
    currentPayment: PaymentState,
    command: ResolvePaymentCommand,
  ): PaymentResolutionResult;

  /** @see PaymentProcessorCheckoutAssessmentService.assessCheckoutPayment */
  abstract assessCheckoutPayment(
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): CheckoutPaymentAssessment;
}
