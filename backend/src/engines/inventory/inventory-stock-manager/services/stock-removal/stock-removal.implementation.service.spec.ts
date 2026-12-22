import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockStatus } from '../../../inventory-stock-state/types/stock-status.enum.js';
import { StockChangeErrorCode } from '../../types/stock-change-error-code.enum.js';
import { StockChangeReason } from '../../types/stock-change-reason.enum.js';
import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockChangeValidationServiceImpl } from '../stock-change-validation/stock-change-validation.implementation.service.js';
import { StockRemovalServiceImpl } from './stock-removal.implementation.service.js';

describe('StockRemovalServiceImpl', () => {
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

  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    creation.createStockState(identity, { physicalQuantity, reservedQuantity });
  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const removal = new StockRemovalServiceImpl(
    changeValidation,
    stockState,
    transition,
  );
  const sale = (quantity: number) => ({
    quantity,
    reason: StockChangeReason.SALE,
  });
  const insufficient = expect.objectContaining({
    code: StockChangeErrorCode.INSUFFICIENT_AVAILABLE_STOCK,
  });

  it('decreases physical quantity and keeps reserved quantity', () => {
    const { state } = removal.removeStock(stateOf(100, 20), sale(30));
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 70,
      reservedQuantity: 20,
    });
  });

  it('records how and why the stock changed', () => {
    const { change } = removal.removeStock(stateOf(10), {
      quantity: 4,
      reason: StockChangeReason.DAMAGE,
    });
    expect(change).toEqual({
      type: StockChangeType.OUTGOING,
      reason: StockChangeReason.DAMAGE,
      quantityDelta: -4,
      physicalQuantityBefore: 10,
      physicalQuantityAfter: 6,
    });
  });

  it('removes exactly the available quantity, leaving reserved stock intact', () => {
    const { state } = removal.removeStock(stateOf(100, 20), sale(80));
    expect(state.physicalQuantity).toBe(20);
    expect(stockState.getStockStatus(state)).toBe(StockStatus.FULLY_RESERVED);
  });

  it('removes all stock when nothing is reserved', () => {
    const { state } = removal.removeStock(stateOf(5), sale(5));
    expect(stockState.getStockStatus(state)).toBe(StockStatus.EMPTY);
  });

  it('rejects removing reserved stock, even if physical stock is enough', () => {
    expect(() => removal.removeStock(stateOf(100, 20), sale(81))).toThrow(
      insufficient,
    );
  });

  it('rejects removing from empty stock', () => {
    expect(() => removal.removeStock(stateOf(0), sale(1))).toThrow(
      insufficient,
    );
  });

  it('leaves the original state unchanged after a rejected removal', () => {
    const original = stateOf(10, 5);
    expect(() => removal.removeStock(original, sale(6))).toThrow(insufficient);
    expect(original).toEqual({
      ...identity,
      physicalQuantity: 10,
      reservedQuantity: 5,
    });
  });

  it('rejects an incoming reason', () => {
    expect(() =>
      removal.removeStock(stateOf(10), {
        quantity: 1,
        reason: StockChangeReason.PURCHASE_RECEIPT,
      }),
    ).toThrow(
      expect.objectContaining({
        code: StockChangeErrorCode.REASON_NOT_ALLOWED,
      }),
    );
  });

  it('rejects an invalid stock state', () => {
    expect(() => removal.removeStock(invalidState, sale(1))).toThrow(
      InvalidStockStateError,
    );
  });
});
