import { InventoryAvailabilityServiceImpl } from '../../inventory-availability/services/inventory-availability.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateValidationServiceImpl } from '../../inventory-stock-state/services/stock-state-validation/stock-state-validation.implementation.service.js';
import { InventoryTransferServiceImpl } from './inventory-transfer.implementation.service.js';
import { StockTransferServiceImpl } from './stock-transfer/stock-transfer.implementation.service.js';
import { TransferValidationServiceImpl } from './transfer-validation/transfer-validation.implementation.service.js';

describe('InventoryTransferServiceImpl', () => {
  const stateValidation = new StockStateValidationServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateValidation);
  const stockState = new InventoryStockStateServiceImpl(
    stateValidation,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateValidation),
  );
  const calculation = new AvailableQuantityCalculationServiceImpl(stockState);
  const availability = new InventoryAvailabilityServiceImpl(
    calculation,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      calculation,
    ),
  );
  const transfers = new InventoryTransferServiceImpl(
    new StockTransferServiceImpl(
      new TransferValidationServiceImpl(),
      stockState,
      availability,
      new StockStateTransitionServiceImpl(stateValidation, creation),
    ),
  );

  it('redistributes laptops from the warehouse to two stores', () => {
    const stateAt = (locationId: string, physicalQuantity: number) =>
      creation.createStockState(
        { productId: 'LAPTOP', locationId },
        { physicalQuantity, reservedQuantity: 0 },
      );
    let warehouse = stateAt('WH-1', 100);
    let storeA = stateAt('STORE-A', 0);
    let storeB = stateAt('STORE-B', 5);

    const toA = transfers.transferStock(warehouse, storeA, {
      transferId: 'T-1',
      quantity: 40,
    });
    warehouse = toA.source;
    storeA = toA.destination;

    const toB = transfers.transferStock(warehouse, storeB, {
      transferId: 'T-2',
      quantity: 25,
    });
    warehouse = toB.source;
    storeB = toB.destination;

    expect(warehouse.physicalQuantity).toBe(35);
    expect(storeA.physicalQuantity).toBe(40);
    expect(storeB.physicalQuantity).toBe(30);
    expect(
      warehouse.physicalQuantity +
        storeA.physicalQuantity +
        storeB.physicalQuantity,
    ).toBe(105);
  });
});
