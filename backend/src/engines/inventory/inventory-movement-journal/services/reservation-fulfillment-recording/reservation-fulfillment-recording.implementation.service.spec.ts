import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { ReservationResult } from '../../../inventory-reservation/types/reservation-result.type.js';
import { ReservationStatus } from '../../../inventory-reservation/types/reservation-status.enum.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { ReservationMovementReason } from '../../types/reservation-movement-reason.enum.js';
import { MovementJournalCreationServiceImpl } from '../movement-journal-creation/movement-journal-creation.implementation.service.js';
import { MovementValidationServiceImpl } from '../movement-validation/movement-validation.implementation.service.js';
import { ReservationFulfillmentRecordingServiceImpl } from './reservation-fulfillment-recording.implementation.service.js';

describe('ReservationFulfillmentRecordingServiceImpl', () => {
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

  /** A reservation result after fulfilling `quantity` units. */
  const fulfillment = (
    physicalAfter: number,
    quantity: number,
    status = ReservationStatus.FULFILLED,
  ): ReservationResult => ({
    state: stateOf(physicalAfter),
    reservation: {
      reservationId: 'ORDER-1',
      ...identity,
      quantity,
      status,
    },
  });
  const invalidState = {
    ...identity,
    physicalQuantity: 1,
    reservedQuantity: 5,
  } as StockState;
  const errorWith = (code: MovementJournalErrorCode) =>
    expect.objectContaining({ code });
  const recording = new ReservationFulfillmentRecordingServiceImpl(validation);

  it('records the stock that left with the reservation id as reference', () => {
    const journal = recording.recordReservationFulfillment(
      journalAt(100),
      fulfillment(80, 20),
    );
    expect(journal.entries).toEqual([
      {
        sequenceNumber: 1,
        type: StockChangeType.OUTGOING,
        reason: ReservationMovementReason.RESERVATION_FULFILLMENT,
        quantityDelta: -20,
        physicalQuantityBefore: 100,
        physicalQuantityAfter: 80,
        reference: 'ORDER-1',
      },
    ]);
  });

  it.each([ReservationStatus.ACTIVE, ReservationStatus.RELEASED])(
    'does not record a %s reservation',
    (status) => {
      expect(() =>
        recording.recordReservationFulfillment(
          journalAt(100),
          fulfillment(80, 20, status),
        ),
      ).toThrow(errorWith(MovementJournalErrorCode.NOT_A_FULFILLMENT));
    },
  );

  it('rejects a fulfillment that does not continue the journal', () => {
    expect(() =>
      recording.recordReservationFulfillment(
        journalAt(90),
        fulfillment(80, 20),
      ),
    ).toThrow(errorWith(MovementJournalErrorCode.MOVEMENT_OUT_OF_SEQUENCE));
  });

  it('never modifies the given journal', () => {
    const original = journalAt(100);
    recording.recordReservationFulfillment(original, fulfillment(80, 20));
    expect(original.entries).toHaveLength(0);
  });

  it('rejects an invalid state', () => {
    expect(() =>
      recording.recordReservationFulfillment(journalAt(100), {
        ...fulfillment(80, 20),
        state: invalidState,
      }),
    ).toThrow(InvalidStockStateError);
  });
});
