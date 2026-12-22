/** Request to permanently terminate an eligible purchase. */
export interface CancelSaleCommand {
  /** The sale the command is meant for; must match the current state. */
  readonly saleId: string;
}
