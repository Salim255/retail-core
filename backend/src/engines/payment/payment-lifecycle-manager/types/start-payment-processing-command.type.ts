/** Moves a PENDING payment into execution. */
export interface StartPaymentProcessingCommand {
  readonly paymentId: string;
}
