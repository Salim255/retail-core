/** Request to return a safely abandoned checkout to an editable state. */
export interface ReopenSaleCommand {
  /** The sale the command is meant for; must match the current state. */
  readonly saleId: string;
}
