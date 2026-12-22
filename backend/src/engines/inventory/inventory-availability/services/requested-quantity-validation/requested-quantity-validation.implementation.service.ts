import { InvalidAvailabilityRequestError } from '../../errors/inventory-availability.errors.js';
import { AvailabilityErrorCode } from '../../types/inventory-availability.types.js';
import { isPositiveSafeInteger } from '../../utils/inventory-availability.utils.js';
import { RequestedQuantityValidationService } from './requested-quantity-validation.interface.service.js';

export class RequestedQuantityValidationServiceImpl extends RequestedQuantityValidationService {
  validateRequestedQuantity(requestedQuantity: number): void {
    if (!isPositiveSafeInteger(requestedQuantity)) {
      throw new InvalidAvailabilityRequestError(
        AvailabilityErrorCode.INVALID_REQUESTED_QUANTITY,
      );
    }
  }
}
