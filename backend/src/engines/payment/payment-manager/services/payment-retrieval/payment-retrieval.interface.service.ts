import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';

/**
 * Payment Retrieval: read-only access to payment attempts and their
 * history. Nothing is modified and no money moves. Ambiguous records are
 * an integrity error, never resolved by picking one.
 */
export abstract class PaymentRetrievalService {
  /**
   * The payment with this id, or undefined if there is none.
   * @throws InvalidPaymentManagementError: INVALID_PAYMENT_ID,
   *   INVALID_PAYMENT_COLLECTION, or DUPLICATE_PAYMENT_RECORD if two
   *   records share an id.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract findPaymentById(
    paymentId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined;

  /**
   * Every attempt of the checkout, failed and cancelled included, in
   * collection order; empty if there is none.
   * @throws InvalidPaymentManagementError: INVALID_CHECKOUT_ID,
   *   INVALID_PAYMENT_COLLECTION or DUPLICATE_PAYMENT_RECORD.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract getCheckoutPayments(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): readonly PaymentState[];

  /**
   * The checkout's successful payment, or undefined if there is none.
   * @throws InvalidPaymentManagementError: MULTIPLE_SUCCESSFUL_PAYMENTS
   *   if more than one succeeded, or as getCheckoutPayments.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract findSuccessfulCheckoutPayment(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined;
}
