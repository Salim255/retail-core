import { SaleState } from '../../sale-state/types/sale-state.type.js';
import {
  buildCustomerChangeResult,
  buildProposedSaleWithCustomer,
  formatSaleId,
  isNonBlankString,
  generateNextSaleId,
  parseSaleNumber,
} from './sale-manager.utils.js';

describe('sale manager utils', () => {
  const saleWithId = (saleId: string): SaleState =>
    Object.freeze({
      saleId,
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'OPEN',
      items: Object.freeze([]),
    });

  describe('isNonBlankString', () => {
    it.each<[unknown, boolean]>([
      ['CSH-001', true],
      [' x ', true],
      ['', false],
      ['  ', false],
      [null, false],
      [1, false],
    ])('%p -> %p', (value, expected) => {
      expect(isNonBlankString(value)).toBe(expected);
    });
  });

  describe('formatSaleId', () => {
    it.each<[number, string]>([
      [1, 'SAL-001'],
      [42, 'SAL-042'],
      [999, 'SAL-999'],
      [1000, 'SAL-1000'],
    ])('formats %i as %s', (saleNumber, saleId) => {
      expect(formatSaleId(saleNumber)).toBe(saleId);
    });
  });

  describe('parseSaleNumber', () => {
    it.each<[unknown, number | null]>([
      ['SAL-001', 1],
      ['SAL-1000', 1000],
      ['SAL-', null],
      ['sal-001', null],
      ['SALE-1', null],
      ['SAL-01a', null],
      [undefined, null],
      [7, null],
    ])('parses %p as %p', (saleId, saleNumber) => {
      expect(parseSaleNumber(saleId)).toBe(saleNumber);
    });
  });

  describe('generateNextSaleId', () => {
    it('starts at SAL-001', () => {
      expect(generateNextSaleId([])).toBe('SAL-001');
    });

    it('continues after the highest sale number, whatever the order', () => {
      expect(
        generateNextSaleId([
          saleWithId('SAL-002'),
          saleWithId('SAL-007'),
          saleWithId('SAL-003'),
        ]),
      ).toBe('SAL-008');
    });

    it('never reuses a number, even when earlier sales are missing', () => {
      expect(generateNextSaleId([saleWithId('SAL-010')])).toBe('SAL-011');
    });

    it('ignores ids it did not issue', () => {
      expect(
        generateNextSaleId([saleWithId('LEGACY-99'), saleWithId('SAL-001')]),
      ).toBe('SAL-002');
    });

    it('grows past three digits', () => {
      expect(generateNextSaleId([saleWithId('SAL-999')])).toBe('SAL-1000');
    });
  });

  describe('buildCustomerChangeResult', () => {
    it('reports the previous and new customer, frozen', () => {
      const before = saleWithId('SAL-001');
      const after = { ...before, customerId: 'CUS-001' };
      const result = buildCustomerChangeResult(before, after);
      expect(result).toEqual({
        state: after,
        previousCustomerId: null,
        customerId: 'CUS-001',
      });
      expect(Object.isFrozen(result)).toBe(true);
    });
  });

  describe('buildProposedSaleWithCustomer', () => {
    it('keeps everything but the customer, and drops the identity', () => {
      expect(
        buildProposedSaleWithCustomer(saleWithId('SAL-001'), 'CUS-001'),
      ).toEqual({
        currency: 'EUR',
        customerId: 'CUS-001',
        status: 'OPEN',
        items: [],
      });
    });
  });
});
