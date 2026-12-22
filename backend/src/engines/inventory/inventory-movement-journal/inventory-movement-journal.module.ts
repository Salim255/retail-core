import { Module } from '@nestjs/common';
import { InventoryStockStateModule } from '../inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { InventoryMovementJournalServiceImpl } from './services/inventory-movement-journal.implementation.service.js';
import { InventoryMovementJournalService } from './services/inventory-movement-journal.interface.service.js';
import { MovementJournalCreationServiceImpl } from './services/movement-journal-creation/movement-journal-creation.implementation.service.js';
import { MovementJournalCreationService } from './services/movement-journal-creation/movement-journal-creation.interface.service.js';
import { MovementJournalReconciliationServiceImpl } from './services/movement-journal-reconciliation/movement-journal-reconciliation.implementation.service.js';
import { MovementJournalReconciliationService } from './services/movement-journal-reconciliation/movement-journal-reconciliation.interface.service.js';
import { MovementValidationServiceImpl } from './services/movement-validation/movement-validation.implementation.service.js';
import { MovementValidationService } from './services/movement-validation/movement-validation.interface.service.js';
import { ReservationFulfillmentRecordingServiceImpl } from './services/reservation-fulfillment-recording/reservation-fulfillment-recording.implementation.service.js';
import { ReservationFulfillmentRecordingService } from './services/reservation-fulfillment-recording/reservation-fulfillment-recording.interface.service.js';
import { StockChangeRecordingServiceImpl } from './services/stock-change-recording/stock-change-recording.implementation.service.js';
import { StockChangeRecordingService } from './services/stock-change-recording/stock-change-recording.interface.service.js';

/**
 * NestJS wiring only; the journal services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule],
  providers: [
    {
      provide: MovementValidationService,
      useFactory: (stockState: InventoryStockStateService) =>
        new MovementValidationServiceImpl(stockState),
      inject: [InventoryStockStateService],
    },
    {
      provide: MovementJournalCreationService,
      useFactory: (validation: MovementValidationService) =>
        new MovementJournalCreationServiceImpl(validation),
      inject: [MovementValidationService],
    },
    {
      provide: StockChangeRecordingService,
      useFactory: (validation: MovementValidationService) =>
        new StockChangeRecordingServiceImpl(validation),
      inject: [MovementValidationService],
    },
    {
      provide: ReservationFulfillmentRecordingService,
      useFactory: (validation: MovementValidationService) =>
        new ReservationFulfillmentRecordingServiceImpl(validation),
      inject: [MovementValidationService],
    },
    {
      provide: MovementJournalReconciliationService,
      useFactory: (
        validation: MovementValidationService,
        stockState: InventoryStockStateService,
      ) => new MovementJournalReconciliationServiceImpl(validation, stockState),
      inject: [MovementValidationService, InventoryStockStateService],
    },
    {
      provide: InventoryMovementJournalService,
      useFactory: (
        journalCreation: MovementJournalCreationService,
        stockChangeRecording: StockChangeRecordingService,
        fulfillmentRecording: ReservationFulfillmentRecordingService,
        reconciliation: MovementJournalReconciliationService,
      ) =>
        new InventoryMovementJournalServiceImpl(
          journalCreation,
          stockChangeRecording,
          fulfillmentRecording,
          reconciliation,
        ),
      inject: [
        MovementJournalCreationService,
        StockChangeRecordingService,
        ReservationFulfillmentRecordingService,
        MovementJournalReconciliationService,
      ],
    },
  ],
  exports: [InventoryMovementJournalService],
})
export class InventoryMovementJournalModule {}
