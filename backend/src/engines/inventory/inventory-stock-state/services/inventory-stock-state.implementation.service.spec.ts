import { StockStatus } from '../types/inventory-stock-state.types.js';
import { InventoryStockStateServiceImpl } from './inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from './stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from './stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateValidationServiceImpl } from './stock-state-validation/stock-state-validation.implementation.service.js';

describe('InventoryStockStateServiceImpl', () => {
  const validation = new StockStateValidationServiceImpl();
  const service = new InventoryStockStateServiceImpl(
    validation,
    new StockStateCreationServiceImpl(validation),
    new StockStateDerivedPropertiesServiceImpl(validation),
  );

  it('exposes the public operations end to end', () => {
    const state = service.createStockState(
      { productId: 'PRODUCT-1', locationId: 'WH-1' },
      { physicalQuantity: 100, reservedQuantity: 20 },
    );
    expect(() => service.validateStockState(state)).not.toThrow();
    expect(service.getStockIdentity(state)).toEqual({
      productId: 'PRODUCT-1',
      locationId: 'WH-1',
    });
    expect(service.getAvailableQuantity(state)).toBe(80);
    expect(service.getStockStatus(state)).toBe(StockStatus.PARTIALLY_RESERVED);
  });

  it('does not expose quantity transitions', () => {
    expect('transitionStockState' in service).toBe(false);
  });
});
