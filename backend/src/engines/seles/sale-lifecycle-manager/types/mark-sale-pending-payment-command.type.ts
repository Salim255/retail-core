/** Request to move a prepared OPEN sale into the payment stage. */
export interface MarkSalePendingPaymentCommand {
  /** The sale the command is meant for; must match the current state. */
  readonly saleId: string;
}
