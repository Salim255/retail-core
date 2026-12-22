import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeErrorCode } from '../../types/stock-change-error-code.enum.js';
import { StockChangeReason } from '../../types/stock-change-reason.enum.js';
import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockChangeValidationServiceImpl } from '../stock-change-validation/stock-change-validation.implementation.service.js';
import { StockAdjustmentServiceImpl } from './stock-adjustment.implementation.service.js';

describe('StockAdjustmentServiceImpl', () => {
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
  const adjustment = new StockAdjustmentServiceImpl(
    changeValidation,
    stockState,
    transition,
  );
  const counted = (countedQuantity: number) => ({
    countedQuantity,
    reason: StockChangeReason.INVENTORY_COUNT,
  });

  it.each([
    ['up', 100, 104, 4],
    ['down', 100, 97, -3],
    ['to the same quantity', 100, 100, 0],
  ])('adjusts %s and records the change', (_, before, after, delta) => {
    const { state, change } = adjustment.adjustStockToCountedQuantity(
      stateOf(before, 20),
      counted(after),
    );
    expect(state).toEqual({
      ...identity,
      physicalQuantity: after,
      reservedQuantity: 20,
    });
    expect(change).toEqual({
      type: StockChangeType.ADJUSTMENT,
      reason: StockChangeReason.INVENTORY_COUNT,
      quantityDelta: delta,
      physicalQuantityBefore: before,
      physicalQuantityAfter: after,
    });
  });

  it('adjusts to zero when nothing is reserved', () => {
    const { state } = adjustment.adjustStockToCountedQuantity(
      stateOf(7),
      counted(0),
    );
    expect(state.physicalQuantity).toBe(0);
  });

  it('accepts a count equal to the reserved quantity', () => {
    const { state } = adjustment.adjustStockToCountedQuantity(
      stateOf(100, 20),
      counted(20),
    );
    expect(state.physicalQuantity).toBe(20);
  });

  it('rejects a count below the reserved quantity', () => {
    const original = stateOf(100, 20);
    expect(() =>
      adjustment.adjustStockToCountedQuantity(original, counted(19)),
    ).toThrow(
      expect.objectContaining({
        code: StockChangeErrorCode.COUNT_BELOW_RESERVED,
      }),
    );
    expect(original.physicalQuantity).toBe(100);
  });

  it('rejects a reason other than INVENTORY_COUNT', () => {
    expect(() =>
      adjustment.adjustStockToCountedQuantity(stateOf(10), {
        countedQuantity: 5,
        reason: StockChangeReason.LOSS,
      }),
    ).toThrow(
      expect.objectContaining({
        code: StockChangeErrorCode.REASON_NOT_ALLOWED,
      }),
    );
  });

  it('returns frozen results', () => {
    const result = adjustment.adjustStockToCountedQuantity(
      stateOf(10),
      counted(12),
    );
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.change)).toBe(true);
    expect(Object.isFrozen(result.state)).toBe(true);
  });

  it('rejects an invalid stock state', () => {
    expect(() =>
      adjustment.adjustStockToCountedQuantity(invalidState, counted(1)),
    ).toThrow(InvalidStockStateError);
  });
});
