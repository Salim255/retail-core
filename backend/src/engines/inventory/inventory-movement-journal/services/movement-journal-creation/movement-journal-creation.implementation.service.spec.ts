import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { MovementJournalErrorCode } from '../../types/inventory-movement-journal.types.js';
import { MovementJournalCreationServiceImpl } from './movement-journal-creation.implementation.service.js';
import { MovementValidationServiceImpl } from '../movement-validation/movement-validation.implementation.service.js';

describe('MovementJournalCreationServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const stateCreation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    stateCreation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const validation = new MovementValidationServiceImpl(stockState);
  const journalCreation = new MovementJournalCreationServiceImpl(validation);

  const identity = { productId: 'LAPTOP', locationId: 'WH-1' };
  const journalAt = (opening: number) =>
    journalCreation.createMovementJournal(identity, opening);

  const errorWith = (code: MovementJournalErrorCode) =>
    expect.objectContaining({ code });

  it('creates an empty journal at zero by default', () => {
    expect(journalCreation.createMovementJournal(identity)).toEqual({
      ...identity,
      openingPhysicalQuantity: 0,
      entries: [],
    });
  });

  it('creates an empty journal at an opening quantity', () => {
    const journal = journalAt(100);
    expect(journal.openingPhysicalQuantity).toBe(100);
    expect(journal.entries).toEqual([]);
  });

  it('returns a frozen journal', () => {
    const journal = journalAt(100);
    expect(Object.isFrozen(journal)).toBe(true);
    expect(Object.isFrozen(journal.entries)).toBe(true);
  });

  it.each([
    [
      { ...identity, productId: '' },
      0,
      MovementJournalErrorCode.INVALID_PRODUCT_ID,
    ],
    [
      { ...identity, locationId: ' ' },
      0,
      MovementJournalErrorCode.INVALID_LOCATION_ID,
    ],
    [identity, -1, MovementJournalErrorCode.INVALID_OPENING_QUANTITY],
    [identity, Number.NaN, MovementJournalErrorCode.INVALID_OPENING_QUANTITY],
  ])('rejects invalid input %#', (input, opening, code) => {
    expect(() => journalCreation.createMovementJournal(input, opening)).toThrow(
      errorWith(code),
    );
  });
});
