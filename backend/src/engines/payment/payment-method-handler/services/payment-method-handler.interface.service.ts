import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CardExecutionEvidence } from '../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../types/card-payment-command.type.js';
import { CashExecutionEvidence } from '../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../types/cash-payment-command.type.js';
import { PaymentMethodInput } from '../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../types/payment-method-result.type.js';

/**
 * Payment Method Handler: encapsulates the business behavior of each
 * payment method and translates its execution evidence into a common
 * PaymentMethodResult. For EUR 12.10, cash may receive 20.00 and return
 * 7.90 while card charges exactly 12.10: both apply 12.10.
 *
 * Result invariants PMH-01..12: the result keeps the payment's identity,
 * sale, checkout, method, required amount and currency; its amounts are
 * non-negative safe integers; a success receives applied plus change and
 * applies the required amount; card change is always zero; FAILED and
 * UNCERTAIN results confirm no money; a success needs matching trusted
 * evidence; the original Payment State is never modified.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-method-invariants             every rule, one method each
 * - payment-method-selection              handlePaymentMethod,
 *                                         resolvePaymentMethod
 * - payment-method-cash-handling          handleCashPayment,
 *                                         resolveCashPayment (internal)
 * - payment-method-card-handling          handleCardPayment,
 *                                         resolveCardPayment (internal)
 * - payment-method-result-normalization   the common result
 *
 * Resolution reuses the same interpretation for an UNCERTAIN payment:
 * new evidence about the original operation, with its original command,
 * so resolving never charges the customer again.
 *
 * The handler does not create payments, change their status, decide on
 * retries, complete purchases or own the monetary rules and calculations:
 * it relies on the Payment Amount Validator for them. Every operation is synchronous,
 * deterministic and framework-independent.
 */
export abstract class PaymentMethodHandlerService {
  /** @see PaymentMethodSelectionService.handlePaymentMethod */
  abstract handlePaymentMethod(
    currentPayment: PaymentState,
    input: PaymentMethodInput,
  ): PaymentMethodResult;

  /** @see PaymentMethodSelectionService.resolvePaymentMethod */
  abstract resolvePaymentMethod(
    currentPayment: PaymentState,
    originalInput: PaymentMethodInput,
  ): PaymentMethodResult;

  /** @see PaymentMethodCashHandlingService.handleCashPayment */
  abstract handleCashPayment(
    currentPayment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult;

  /** @see PaymentMethodCardHandlingService.handleCardPayment */
  abstract handleCardPayment(
    currentPayment: PaymentState,
    command: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult;
}
