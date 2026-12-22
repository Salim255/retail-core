import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateValidationServiceImpl } from '../../../inventory-stock-state/services/stock-state-validation/stock-state-validation.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { InvalidAvailabilityRequestError } from '../../errors/inventory-availability.errors.js';
import { AvailableQuantityCalculationServiceImpl } from '../available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from './stock-availability-check.implementation.service.js';

describe('StockAvailabilityCheckServiceImpl', () => {
  const stateValidation = new StockStateValidationServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateValidation);
  const stockState = new InventoryStockStateServiceImpl(
    stateValidation,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateValidation),
  );
  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    creation.createStockState(identity, { physicalQuantity, reservedQuantity });
  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const check = new StockAvailabilityCheckServiceImpl(
    new RequestedQuantityValidationServiceImpl(),
    new AvailableQuantityCalculationServiceImpl(stockState),
  );

  describe('hasAvailableStock', () => {
    it.each([
      ['empty stock', 0, 0, false],
      ['fully reserved stock', 10, 10, false],
      ['partly reserved stock', 10, 9, true],
      ['unreserved stock', 10, 0, true],
    ])('is %s -> %s', (_, physical, reserved, expected) => {
      expect(check.hasAvailableStock(stateOf(physical, reserved))).toBe(
        expected,
      );
    });

    it('rejects an invalid stock state', () => {
      expect(() => check.hasAvailableStock(invalidState)).toThrow(
        InvalidStockStateError,
      );
    });
  });

  describe('hasSufficientStock', () => {
    it('is true when available stock exceeds the request', () => {
      expect(check.hasSufficientStock(stateOf(100, 20), 50)).toBe(true);
    });

    it('is true when available stock exactly matches the request', () => {
      expect(check.hasSufficientStock(stateOf(100, 20), 80)).toBe(true);
    });

    it('is false when the request needs reserved stock', () => {
      expect(check.hasSufficientStock(stateOf(100, 20), 81)).toBe(false);
    });

    it('is false for empty or fully reserved stock', () => {
      expect(check.hasSufficientStock(stateOf(0), 1)).toBe(false);
      expect(check.hasSufficientStock(stateOf(10, 10), 1)).toBe(false);
    });

    it('rejects an invalid requested quantity', () => {
      expect(() => check.hasSufficientStock(stateOf(10), 0)).toThrow(
        InvalidAvailabilityRequestError,
      );
    });

    it('checks the requested quantity before the state', () => {
      expect(() => check.hasSufficientStock(invalidState, -1)).toThrow(
        InvalidAvailabilityRequestError,
      );
    });

    it('rejects an invalid stock state', () => {
      expect(() => check.hasSufficientStock(invalidState, 1)).toThrow(
        InvalidStockStateError,
      );
    });
  });
});
