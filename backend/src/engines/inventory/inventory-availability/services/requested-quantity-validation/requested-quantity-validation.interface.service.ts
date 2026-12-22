/**
 * Requested Quantity Validation: checks the quantity a caller asks about
 * before any availability is calculated.
 *
 * Rule: a requested quantity is a positive safe integer. Zero, negative,
 * fractional, NaN, infinite and unsafe values are rejected, never corrected.
 */
export abstract class RequestedQuantityValidationService {
  /**
   * Verifies that a requested quantity is a positive safe integer.
   * @throws InvalidAvailabilityRequestError if it is not.
   */
  abstract validateRequestedQuantity(requestedQuantity: number): void;
}
