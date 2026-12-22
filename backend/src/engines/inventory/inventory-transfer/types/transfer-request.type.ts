/** A request to move stock of one product between two locations. */
export interface TransferRequest {
  /** Caller-supplied id of the transfer, e.g. a transfer order number. */
  readonly transferId: string;
  /** Units to move; a positive safe integer. */
  readonly quantity: number;
}
