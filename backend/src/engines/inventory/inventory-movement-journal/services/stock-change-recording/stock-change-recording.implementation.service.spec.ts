import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockChangeReason } from '../../../inventory-stock-manager/types/stock-change-reason.enum.js';
import { StockChangeResult } from '../../../inventory-stock-manager/types/stock-change-result.type.js';
import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { MovementJournalCreationServiceImpl } from '../movement-journal-creation/movement-journal-creation.implementation.service.js';
import { MovementValidationServiceImpl } from '../movement-validation/movement-validation.implementation.service.js';
import { StockChangeRecordingServiceImpl } from './stock-change-recording.implementation.service.js';

describe('StockChangeRecordingServiceImpl', () => {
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
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    stateCreation.createStockState(identity, {
      physicalQuantity,
      reservedQuantity,
    });
  const journalAt = (opening: number) =>
    journalCreation.createMovementJournal(identity, opening);

  /** A stock manager result moving physical stock from before to after. */
  const stockChange = (
    before: number,
    after: number,
    type: StockChangeType,
    reason: StockChangeReason,
    reservedQuantity = 0,
  ): StockChangeResult => ({
    state: stateOf(after, reservedQuantity),
    change: {
      type,
      reason,
      quantityDelta: after - before,
      physicalQuantityBefore: before,
      physicalQuantityAfter: after,
    },
  });
  const receipt = (before: number, after: number) =>
    stockChange(
      before,
      after,
      StockChangeType.INCOMING,
      StockChangeReason.PURCHASE_RECEIPT,
    );

  const errorWith = (code: MovementJournalErrorCode) =>
    expect.objectContaining({ code });
  const recording = new StockChangeRecordingServiceImpl(validation);

  it('records a change with its type, reason and quantities', () => {
    const journal = recording.recordStockChange(
      journalAt(100),
      receipt(100, 150),
    );
    expect(journal.entries).toEqual([
      {
        sequenceNumber: 1,
        type: StockChangeType.INCOMING,
        reason: StockChangeReason.PURCHASE_RECEIPT,
        quantityDelta: 50,
        physicalQuantityBefore: 100,
        physicalQuantityAfter: 150,
        reference: null,
      },
    ]);
  });

  it('records consecutive changes in order', () => {
    let journal = journalAt(100);
    journal = recording.recordStockChange(journal, receipt(100, 150));
    journal = recording.recordStockChange(
      journal,
      stockChange(150, 140, StockChangeType.OUTGOING, StockChangeReason.SALE),
    );
    journal = recording.recordStockChange(
      journal,
      stockChange(
        140,
        140,
        StockChangeType.ADJUSTMENT,
        StockChangeReason.INVENTORY_COUNT,
      ),
    );
    expect(journal.entries.map((e) => e.sequenceNumber)).toEqual([1, 2, 3]);
    expect(journal.entries.map((e) => e.quantityDelta)).toEqual([50, -10, 0]);
  });

  it('never modifies the given journal', () => {
    const original = journalAt(100);
    const next = recording.recordStockChange(original, receipt(100, 150));
    expect(original.entries).toHaveLength(0);
    expect(next).not.toBe(original);
    expect(Object.isFrozen(next.entries[0])).toBe(true);
  });

  it('rejects a change that does not continue the journal', () => {
    expect(() =>
      recording.recordStockChange(journalAt(100), receipt(90, 150)),
    ).toThrow(errorWith(MovementJournalErrorCode.MOVEMENT_OUT_OF_SEQUENCE));
  });

  it('rejects a change for another stock position', () => {
    const other = journalCreation.createMovementJournal(
      { ...identity, productId: 'PHONE' },
      100,
    );
    expect(() => recording.recordStockChange(other, receipt(100, 150))).toThrow(
      errorWith(MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH),
    );
  });

  it('checks the journal before the result', () => {
    expect(() =>
      recording.recordStockChange(
        { ...journalAt(0), productId: '' },
        null as unknown as StockChangeResult,
      ),
    ).toThrow(errorWith(MovementJournalErrorCode.INVALID_PRODUCT_ID));
  });
});
