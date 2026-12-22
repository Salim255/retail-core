import { InventoryStockStateServiceImpl } from '../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStatus } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import { StockChangeReason } from '../types/inventory-stock-manager.types.js';
import { InventoryStockManagerServiceImpl } from './inventory-stock-manager.implementation.service.js';
import { StockAdjustmentServiceImpl } from './stock-adjustment/stock-adjustment.implementation.service.js';
import { StockChangeValidationServiceImpl } from './stock-change-validation/stock-change-validation.implementation.service.js';
import { StockReceivingServiceImpl } from './stock-receiving/stock-receiving.implementation.service.js';
import { StockRemovalServiceImpl } from './stock-removal/stock-removal.implementation.service.js';

describe('InventoryStockManagerServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const creation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    creation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const transition = new StockStateTransitionServiceImpl(
    stateInvariants,
    creation,
  );
  const changeValidation = new StockChangeValidationServiceImpl();
  const manager = new InventoryStockManagerServiceImpl(
    new StockReceivingServiceImpl(changeValidation, stockState, transition),
    new StockRemovalServiceImpl(changeValidation, stockState, transition),
    new StockAdjustmentServiceImpl(changeValidation, stockState, transition),
  );

  it('runs a receive, remove and count cycle end to end', () => {
    const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
    const empty = stockState.createStockState(identity);

    const received = manager.receiveStock(empty, {
      quantity: 50,
      reason: StockChangeReason.PURCHASE_RECEIPT,
    });
    const sold = manager.removeStock(received.state, {
      quantity: 8,
      reason: StockChangeReason.SALE,
    });
    const counted = manager.adjustStockToCountedQuantity(sold.state, {
      countedQuantity: 41,
      reason: StockChangeReason.INVENTORY_COUNT,
    });

    expect(counted.state).toEqual({
      ...identity,
      physicalQuantity: 41,
      reservedQuantity: 0,
    });
    expect(counted.change.quantityDelta).toBe(-1);
    expect(stockState.getStockStatus(counted.state)).toBe(
      StockStatus.AVAILABLE,
    );
    expect(empty.physicalQuantity).toBe(0);
    expect(received.state.physicalQuantity).toBe(50);
  });
});
