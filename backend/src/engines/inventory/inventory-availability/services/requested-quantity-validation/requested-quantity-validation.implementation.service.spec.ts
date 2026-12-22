import { InvalidAvailabilityRequestError } from '../../errors/inventory-availability.errors.js';
import { AvailabilityErrorCode } from '../../types/inventory-availability.types.js';
import { RequestedQuantityValidationServiceImpl } from './requested-quantity-validation.implementation.service.js';

describe('RequestedQuantityValidationServiceImpl', () => {
  const validation = new RequestedQuantityValidationServiceImpl();

  it.each([1, 100, Number.MAX_SAFE_INTEGER])('accepts %s', (quantity) => {
    expect(() => validation.validateRequestedQuantity(quantity)).not.toThrow();
  });

  it.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 1.5],
    ['NaN', Number.NaN],
    ['infinite', Number.POSITIVE_INFINITY],
    ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
    ['non-number', '5'],
  ])('rejects a %s quantity', (_, quantity) => {
    expect(() =>
      validation.validateRequestedQuantity(quantity as number),
    ).toThrow(
      expect.objectContaining({
        name: InvalidAvailabilityRequestError.name,
        code: AvailabilityErrorCode.INVALID_REQUESTED_QUANTITY,
      }),
    );
  });
});
