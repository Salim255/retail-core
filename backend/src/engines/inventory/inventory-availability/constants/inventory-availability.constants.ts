import { AvailabilityErrorCode } from '../types/availability-error-code.enum.js';

export const AVAILABILITY_ERROR_MESSAGES: Readonly<
  Record<AvailabilityErrorCode, string>
> = Object.freeze({
  [AvailabilityErrorCode.INVALID_REQUESTED_QUANTITY]:
    'Requested quantity must be a positive safe integer',
});
