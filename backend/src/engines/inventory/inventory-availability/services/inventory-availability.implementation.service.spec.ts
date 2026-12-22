import { InventoryStockStateServiceImpl } from '../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from './available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from './inventory-availability.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from './requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from './stock-availability-check/stock-availability-check.implementation.service.js';

describe('InventoryAvailabilityServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const calculation = new AvailableQuantityCalculationServiceImpl(stockState);
  const availability = new InventoryAvailabilityServiceImpl(
    calculation,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      calculation,
    ),
  );

  it('answers the three availability questions end to end', () => {
    const state = creation.createStockState(
      { productId: 'PRODUCT-1', locationId: 'WH-1' },
      { physicalQuantity: 100, reservedQuantity: 20 },
    );

    expect(availability.getAvailableQuantity(state)).toBe(80);
    expect(availability.hasAvailableStock(state)).toBe(true);
    expect(availability.hasSufficientStock(state, 80)).toBe(true);
    expect(availability.hasSufficientStock(state, 81)).toBe(false);
  });

  it('never modifies the stock state it reads', () => {
    const state = creation.createStockState(
      { productId: 'PRODUCT-1', locationId: 'WH-1' },
      { physicalQuantity: 10, reservedQuantity: 3 },
    );
    const snapshot = { ...state };

    availability.getAvailableQuantity(state);
    availability.hasAvailableStock(state);
    availability.hasSufficientStock(state, 5);

    expect(state).toEqual(snapshot);
  });
});
