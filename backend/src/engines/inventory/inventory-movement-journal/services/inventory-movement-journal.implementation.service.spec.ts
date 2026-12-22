import { InventoryAvailabilityServiceImpl } from '../../inventory-availability/services/inventory-availability.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryReservationServiceImpl } from '../../inventory-reservation/services/inventory-reservation.implementation.service.js';
import { ReservationFulfillmentServiceImpl } from '../../inventory-reservation/services/reservation-fulfillment/reservation-fulfillment.implementation.service.js';
import { ReservationReleaseServiceImpl } from '../../inventory-reservation/services/reservation-release/reservation-release.implementation.service.js';
import { ReservationValidationServiceImpl } from '../../inventory-reservation/services/reservation-validation/reservation-validation.implementation.service.js';
import { StockReservationServiceImpl } from '../../inventory-reservation/services/stock-reservation/stock-reservation.implementation.service.js';
import { InventoryStockManagerServiceImpl } from '../../inventory-stock-manager/services/inventory-stock-manager.implementation.service.js';
import { StockAdjustmentServiceImpl } from '../../inventory-stock-manager/services/stock-adjustment/stock-adjustment.implementation.service.js';
import { StockChangeValidationServiceImpl } from '../../inventory-stock-manager/services/stock-change-validation/stock-change-validation.implementation.service.js';
import { StockReceivingServiceImpl } from '../../inventory-stock-manager/services/stock-receiving/stock-receiving.implementation.service.js';
import { StockRemovalServiceImpl } from '../../inventory-stock-manager/services/stock-removal/stock-removal.implementation.service.js';
import { StockChangeReason } from '../../inventory-stock-manager/types/inventory-stock-manager.types.js';
import { InventoryStockStateServiceImpl } from '../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { ReservationMovementReason } from '../types/inventory-movement-journal.types.js';
import { InventoryMovementJournalServiceImpl } from './inventory-movement-journal.implementation.service.js';
import { MovementJournalCreationServiceImpl } from './movement-journal-creation/movement-journal-creation.implementation.service.js';
import { MovementJournalReconciliationServiceImpl } from './movement-journal-reconciliation/movement-journal-reconciliation.implementation.service.js';
import { MovementValidationServiceImpl } from './movement-validation/movement-validation.implementation.service.js';
import { ReservationFulfillmentRecordingServiceImpl } from './reservation-fulfillment-recording/reservation-fulfillment-recording.implementation.service.js';
import { StockChangeRecordingServiceImpl } from './stock-change-recording/stock-change-recording.implementation.service.js';

describe('InventoryMovementJournalServiceImpl', () => {
  // Stock State
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const stateCreation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    stateCreation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const transition = new StockStateTransitionServiceImpl(
    stateInvariants,
    stateCreation,
  );
  // Stock Manager
  const changeValidation = new StockChangeValidationServiceImpl();
  const stockManager = new InventoryStockManagerServiceImpl(
    new StockReceivingServiceImpl(changeValidation, stockState, transition),
    new StockRemovalServiceImpl(changeValidation, stockState, transition),
    new StockAdjustmentServiceImpl(changeValidation, stockState, transition),
  );
  // Availability + Reservation
  const calculation = new AvailableQuantityCalculationServiceImpl(stockState);
  const availability = new InventoryAvailabilityServiceImpl(
    calculation,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      calculation,
    ),
  );
  const reservationValidation = new ReservationValidationServiceImpl();
  const reservations = new InventoryReservationServiceImpl(
    new StockReservationServiceImpl(
      reservationValidation,
      availability,
      transition,
    ),
    new ReservationReleaseServiceImpl(
      reservationValidation,
      stockState,
      transition,
    ),
    new ReservationFulfillmentServiceImpl(
      reservationValidation,
      stockState,
      transition,
    ),
  );
  // Movement Journal
  const movementValidation = new MovementValidationServiceImpl(stockState);
  const journalService = new InventoryMovementJournalServiceImpl(
    new MovementJournalCreationServiceImpl(movementValidation),
    new StockChangeRecordingServiceImpl(movementValidation),
    new ReservationFulfillmentRecordingServiceImpl(movementValidation),
    new MovementJournalReconciliationServiceImpl(
      movementValidation,
      stockState,
    ),
  );

  it('explains how 100 laptops became 140', () => {
    const identity = { productId: 'LAPTOP', locationId: 'WH-1' };
    let state = stockState.createStockState(identity, {
      physicalQuantity: 100,
      reservedQuantity: 0,
    });
    let journal = journalService.createMovementJournal(identity, 100);

    // +60 from a supplier.
    const received = stockManager.receiveStock(state, {
      quantity: 60,
      reason: StockChangeReason.PURCHASE_RECEIPT,
    });
    journal = journalService.recordStockChange(journal, received);
    state = received.state;

    // Reserve 20 for an order: not a physical change, nothing recorded.
    const reserved = reservations.reserveStock(state, {
      reservationId: 'ORDER-1',
      quantity: 20,
    });
    state = reserved.state;

    // The order ships: -20.
    const fulfilled = reservations.fulfillReservation(
      state,
      reserved.reservation,
    );
    journal = journalService.recordReservationFulfillment(journal, fulfilled);
    state = fulfilled.state;

    // +5 returned, -3 damaged, then a count finds 2 missing: 140.
    const returned = stockManager.receiveStock(state, {
      quantity: 5,
      reason: StockChangeReason.CUSTOMER_RETURN,
    });
    journal = journalService.recordStockChange(journal, returned);
    const damaged = stockManager.removeStock(returned.state, {
      quantity: 3,
      reason: StockChangeReason.DAMAGE,
    });
    journal = journalService.recordStockChange(journal, damaged);
    const counted = stockManager.adjustStockToCountedQuantity(damaged.state, {
      countedQuantity: 140,
      reason: StockChangeReason.INVENTORY_COUNT,
    });
    journal = journalService.recordStockChange(journal, counted);
    state = counted.state;

    expect(state.physicalQuantity).toBe(140);
    expect(
      journal.entries.map((entry) => [entry.reason, entry.quantityDelta]),
    ).toEqual([
      [StockChangeReason.PURCHASE_RECEIPT, 60],
      [ReservationMovementReason.RESERVATION_FULFILLMENT, -20],
      [StockChangeReason.CUSTOMER_RETURN, 5],
      [StockChangeReason.DAMAGE, -3],
      [StockChangeReason.INVENTORY_COUNT, -2],
    ]);
    expect(journalService.calculateJournaledPhysicalQuantity(journal)).toBe(
      140,
    );
    expect(
      journalService.isJournalReconciledWithStockState(journal, state),
    ).toBe(true);
  });
});
