/**
 * The cash the customer hands over for a payment. The required amount
 * comes from Payment State; the caller never decides the applied amount
 * or the change.
 */
export interface CashPaymentCommand {
  readonly paymentId: string;
  /** Cash tendered by the customer, in cents. */
  readonly tenderedAmount: number;
}
