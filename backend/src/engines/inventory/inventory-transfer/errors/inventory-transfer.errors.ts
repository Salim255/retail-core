import { TRANSFER_ERROR_MESSAGES } from '../constants/inventory-transfer.constants.js';
import { TransferErrorCode } from '../types/inventory-transfer.types.js';

/** Thrown when a requested transfer breaks a transfer rule. */
export class InvalidTransferError extends Error {
  constructor(readonly code: TransferErrorCode) {
    super(TRANSFER_ERROR_MESSAGES[code]);
    this.name = 'InvalidTransferError';
  }
}
