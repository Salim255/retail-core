import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CreatePaymentCommand } from '../types/create-payment-command.type.js';

/**
 * Payment Manager: creates payment attempts, manages their identities,
 * associates them with checkouts and ensures a new attempt is permitted.
 * It creates the attempt; it never collects money or executes a payment.
 *
 * | Component       | Answers                                      |
 * |-----------------|----------------------------------------------|
 * | Payment State   | Is this individual payment state valid?      |
 * | Payment Manager | Is creating this payment attempt permitted?  |
 *
 * A payment can be valid on its own and still break a rule involving
 * other payments: two SUCCEEDED attempts for one EUR 12.10 checkout would
 * collect EUR 24.20. The Payment Manager protects these collection
 * invariants when creating attempts:
 * - PMI-01 ids unique; PMI-09 never reused
 * - PMI-02..04 each attempt matches its checkout's sale, amount, currency
 * - PMI-05 at most one unresolved; PMI-06 at most one successful;
 *   PMI-07 none unresolved once paid
 * - PMI-08 earlier attempts preserved: they are never modified
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-manager-invariants    every rule, one method each
 * - payment-id-validation         assertPaymentIdIsUnique (internal)
 * - payment-checkout-eligibility  assertCheckoutIsPayable (internal)
 * - payment-attempt-validation    assertPaymentAttemptAllowed (internal)
 * - payment-creation              createPayment
 * - payment-retrieval             findPaymentById, getCheckoutPayments,
 *                                 findSuccessfulCheckoutPayment
 *
 * There is no generic updatePayment(): amounts, methods and statuses
 * belong to the Payment Method Handler, Amount Validator, Lifecycle
 * Manager and Processor.
 *
 * Every operation is synchronous, deterministic and framework-independent,
 * and never modifies its inputs.
 */
export abstract class PaymentManagerService {
  /** @see PaymentCreationService.createPayment */
  abstract createPayment(
    command: CreatePaymentCommand,
    currentSale: SaleState,
    currentCheckout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): PaymentState;

  /** @see PaymentRetrievalService.findPaymentById */
  abstract findPaymentById(
    paymentId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined;

  /** @see PaymentRetrievalService.getCheckoutPayments */
  abstract getCheckoutPayments(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): readonly PaymentState[];

  /** @see PaymentRetrievalService.findSuccessfulCheckoutPayment */
  abstract findSuccessfulCheckoutPayment(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined;
}
