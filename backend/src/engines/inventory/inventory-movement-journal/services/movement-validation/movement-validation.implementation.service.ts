import { STOCK_CHANGE_REASONS_BY_TYPE } from '../../../inventory-stock-manager/constants/inventory-stock-manager.constants.js';
import { StockChangeResult } from '../../../inventory-stock-manager/types/stock-change-result.type.js';
import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { ReservationResult } from '../../../inventory-reservation/types/reservation-result.type.js';
import { ReservationStatus } from '../../../inventory-reservation/types/reservation-status.enum.js';
import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockIdentity } from '../../../inventory-stock-state/types/stock-identity.type.js';
import { InvalidMovementJournalError } from '../../errors/inventory-movement-journal.errors.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { StockMovementEntry } from '../../types/stock-movement-entry.type.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';
import {
  getJournalClosingQuantity,
  isNonEmptyString,
  isNonNegativeSafeInteger,
} from '../../utils/inventory-movement-journal.utils.js';
import { MovementValidationService } from './movement-validation.interface.service.js';

const STOCK_CHANGE_TYPES: readonly unknown[] = Object.values(StockChangeType);

export class MovementValidationServiceImpl extends MovementValidationService {
  constructor(private readonly stockState: InventoryStockStateService) {
    super();
  }

  validateMovementJournal(journal: StockMovementJournal): void {
    if (
      typeof journal !== 'object' ||
      journal === null ||
      !Array.isArray(journal.entries)
    ) {
      this.fail(MovementJournalErrorCode.INVALID_JOURNAL);
    }
    if (!isNonEmptyString(journal.productId)) {
      this.fail(MovementJournalErrorCode.INVALID_PRODUCT_ID);
    }
    if (!isNonEmptyString(journal.locationId)) {
      this.fail(MovementJournalErrorCode.INVALID_LOCATION_ID);
    }
    if (!isNonNegativeSafeInteger(journal.openingPhysicalQuantity)) {
      this.fail(MovementJournalErrorCode.INVALID_OPENING_QUANTITY);
    }

    let expectedBefore = journal.openingPhysicalQuantity;
    journal.entries.forEach((entry, index) => {
      if (!this.isEntryInChain(entry, index + 1, expectedBefore)) {
        this.fail(MovementJournalErrorCode.BROKEN_MOVEMENT_CHAIN);
      }
      expectedBefore = entry.physicalQuantityAfter;
    });
  }

  validateStockChangeResult(result: StockChangeResult): void {
    if (!this.isObject(result) || !this.isObject(result.change)) {
      this.fail(MovementJournalErrorCode.INVALID_MOVEMENT);
    }
    this.stockState.validateStockState(result.state);

    const { change, state } = result;
    const allowedReasons = STOCK_CHANGE_TYPES.includes(change.type)
      ? STOCK_CHANGE_REASONS_BY_TYPE[change.type]
      : [];
    if (!allowedReasons.includes(change.reason)) {
      this.fail(MovementJournalErrorCode.INVALID_MOVEMENT);
    }
    if (
      change.physicalQuantityAfter !== state.physicalQuantity ||
      !isNonNegativeSafeInteger(change.physicalQuantityBefore) ||
      change.physicalQuantityAfter - change.physicalQuantityBefore !==
        change.quantityDelta
    ) {
      this.fail(MovementJournalErrorCode.INCONSISTENT_MOVEMENT);
    }
  }

  validateReservationFulfillmentResult(result: ReservationResult): void {
    if (!this.isObject(result) || !this.isObject(result.reservation)) {
      this.fail(MovementJournalErrorCode.INVALID_MOVEMENT);
    }
    this.stockState.validateStockState(result.state);

    const { reservation } = result;
    if (
      !isNonEmptyString(reservation.reservationId) ||
      !isNonNegativeSafeInteger(reservation.quantity) ||
      reservation.quantity === 0
    ) {
      this.fail(MovementJournalErrorCode.INVALID_MOVEMENT);
    }
    if (reservation.status !== ReservationStatus.FULFILLED) {
      this.fail(MovementJournalErrorCode.NOT_A_FULFILLMENT);
    }
  }

  validateMovementContinuesJournal(
    journal: StockMovementJournal,
    movementIdentity: StockIdentity,
    physicalQuantityBefore: number,
  ): void {
    if (
      movementIdentity.productId !== journal.productId ||
      movementIdentity.locationId !== journal.locationId
    ) {
      this.fail(MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH);
    }
    if (physicalQuantityBefore !== getJournalClosingQuantity(journal)) {
      this.fail(MovementJournalErrorCode.MOVEMENT_OUT_OF_SEQUENCE);
    }
  }

  /** An entry is in the chain if it is numbered and connected correctly. */
  private isEntryInChain(
    entry: StockMovementEntry,
    expectedSequenceNumber: number,
    expectedBefore: number,
  ): boolean {
    return (
      this.isObject(entry) &&
      entry.sequenceNumber === expectedSequenceNumber &&
      STOCK_CHANGE_TYPES.includes(entry.type) &&
      isNonEmptyString(entry.reason) &&
      entry.physicalQuantityBefore === expectedBefore &&
      isNonNegativeSafeInteger(entry.physicalQuantityAfter) &&
      entry.physicalQuantityAfter - entry.physicalQuantityBefore ===
        entry.quantityDelta
    );
  }

  private isObject(value: unknown): value is object {
    return typeof value === 'object' && value !== null;
  }

  private fail(code: MovementJournalErrorCode): never {
    throw new InvalidMovementJournalError(code);
  }
}
