/** Moves an eligible PENDING payment attempt into monetary execution. */
export interface StartPaymentCommand {
  readonly paymentId: string;
}
