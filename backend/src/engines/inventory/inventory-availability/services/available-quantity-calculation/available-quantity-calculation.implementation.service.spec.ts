import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { AvailableQuantityCalculationServiceImpl } from './available-quantity-calculation.implementation.service.js';

describe('AvailableQuantityCalculationServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    creation.createStockState(identity, { physicalQuantity, reservedQuantity });
  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const calculation = new AvailableQuantityCalculationServiceImpl(stockState);

  it.each([
    ['empty stock', 0, 0, 0],
    ['nothing reserved', 10, 0, 10],
    ['partly reserved', 100, 20, 80],
    ['fully reserved', 10, 10, 0],
  ])('calculates %s', (_, physical, reserved, available) => {
    expect(
      calculation.calculateAvailableQuantity(stateOf(physical, reserved)),
    ).toBe(available);
  });

  it('rejects an invalid stock state', () => {
    expect(() => calculation.calculateAvailableQuantity(invalidState)).toThrow(
      InvalidStockStateError,
    );
  });
});
