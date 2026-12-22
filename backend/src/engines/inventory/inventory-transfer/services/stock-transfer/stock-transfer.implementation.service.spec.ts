import { InventoryAvailabilityServiceImpl } from '../../../inventory-availability/services/inventory-availability.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../../inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { TransferErrorCode } from '../../types/inventory-transfer.types.js';
import { TransferInvariantsServiceImpl } from '../transfer-invariants/transfer-invariants.implementation.service.js';
import { StockTransferServiceImpl } from './stock-transfer.implementation.service.js';

describe('StockTransferServiceImpl', () => {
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
  const transfers = new StockTransferServiceImpl(
    new TransferInvariantsServiceImpl(),
    stockState,
    availability,
    new StockStateTransitionServiceImpl(stateInvariants, creation),
  );

  const stateAt = (
    locationId: string,
    physicalQuantity: number,
    reservedQuantity = 0,
  ) =>
    creation.createStockState(
      { productId: 'LAPTOP', locationId },
      { physicalQuantity, reservedQuantity },
    );
  const move = (quantity: number) => ({ transferId: 'T-1', quantity });
  const errorWith = (code: TransferErrorCode) =>
    expect.objectContaining({ code });
  const total = (...states: StockState[]) =>
    states.reduce((sum, state) => sum + state.physicalQuantity, 0);

  it('moves physical stock from source to destination', () => {
    const { source, destination } = transfers.transferStock(
      stateAt('WH-1', 100),
      stateAt('STORE-1', 10),
      move(30),
    );
    expect(source.physicalQuantity).toBe(70);
    expect(destination.physicalQuantity).toBe(40);
  });

  it('keeps the total physical quantity unchanged', () => {
    const before = [stateAt('WH-1', 100, 20), stateAt('STORE-1', 10, 5)];
    const { source, destination } = transfers.transferStock(
      before[0],
      before[1],
      move(30),
    );
    expect(total(source, destination)).toBe(total(...before));
  });

  it('keeps reserved quantities unchanged on both sides', () => {
    const { source, destination } = transfers.transferStock(
      stateAt('WH-1', 100, 20),
      stateAt('STORE-1', 10, 5),
      move(30),
    );
    expect(source.reservedQuantity).toBe(20);
    expect(destination.reservedQuantity).toBe(5);
  });

  it('transfers into an empty destination', () => {
    const { destination } = transfers.transferStock(
      stateAt('WH-1', 10),
      stateAt('STORE-1', 0),
      move(10),
    );
    expect(destination.physicalQuantity).toBe(10);
  });

  it('records what moved', () => {
    const { transfer } = transfers.transferStock(
      stateAt('WH-1', 100),
      stateAt('STORE-1', 0),
      move(30),
    );
    expect(transfer).toEqual({
      transferId: 'T-1',
      productId: 'LAPTOP',
      sourceLocationId: 'WH-1',
      destinationLocationId: 'STORE-1',
      quantity: 30,
    });
  });

  it('can move exactly the available stock but never reserved stock', () => {
    const source = stateAt('WH-1', 100, 20);
    expect(
      transfers.transferStock(source, stateAt('STORE-1', 0), move(80)).source,
    ).toMatchObject({ physicalQuantity: 20, reservedQuantity: 20 });
    expect(() =>
      transfers.transferStock(source, stateAt('STORE-1', 0), move(81)),
    ).toThrow(errorWith(TransferErrorCode.INSUFFICIENT_AVAILABLE_STOCK));
  });

  it('rejects a destination that would exceed the largest safe integer', () => {
    expect(() =>
      transfers.transferStock(
        stateAt('WH-1', 1),
        stateAt('STORE-1', Number.MAX_SAFE_INTEGER),
        move(1),
      ),
    ).toThrow(errorWith(TransferErrorCode.RESULTING_QUANTITY_TOO_LARGE));
  });

  it('leaves both original states unchanged, on success and on failure', () => {
    const source = stateAt('WH-1', 100);
    const destination = stateAt('STORE-1', 10);
    transfers.transferStock(source, destination, move(30));
    expect(() =>
      transfers.transferStock(source, destination, move(101)),
    ).toThrow();
    expect(source.physicalQuantity).toBe(100);
    expect(destination.physicalQuantity).toBe(10);
  });

  it('returns frozen results', () => {
    const result = transfers.transferStock(
      stateAt('WH-1', 10),
      stateAt('STORE-1', 0),
      move(1),
    );
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.source)).toBe(true);
    expect(Object.isFrozen(result.destination)).toBe(true);
    expect(Object.isFrozen(result.transfer)).toBe(true);
  });

  it('rejects an invalid route', () => {
    expect(() =>
      transfers.transferStock(stateAt('WH-1', 10), stateAt('WH-1', 0), move(1)),
    ).toThrow(errorWith(TransferErrorCode.SAME_LOCATION));
  });

  it('rejects an invalid source or destination state', () => {
    const invalid = {
      productId: 'LAPTOP',
      locationId: 'X',
      physicalQuantity: 1,
      reservedQuantity: 5,
    };
    expect(() =>
      transfers.transferStock(invalid, stateAt('STORE-1', 0), move(1)),
    ).toThrow(InvalidStockStateError);
    expect(() =>
      transfers.transferStock(stateAt('WH-1', 10), invalid, move(1)),
    ).toThrow(InvalidStockStateError);
  });

  it('checks the request before the states', () => {
    const invalid = {
      productId: 'LAPTOP',
      locationId: 'X',
      physicalQuantity: 1,
      reservedQuantity: 5,
    };
    expect(() =>
      transfers.transferStock(invalid, invalid, {
        transferId: '',
        quantity: 1,
      }),
    ).toThrow(errorWith(TransferErrorCode.INVALID_TRANSFER_ID));
  });
});
