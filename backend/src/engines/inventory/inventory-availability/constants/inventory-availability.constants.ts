import { AvailabilityErrorCode } from '../types/inventory-availability.types.js';

export const AVAILABILITY_ERROR_MESSAGES: Readonly<
  Record<AvailabilityErrorCode, string>
> = Object.freeze({
  [AvailabilityErrorCode.INVALID_REQUESTED_QUANTITY]:
    'Requested quantity must be a positive safe integer',
});
