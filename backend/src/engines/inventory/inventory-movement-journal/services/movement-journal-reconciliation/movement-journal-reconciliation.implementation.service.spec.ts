import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeReason } from '../../../inventory-stock-manager/types/stock-change-reason.enum.js';
import { StockChangeResult } from '../../../inventory-stock-manager/types/stock-change-result.type.js';
import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { MovementJournalCreationServiceImpl } from '../movement-journal-creation/movement-journal-creation.implementation.service.js';
import { MovementValidationServiceImpl } from '../movement-validation/movement-validation.implementation.service.js';
import { StockChangeRecordingServiceImpl } from '../stock-change-recording/stock-change-recording.implementation.service.js';
import { MovementJournalReconciliationServiceImpl } from './movement-journal-reconciliation.implementation.service.js';

describe('MovementJournalReconciliationServiceImpl', () => {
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

  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const errorWith = (code: MovementJournalErrorCode) =>
    expect.objectContaining({ code });
  const recording = new StockChangeRecordingServiceImpl(validation);
  const reconciliation = new MovementJournalReconciliationServiceImpl(
    validation,
    stockState,
  );
  const journalFrom100To140 = () => {
    let journal = journalAt(100);
    journal = recording.recordStockChange(journal, receipt(100, 150));
    return recording.recordStockChange(
      journal,
      stockChange(150, 140, StockChangeType.OUTGOING, StockChangeReason.SALE),
    );
  };

  it('replays the opening quantity plus every delta', () => {
    expect(
      reconciliation.calculateJournaledPhysicalQuantity(journalFrom100To140()),
    ).toBe(140);
  });

  it('returns the opening quantity for an empty journal', () => {
    expect(
      reconciliation.calculateJournaledPhysicalQuantity(journalAt(7)),
    ).toBe(7);
  });

  it('is reconciled when the history explains the current quantity', () => {
    expect(
      reconciliation.isJournalReconciledWithStockState(
        journalFrom100To140(),
        stateOf(140, 20),
      ),
    ).toBe(true);
  });

  it('is not reconciled when a change was not recorded', () => {
    expect(
      reconciliation.isJournalReconciledWithStockState(
        journalFrom100To140(),
        stateOf(145),
      ),
    ).toBe(false);
  });

  it('rejects comparing with another stock position', () => {
    expect(() =>
      reconciliation.isJournalReconciledWithStockState(
        journalAt(0),
        stateCreation.createStockState({ ...identity, locationId: 'WH-2' }),
      ),
    ).toThrow(errorWith(MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH));
  });

  it('rejects an invalid journal or state', () => {
    expect(() =>
      reconciliation.calculateJournaledPhysicalQuantity({
        ...journalAt(0),
        openingPhysicalQuantity: -1,
      }),
    ).toThrow(errorWith(MovementJournalErrorCode.INVALID_OPENING_QUANTITY));
    expect(() =>
      reconciliation.isJournalReconciledWithStockState(
        journalAt(1),
        invalidState,
      ),
    ).toThrow(InvalidStockStateError);
  });
});
