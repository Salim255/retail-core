import { AVAILABILITY_ERROR_MESSAGES } from '../constants/inventory-availability.constants.js';
import { AvailabilityErrorCode } from '../types/inventory-availability.types.js';

/** Thrown when an availability question is asked with invalid input. */
export class InvalidAvailabilityRequestError extends Error {
  constructor(readonly code: AvailabilityErrorCode) {
    super(AVAILABILITY_ERROR_MESSAGES[code]);
    this.name = 'InvalidAvailabilityRequestError';
  }
}
