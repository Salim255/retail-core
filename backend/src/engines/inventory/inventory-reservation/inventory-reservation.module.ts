import { Module } from '@nestjs/common';
import { InventoryAvailabilityModule } from '../inventory-availability/inventory-availability.module.js';
import { InventoryAvailabilityService } from '../inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateModule } from '../inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { InventoryReservationServiceImpl } from './services/inventory-reservation.implementation.service.js';
import { InventoryReservationService } from './services/inventory-reservation.interface.service.js';
import { ReservationFulfillmentServiceImpl } from './services/reservation-fulfillment/reservation-fulfillment.implementation.service.js';
import { ReservationFulfillmentService } from './services/reservation-fulfillment/reservation-fulfillment.interface.service.js';
import { ReservationReleaseServiceImpl } from './services/reservation-release/reservation-release.implementation.service.js';
import { ReservationReleaseService } from './services/reservation-release/reservation-release.interface.service.js';
import { ReservationValidationServiceImpl } from './services/reservation-validation/reservation-validation.implementation.service.js';
import { ReservationValidationService } from './services/reservation-validation/reservation-validation.interface.service.js';
import { StockReservationServiceImpl } from './services/stock-reservation/stock-reservation.implementation.service.js';
import { StockReservationService } from './services/stock-reservation/stock-reservation.interface.service.js';

/** Dependencies shared by release and fulfillment. */
const CLOSE_RESERVATION_DEPENDENCIES = [
  ReservationValidationService,
  InventoryStockStateService,
  StockStateTransitionService,
];

/**
 * NestJS wiring only; the reservation services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule, InventoryAvailabilityModule],
  providers: [
    {
      provide: ReservationValidationService,
      useClass: ReservationValidationServiceImpl,
    },
    {
      provide: StockReservationService,
      useFactory: (
        validation: ReservationValidationService,
        availability: InventoryAvailabilityService,
        transition: StockStateTransitionService,
      ) =>
        new StockReservationServiceImpl(validation, availability, transition),
      inject: [
        ReservationValidationService,
        InventoryAvailabilityService,
        StockStateTransitionService,
      ],
    },
    {
      provide: ReservationReleaseService,
      useFactory: (
        validation: ReservationValidationService,
        stockState: InventoryStockStateService,
        transition: StockStateTransitionService,
      ) =>
        new ReservationReleaseServiceImpl(validation, stockState, transition),
      inject: CLOSE_RESERVATION_DEPENDENCIES,
    },
    {
      provide: ReservationFulfillmentService,
      useFactory: (
        validation: ReservationValidationService,
        stockState: InventoryStockStateService,
        transition: StockStateTransitionService,
      ) =>
        new ReservationFulfillmentServiceImpl(
          validation,
          stockState,
          transition,
        ),
      inject: CLOSE_RESERVATION_DEPENDENCIES,
    },
    {
      provide: InventoryReservationService,
      useFactory: (
        stockReservation: StockReservationService,
        reservationRelease: ReservationReleaseService,
        reservationFulfillment: ReservationFulfillmentService,
      ) =>
        new InventoryReservationServiceImpl(
          stockReservation,
          reservationRelease,
          reservationFulfillment,
        ),
      inject: [
        StockReservationService,
        ReservationReleaseService,
        ReservationFulfillmentService,
      ],
    },
  ],
  exports: [InventoryReservationService],
})
export class InventoryReservationModule {}
