import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import { StockStateInvariantsServiceImpl } from '../stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateCreationServiceImpl } from './stock-state-creation.implementation.service.js';

describe('StockStateCreationServiceImpl', () => {
  const identity = { productId: 'PRODUCT-1', locationId: 'WH-1' };
  const creation = new StockStateCreationServiceImpl(
    new StockStateInvariantsServiceImpl(),
  );

  it('creates an empty stock state', () => {
    expect(creation.createStockState(identity)).toEqual({
      ...identity,
      physicalQuantity: 0,
      reservedQuantity: 0,
    });
  });

  it('creates a state with existing physical quantity', () => {
    expect(
      creation.createStockState(identity, {
        physicalQuantity: 100,
        reservedQuantity: 0,
      }),
    ).toEqual({ ...identity, physicalQuantity: 100, reservedQuantity: 0 });
  });

  it('creates a state with physical and reserved quantities', () => {
    expect(
      creation.createStockState(identity, {
        physicalQuantity: 100,
        reservedQuantity: 20,
      }),
    ).toEqual({ ...identity, physicalQuantity: 100, reservedQuantity: 20 });
  });

  it('creates independent states for the same product at different locations', () => {
    const atWh1 = creation.createStockState(identity, {
      physicalQuantity: 10,
      reservedQuantity: 0,
    });
    const atWh2 = creation.createStockState(
      { ...identity, locationId: 'WH-2' },
      { physicalQuantity: 3, reservedQuantity: 0 },
    );
    expect(atWh1).toMatchObject({ locationId: 'WH-1', physicalQuantity: 10 });
    expect(atWh2).toMatchObject({ locationId: 'WH-2', physicalQuantity: 3 });
  });

  it('is deterministic: identical inputs give equal states', () => {
    const quantities = { physicalQuantity: 5, reservedQuantity: 2 };
    expect(creation.createStockState(identity, quantities)).toEqual(
      creation.createStockState(identity, quantities),
    );
  });

  it('rejects invalid identity or quantities', () => {
    expect(() =>
      creation.createStockState({ ...identity, productId: ' ' }),
    ).toThrow(InvalidStockStateError);
    expect(() =>
      creation.createStockState(identity, {
        physicalQuantity: 1,
        reservedQuantity: 2,
      }),
    ).toThrow(InvalidStockStateError);
  });

  it('returns a frozen state that cannot be mutated', () => {
    const state = creation.createStockState(identity, {
      physicalQuantity: 10,
      reservedQuantity: 0,
    });
    expect(Object.isFrozen(state)).toBe(true);
    expect(() => {
      (state as { physicalQuantity: number }).physicalQuantity = 999;
    }).toThrow(TypeError);
    expect(() => {
      (state as { productId: string }).productId = 'OTHER';
    }).toThrow(TypeError);
    expect(state.physicalQuantity).toBe(10);
  });

  it('copies only known fields and is unaffected by later input changes', () => {
    const quantities = { physicalQuantity: 10, reservedQuantity: 0, extra: 1 };
    const state = creation.createStockState(identity, quantities);
    quantities.physicalQuantity = 999;
    expect(state).toEqual({
      ...identity,
      physicalQuantity: 10,
      reservedQuantity: 0,
    });
  });
});
