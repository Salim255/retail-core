import { TRANSFER_ERROR_MESSAGES } from '../constants/inventory-transfer.constants.js';
import { TransferErrorCode } from '../types/transfer-error-code.enum.js';

/** Thrown when a requested transfer breaks a transfer rule. */
export class InvalidTransferError extends Error {
  constructor(readonly code: TransferErrorCode) {
    super(TRANSFER_ERROR_MESSAGES[code]);
    this.name = 'InvalidTransferError';
  }
}
