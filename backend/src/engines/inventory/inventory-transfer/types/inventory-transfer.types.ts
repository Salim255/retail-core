import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';

/** A request to move stock of one product between two locations. */
export interface TransferRequest {
  /** Caller-supplied id of the transfer, e.g. a transfer order number. */
  readonly transferId: string;
  /** Units to move; a positive safe integer. */
  readonly quantity: number;
}

/** Describes a completed transfer. */
export interface StockTransfer {
  readonly transferId: string;
  readonly productId: string;
  readonly sourceLocationId: string;
  readonly destinationLocationId: string;
  readonly quantity: number;
}

/** The outcome of a transfer: both new stock states and what moved. */
export interface TransferResult {
  readonly source: StockState;
  readonly destination: StockState;
  readonly transfer: StockTransfer;
}

/** Identifies which transfer rule was violated. */
export enum TransferErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  INVALID_TRANSFER_ID = 'INVALID_TRANSFER_ID',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  PRODUCT_MISMATCH = 'PRODUCT_MISMATCH',
  SAME_LOCATION = 'SAME_LOCATION',
  INSUFFICIENT_AVAILABLE_STOCK = 'INSUFFICIENT_AVAILABLE_STOCK',
  RESULTING_QUANTITY_TOO_LARGE = 'RESULTING_QUANTITY_TOO_LARGE',
}
