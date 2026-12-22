import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentMethod } from '../../../../payment/payment-state/types/payment-method.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { CreatePaymentCommand } from '../../types/create-payment-command.type.js';

/**
 * Payment Manager Invariants: the single place where Payment Manager
 * rules are enforced, one method per rule. They concern relationships
 * between business objects (command, sale, checkout, other payments);
 * an individual payment's own rules stay in Payment State.
 *
 * Command:
 * - an object with only paymentId, saleId, checkoutId and method
 * - PM-01 non-blank payment id; non-blank sale and checkout ids
 * - PM-03 method CASH or CARD
 * Current states:
 * - PM-04 the Sale State is valid; PM-05 the Checkout State is valid
 * - PM-06 the command names the supplied sale and checkout
 * - PM-07 the checkout belongs to the sale (same sale and location)
 * Checkout eligibility:
 * - PM-08 the sale is PENDING_PAYMENT; PM-09 the checkout is PREPARED
 * - PM-10 the checkout requires a positive amount (a free purchase needs
 *   no payment)
 * - PM-11 the checkout amount equals the locked sale total (Sale Pricing
 *   Calculator)
 * - PM-12 sale and checkout currencies match, and payments can be taken
 *   in that currency
 * Payment collection:
 * - a list of valid Payment States, no two sharing an id (PMI-01)
 * - PM-02 the new payment id is not used by any record, whatever its
 *   status or checkout (PMI-09: ids are never reused)
 * - every attempt of the checkout belongs to its sale (PMI-02), requires
 *   its amount (PMI-03) and uses its currency (PMI-04)
 * - at most one successful attempt (PMI-06); none at all before a new
 *   one (PM-14); no unresolved attempt (PM-13, PMI-05)
 *
 * Every validate method throws InvalidPaymentManagementError naming the
 * violated rule, except where noted.
 */
export abstract class PaymentManagerInvariantsService {
  /** The command is an object. */
  abstract validateCreatePaymentCommand(command: CreatePaymentCommand): void;

  /** The command has no property besides its four fields. */
  abstract validateCommandHasOnlyKnownProperties(
    command: CreatePaymentCommand,
  ): void;

  /** PM-01: the payment id is a non-blank string. */
  abstract validatePaymentId(paymentId: string): void;

  /** The sale id is a non-blank string. */
  abstract validateSaleId(saleId: string): void;

  /** The checkout id is a non-blank string. */
  abstract validateCheckoutId(checkoutId: string): void;

  /** PM-03: the method is CASH or CARD. */
  abstract validatePaymentMethod(method: PaymentMethod): void;

  /**
   * PM-04: the Sale State is valid.
   * @throws InvalidSaleStateError if it is not.
   */
  abstract validateSaleState(sale: SaleState): void;

  /**
   * PM-05: the Checkout State is valid.
   * @throws InvalidCheckoutStateError if it is not.
   */
  abstract validateCheckoutState(checkout: CheckoutState): void;

  /** PM-06: the command names the supplied sale (case-sensitive). */
  abstract validateCommandMatchesSale(
    command: CreatePaymentCommand,
    sale: SaleState,
  ): void;

  /** PM-06: the command names the supplied checkout (case-sensitive). */
  abstract validateCommandMatchesCheckout(
    command: CreatePaymentCommand,
    checkout: CheckoutState,
  ): void;

  /** PM-07: the checkout is for this sale, at its location. */
  abstract validateCheckoutBelongsToSale(
    sale: SaleState,
    checkout: CheckoutState,
  ): void;

  /** PM-08: the sale is PENDING_PAYMENT. */
  abstract validateSaleIsPendingPayment(sale: SaleState): void;

  /** PM-09: the checkout is PREPARED. */
  abstract validateCheckoutIsPrepared(checkout: CheckoutState): void;

  /** PM-10: the checkout requires a positive amount. */
  abstract validatePaymentIsRequired(checkout: CheckoutState): void;

  /** PM-11: the checkout amount equals the locked sale total. */
  abstract validateCheckoutAmountMatchesSale(
    sale: SaleState,
    checkout: CheckoutState,
  ): void;

  /** PM-12: the sale and checkout currencies are the same. */
  abstract validateCurrenciesMatch(
    sale: SaleState,
    checkout: CheckoutState,
  ): void;

  /** Payments can be taken in the checkout currency. */
  abstract validateCheckoutCurrencyIsPayable(checkout: CheckoutState): void;

  /**
   * A list of valid Payment States, no two sharing a payment id.
   * @throws InvalidPaymentStateError if a record is invalid.
   */
  abstract validatePaymentCollection(payments: readonly PaymentState[]): void;

  /** PM-02: no record uses this payment id. */
  abstract validatePaymentIdIsUnique(
    paymentId: string,
    payments: readonly PaymentState[],
  ): void;

  /** PMI-02: the attempt belongs to the checkout's sale. */
  abstract validatePaymentSaleMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void;

  /** PMI-03: the attempt requires the checkout's amount. */
  abstract validatePaymentAmountMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void;

  /** PMI-04: the attempt uses the checkout's currency. */
  abstract validatePaymentCurrencyMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void;

  /** PMI-06: at most one of the checkout's attempts succeeded. */
  abstract validateAtMostOneSuccessfulPayment(
    checkoutPayments: readonly PaymentState[],
  ): void;

  /** PM-14: none of the checkout's attempts succeeded. */
  abstract validateCheckoutIsNotPaid(
    checkoutPayments: readonly PaymentState[],
  ): void;

  /**
   * PM-13: none of the checkout's attempts is unresolved (PENDING,
   * PROCESSING or UNCERTAIN, as the Payment Lifecycle Manager defines it).
   */
  abstract validateNoUnresolvedPayment(
    checkoutPayments: readonly PaymentState[],
  ): void;
}
