import { InvalidStockStateError } from '../../../inventory-stock-state/errors/inventory-stock-state.errors.js';
import { InventoryStockStateServiceImpl } from '../../../inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeReason } from '../../../inventory-stock-manager/types/stock-change-reason.enum.js';
import { StockChangeResult } from '../../../inventory-stock-manager/types/stock-change-result.type.js';
import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { ReservationResult } from '../../../inventory-reservation/types/reservation-result.type.js';
import { ReservationStatus } from '../../../inventory-reservation/types/reservation-status.enum.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';
import { MovementValidationServiceImpl } from './movement-validation.implementation.service.js';

describe('MovementValidationServiceImpl', () => {
  const stateInvariants = new StockStateInvariantsServiceImpl();
  const stateCreation = new StockStateCreationServiceImpl(stateInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stateInvariants,
    stateCreation,
    new StockStateDerivedPropertiesServiceImpl(stateInvariants),
  );
  const validation = new MovementValidationServiceImpl(stockState);

  const identity = { productId: 'LAPTOP', locationId: 'WH-1' };
  const stateOf = (physicalQuantity: number, reservedQuantity = 0) =>
    stateCreation.createStockState(identity, {
      physicalQuantity,
      reservedQuantity,
    });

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
  const validJournal = (): StockMovementJournal => ({
    ...identity,
    openingPhysicalQuantity: 100,
    entries: [
      {
        sequenceNumber: 1,
        type: StockChangeType.INCOMING,
        reason: StockChangeReason.PURCHASE_RECEIPT,
        quantityDelta: 50,
        physicalQuantityBefore: 100,
        physicalQuantityAfter: 150,
        reference: null,
      },
      {
        sequenceNumber: 2,
        type: StockChangeType.OUTGOING,
        reason: StockChangeReason.SALE,
        quantityDelta: -10,
        physicalQuantityBefore: 150,
        physicalQuantityAfter: 140,
        reference: null,
      },
    ],
  });
  const journal = (value: unknown) => () =>
    validation.validateMovementJournal(value as StockMovementJournal);

  describe('validateMovementJournal', () => {
    it('accepts a valid journal and an empty one', () => {
      expect(journal(validJournal())).not.toThrow();
      expect(journal({ ...validJournal(), entries: [] })).not.toThrow();
    });

    it.each([null, 'journal', { ...identity, openingPhysicalQuantity: 0 }])(
      'rejects %j',
      (value) => {
        expect(journal(value)).toThrow(
          errorWith(MovementJournalErrorCode.INVALID_JOURNAL),
        );
      },
    );

    it.each([
      [{ productId: ' ' }, MovementJournalErrorCode.INVALID_PRODUCT_ID],
      [{ locationId: '' }, MovementJournalErrorCode.INVALID_LOCATION_ID],
      [
        { openingPhysicalQuantity: -1 },
        MovementJournalErrorCode.INVALID_OPENING_QUANTITY,
      ],
      [
        { openingPhysicalQuantity: 1.5 },
        MovementJournalErrorCode.INVALID_OPENING_QUANTITY,
      ],
    ])('rejects %j', (override, code) => {
      expect(journal({ ...validJournal(), ...override })).toThrow(
        errorWith(code),
      );
    });

    it.each([
      ['a sequence gap', 1, { sequenceNumber: 3 }],
      ['a quantity gap', 1, { physicalQuantityBefore: 151 }],
      ['a wrong delta', 1, { quantityDelta: -9 }],
      ['a negative quantity', 0, { physicalQuantityAfter: -1 }],
      ['an unknown type', 0, { type: 'MOVED' }],
      ['a missing reason', 0, { reason: '' }],
    ])('rejects a chain with %s', (_, index, override) => {
      const broken = validJournal();
      const entries = [...broken.entries];
      entries[index] = { ...entries[index], ...override } as never;
      expect(journal({ ...broken, entries })).toThrow(
        errorWith(MovementJournalErrorCode.BROKEN_MOVEMENT_CHAIN),
      );
    });
  });

  describe('validateStockChangeResult', () => {
    it('accepts a consistent result', () => {
      expect(() =>
        validation.validateStockChangeResult(receipt(100, 140)),
      ).not.toThrow();
    });

    it.each([null, {}, { state: stateOf(1) }])('rejects %j', (value) => {
      expect(() =>
        validation.validateStockChangeResult(value as StockChangeResult),
      ).toThrow(errorWith(MovementJournalErrorCode.INVALID_MOVEMENT));
    });

    it('rejects a reason that does not match the type', () => {
      const result = stockChange(
        100,
        140,
        StockChangeType.INCOMING,
        StockChangeReason.SALE,
      );
      expect(() => validation.validateStockChangeResult(result)).toThrow(
        errorWith(MovementJournalErrorCode.INVALID_MOVEMENT),
      );
    });

    it.each([
      ['delta', { quantityDelta: 39 }],
      ['after vs state', { physicalQuantityAfter: 141 }],
      ['before', { physicalQuantityBefore: -1 }],
    ])('rejects an inconsistent %s', (_, override) => {
      const result = receipt(100, 140);
      expect(() =>
        validation.validateStockChangeResult({
          ...result,
          change: { ...result.change, ...override },
        }),
      ).toThrow(errorWith(MovementJournalErrorCode.INCONSISTENT_MOVEMENT));
    });

    it('rejects an invalid state', () => {
      expect(() =>
        validation.validateStockChangeResult({
          ...receipt(0, 1),
          state: invalidState,
        }),
      ).toThrow(InvalidStockStateError);
    });
  });

  describe('validateReservationFulfillmentResult', () => {
    it('accepts a fulfilled reservation', () => {
      expect(() =>
        validation.validateReservationFulfillmentResult(fulfillment(80, 20)),
      ).not.toThrow();
    });

    it.each([ReservationStatus.ACTIVE, ReservationStatus.RELEASED])(
      'rejects a %s reservation',
      (status) => {
        expect(() =>
          validation.validateReservationFulfillmentResult(
            fulfillment(80, 20, status),
          ),
        ).toThrow(errorWith(MovementJournalErrorCode.NOT_A_FULFILLMENT));
      },
    );

    it.each([
      ['no reservation', { reservation: null }],
      ['an empty reservation id', { reservation: { reservationId: ' ' } }],
      ['a zero quantity', { reservation: { quantity: 0 } }],
    ])('rejects %s', (_, override) => {
      const result = fulfillment(80, 20);
      const reservation =
        override.reservation === null
          ? null
          : { ...result.reservation, ...override.reservation };
      expect(() =>
        validation.validateReservationFulfillmentResult({
          ...result,
          reservation,
        } as ReservationResult),
      ).toThrow(errorWith(MovementJournalErrorCode.INVALID_MOVEMENT));
    });
  });

  describe('validateMovementContinuesJournal', () => {
    it('accepts a movement starting where the journal ends', () => {
      expect(() =>
        validation.validateMovementContinuesJournal(
          validJournal(),
          identity,
          140,
        ),
      ).not.toThrow();
    });

    it('rejects a movement for another stock position', () => {
      expect(() =>
        validation.validateMovementContinuesJournal(
          validJournal(),
          { ...identity, locationId: 'WH-2' },
          140,
        ),
      ).toThrow(errorWith(MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH));
    });

    it('rejects a movement that leaves a gap', () => {
      expect(() =>
        validation.validateMovementContinuesJournal(
          validJournal(),
          identity,
          150,
        ),
      ).toThrow(errorWith(MovementJournalErrorCode.MOVEMENT_OUT_OF_SEQUENCE));
    });
  });
});
