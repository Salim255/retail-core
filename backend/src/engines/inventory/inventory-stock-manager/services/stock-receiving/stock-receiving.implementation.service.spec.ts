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
import { StockReceivingServiceImpl } from './stock-receiving.implementation.service.js';

describe('StockReceivingServiceImpl', () => {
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
  const receiving = new StockReceivingServiceImpl(
    changeValidation,
    stockState,
    transition,
  );
  const receipt = (quantity: number) => ({
    quantity,
    reason: StockChangeReason.PURCHASE_RECEIPT,
  });

  it('increases physical quantity and keeps reserved quantity', () => {
    const { state } = receiving.receiveStock(stateOf(100, 20), receipt(10));
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 110,
      reservedQuantity: 20,
    });
  });

  it('receives into an empty stock state', () => {
    const { state } = receiving.receiveStock(stateOf(0), receipt(5));
    expect(state.physicalQuantity).toBe(5);
  });

  it('records how and why the stock changed', () => {
    const { change } = receiving.receiveStock(stateOf(100), {
      quantity: 3,
      reason: StockChangeReason.CUSTOMER_RETURN,
    });
    expect(change).toEqual({
      type: StockChangeType.INCOMING,
      reason: StockChangeReason.CUSTOMER_RETURN,
      quantityDelta: 3,
      physicalQuantityBefore: 100,
      physicalQuantityAfter: 103,
    });
  });

  it('leaves the original state unchanged and returns frozen results', () => {
    const original = stateOf(100);
    const result = receiving.receiveStock(original, receipt(10));
    expect(original.physicalQuantity).toBe(100);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.change)).toBe(true);
    expect(Object.isFrozen(result.state)).toBe(true);
  });

  it('rejects an outgoing reason', () => {
    expect(() =>
      receiving.receiveStock(stateOf(1), {
        quantity: 1,
        reason: StockChangeReason.SALE,
      }),
    ).toThrow(
      expect.objectContaining({
        code: StockChangeErrorCode.REASON_NOT_ALLOWED,
      }),
    );
  });

  it('rejects a result above the largest safe integer', () => {
    expect(() =>
      receiving.receiveStock(stateOf(Number.MAX_SAFE_INTEGER), receipt(1)),
    ).toThrow(
      expect.objectContaining({
        code: StockChangeErrorCode.RESULTING_QUANTITY_TOO_LARGE,
      }),
    );
  });

  it('rejects an invalid stock state', () => {
    expect(() => receiving.receiveStock(invalidState, receipt(1))).toThrow(
      InvalidStockStateError,
    );
  });
});
