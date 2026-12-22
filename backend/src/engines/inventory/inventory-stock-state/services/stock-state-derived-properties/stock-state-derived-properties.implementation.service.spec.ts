import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import { StockState } from '../../types/stock-state.type.js';
import { StockStatus } from '../../types/stock-status.enum.js';
import { StockStateInvariantsServiceImpl } from '../stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from './stock-state-derived-properties.implementation.service.js';

describe('StockStateDerivedPropertiesServiceImpl', () => {
  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const derived = new StockStateDerivedPropertiesServiceImpl(
    new StockStateInvariantsServiceImpl(),
  );
  const state = (physicalQuantity: number, reservedQuantity: number) => ({
    ...identity,
    physicalQuantity,
    reservedQuantity,
  });

  it('calculates available quantity', () => {
    expect(derived.getAvailableQuantity(state(100, 20))).toBe(80);
    expect(derived.getAvailableQuantity(state(10, 10))).toBe(0);
  });

  it.each([
    [StockStatus.EMPTY, 0, 0],
    [StockStatus.AVAILABLE, 10, 0],
    [StockStatus.PARTIALLY_RESERVED, 10, 4],
    [StockStatus.FULLY_RESERVED, 10, 10],
  ])('derives %s', (status, physical, reserved) => {
    expect(derived.getStockStatus(state(physical, reserved))).toBe(status);
  });

  it('returns a frozen copy of the stock identity', () => {
    const result = derived.getStockIdentity(state(5, 0));
    expect(result).toEqual(identity);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('rejects invalid states', () => {
    const invalid: StockState = state(1, 5);
    expect(() => derived.getAvailableQuantity(invalid)).toThrow(
      InvalidStockStateError,
    );
    expect(() => derived.getStockStatus(invalid)).toThrow(
      InvalidStockStateError,
    );
    expect(() => derived.getStockIdentity(invalid)).toThrow(
      InvalidStockStateError,
    );
  });
});
