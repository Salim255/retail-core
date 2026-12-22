import { SaleState } from '../../sale-state/types/sale-state.type.js';
import {
  buildCustomerChangeResult,
  buildProposedSaleWithCustomer,
  findSaleById,
  isNonBlankString,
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

  describe('findSaleById', () => {
    const sales = Object.freeze([saleWithId('SAL-001'), saleWithId('SAL-002')]);

    it('finds the sale with exactly that id', () => {
      expect(findSaleById(sales, 'SAL-002')).toBe(sales[1]);
    });

    it('is case-sensitive', () => {
      expect(findSaleById(sales, 'sal-001')).toBeNull();
    });

    it('returns null in an empty collection', () => {
      expect(findSaleById([], 'SAL-001')).toBeNull();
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
    it('keeps everything but the customer, and drops the sale id and location', () => {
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
