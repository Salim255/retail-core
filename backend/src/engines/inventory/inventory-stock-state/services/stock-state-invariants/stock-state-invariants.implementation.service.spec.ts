import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import { StockState } from '../../types/stock-state.type.js';
import { StockStateErrorCode } from '../../types/stock-state-error-code.enum.js';
import { StockStateInvariantsServiceImpl } from './stock-state-invariants.implementation.service.js';

describe('StockStateInvariantsServiceImpl', () => {
  const invariants = new StockStateInvariantsServiceImpl();
  const valid: StockState = {
    productId: 'PRODUCT-1',
    locationId: 'WH-1',
    physicalQuantity: 10,
    reservedQuantity: 4,
  };

  const expectRejected = (state: unknown, code: StockStateErrorCode) =>
    expect(() => invariants.validateStockState(state as StockState)).toThrow(
      expect.objectContaining({ name: InvalidStockStateError.name, code }),
    );

  it('accepts a valid state', () => {
    expect(() => invariants.validateStockState(valid)).not.toThrow();
  });

  it('accepts zero quantities and the largest safe integer', () => {
    const max = Number.MAX_SAFE_INTEGER;
    expect(() =>
      invariants.validateStockState({
        ...valid,
        physicalQuantity: 0,
        reservedQuantity: 0,
      }),
    ).not.toThrow();
    expect(() =>
      invariants.validateStockState({
        ...valid,
        physicalQuantity: max,
        reservedQuantity: max,
      }),
    ).not.toThrow();
  });

  it('accepts identifiers with surrounding spaces as they are', () => {
    expect(() =>
      invariants.validateStockState({ ...valid, productId: ' P ' }),
    ).not.toThrow();
  });

  it.each([null, undefined, 'state', 42])('rejects non-object %j', (state) => {
    expectRejected(state, StockStateErrorCode.INVALID_STOCK_STATE);
  });

  it.each(['', '   ', undefined, 42])('rejects product id %j', (productId) => {
    expectRejected(
      { ...valid, productId },
      StockStateErrorCode.INVALID_PRODUCT_ID,
    );
  });

  it.each(['', '   ', undefined, 42])(
    'rejects location id %j',
    (locationId) => {
      expectRejected(
        { ...valid, locationId },
        StockStateErrorCode.INVALID_LOCATION_ID,
      );
    },
  );

  const invalidQuantities: [string, unknown][] = [
    ['negative', -1],
    ['fractional', 1.5],
    ['NaN', Number.NaN],
    ['infinite', Number.POSITIVE_INFINITY],
    ['negative infinite', Number.NEGATIVE_INFINITY],
    ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
    ['non-number', '5'],
  ];

  it.each(invalidQuantities)('rejects a %s physical quantity', (_, value) => {
    expectRejected(
      { ...valid, physicalQuantity: value },
      StockStateErrorCode.INVALID_PHYSICAL_QUANTITY,
    );
  });

  it.each(invalidQuantities)('rejects a %s reserved quantity', (_, value) => {
    expectRejected(
      { ...valid, reservedQuantity: value },
      StockStateErrorCode.INVALID_RESERVED_QUANTITY,
    );
  });

  it('rejects a reserved quantity exceeding physical quantity', () => {
    expectRejected(
      { ...valid, physicalQuantity: 10, reservedQuantity: 11 },
      StockStateErrorCode.RESERVED_EXCEEDS_PHYSICAL,
    );
  });
});
