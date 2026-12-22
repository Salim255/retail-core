/** Terminates a PENDING payment before any execution. */
export interface CancelPaymentCommand {
  readonly paymentId: string;
}
