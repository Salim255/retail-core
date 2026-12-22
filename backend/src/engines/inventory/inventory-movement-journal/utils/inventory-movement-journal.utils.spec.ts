import { StockChangeReason } from '../../inventory-stock-manager/types/stock-change-reason.enum.js';
import { StockChangeType } from '../../inventory-stock-manager/types/stock-change-type.enum.js';
import { StockMovementJournal } from '../types/stock-movement-journal.type.js';
import {
  appendMovementEntry,
  getJournalClosingQuantity,
  isNonEmptyString,
  isNonNegativeSafeInteger,
} from './inventory-movement-journal.utils.js';

describe('inventory movement journal utils', () => {
  const empty: StockMovementJournal = Object.freeze({
    productId: 'P',
    locationId: 'L',
    openingPhysicalQuantity: 100,
    entries: Object.freeze([]),
  });
  const entry = {
    type: StockChangeType.INCOMING,
    reason: StockChangeReason.PURCHASE_RECEIPT,
    quantityDelta: 40,
    physicalQuantityBefore: 100,
    physicalQuantityAfter: 140,
    reference: null,
  };

  it.each([
    ['A', true],
    ['', false],
    [' ', false],
    [1, false],
  ])('isNonEmptyString(%j) -> %s', (value, expected) => {
    expect(isNonEmptyString(value)).toBe(expected);
  });

  it.each([
    [0, true],
    [5, true],
    [-1, false],
    [1.5, false],
    [Number.NaN, false],
    [Number.MAX_SAFE_INTEGER + 1, false],
  ])('isNonNegativeSafeInteger(%s) -> %s', (value, expected) => {
    expect(isNonNegativeSafeInteger(value)).toBe(expected);
  });

  it('uses the opening quantity as closing quantity when empty', () => {
    expect(getJournalClosingQuantity(empty)).toBe(100);
  });

  it('appends a numbered, frozen entry without modifying the journal', () => {
    const next = appendMovementEntry(empty, entry);
    expect(next.entries).toEqual([{ sequenceNumber: 1, ...entry }]);
    expect(getJournalClosingQuantity(next)).toBe(140);
    expect(empty.entries).toHaveLength(0);
    expect(Object.isFrozen(next)).toBe(true);
    expect(Object.isFrozen(next.entries)).toBe(true);
    expect(Object.isFrozen(next.entries[0])).toBe(true);
  });
});
