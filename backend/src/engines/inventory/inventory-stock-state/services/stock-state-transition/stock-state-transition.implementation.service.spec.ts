import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import { StockQuantities } from '../../types/stock-quantities.type.js';
import { StockStateErrorCode } from '../../types/stock-state-error-code.enum.js';
import { StockStateCreationServiceImpl } from '../stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateTransitionServiceImpl } from './stock-state-transition.implementation.service.js';

describe('StockStateTransitionServiceImpl', () => {
  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const invariants = new StockStateInvariantsServiceImpl();
  const creation = new StockStateCreationServiceImpl(invariants);
  const transition = new StockStateTransitionServiceImpl(invariants, creation);

  const initialState = () =>
    creation.createStockState(identity, {
      physicalQuantity: 100,
      reservedQuantity: 20,
    });
  const originalValues = {
    ...identity,
    physicalQuantity: 100,
    reservedQuantity: 20,
  };

  it('transitions between valid states', () => {
    const next = transition.transitionStockState(initialState(), {
      physicalQuantity: 110,
      reservedQuantity: 20,
    });
    expect(next).toEqual({
      ...identity,
      physicalQuantity: 110,
      reservedQuantity: 20,
    });
  });

  it('preserves stock identity, even if the proposal carries another one', () => {
    const sneaky = {
      physicalQuantity: 5,
      reservedQuantity: 0,
      productId: 'OTHER',
      locationId: 'OTHER',
    } as StockQuantities;
    const next = transition.transitionStockState(initialState(), sneaky);
    expect(next).toMatchObject(identity);
  });

  it('leaves the original state unchanged after a successful transition', () => {
    const initial = initialState();
    const next = transition.transitionStockState(initial, {
      physicalQuantity: 110,
      reservedQuantity: 20,
    });
    expect(next).not.toBe(initial);
    expect(initial).toEqual(originalValues);
  });

  it('leaves the original state unchanged after a rejected transition', () => {
    const initial = initialState();
    expect(() =>
      transition.transitionStockState(initial, {
        physicalQuantity: 10,
        reservedQuantity: 20,
      }),
    ).toThrow(
      expect.objectContaining({
        code: StockStateErrorCode.RESERVED_EXCEEDS_PHYSICAL,
      }),
    );
    expect(initial).toEqual(originalValues);
  });

  it('rejects a transition from an invalid current state', () => {
    const invalid = { ...identity, physicalQuantity: 1, reservedQuantity: 5 };
    expect(() =>
      transition.transitionStockState(invalid, {
        physicalQuantity: 10,
        reservedQuantity: 0,
      }),
    ).toThrow(InvalidStockStateError);
  });

  it('returns a frozen state that cannot be mutated', () => {
    const next = transition.transitionStockState(initialState(), {
      physicalQuantity: 50,
      reservedQuantity: 0,
    });
    expect(Object.isFrozen(next)).toBe(true);
    expect(() => {
      (next as { reservedQuantity: number }).reservedQuantity = 999;
    }).toThrow(TypeError);
  });
});
