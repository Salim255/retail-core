/** Request to finalize a successfully paid purchase. */
export interface CompleteSaleCommand {
  /** The sale the command is meant for; must match the current state. */
  readonly saleId: string;
}
