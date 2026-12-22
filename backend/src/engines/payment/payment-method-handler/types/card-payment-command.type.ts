/**
 * A request to charge the card for a payment. There is no amount: the
 * charge always equals the payment's required amount. There are no card
 * numbers, expiry dates or security codes: card payments are simulated.
 */
export interface CardPaymentCommand {
  readonly paymentId: string;
}
