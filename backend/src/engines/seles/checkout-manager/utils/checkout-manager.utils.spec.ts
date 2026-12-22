import { CheckoutState } from '../types/checkout-state.type.js';
import {
  areCheckoutReservationsEqual,
  buildCheckoutReservation,
  findAssignedReservationId,
  findProductById,
  findStockFor,
  freezeCheckoutReservations,
  hasDuplicates,
  isActiveCheckoutFor,
  isCheckoutStatus,
  isNonNegativeSafeInteger,
} from './checkout-manager.utils.js';

describe('checkout manager utils', () => {
  const reservation = Object.freeze({
    reservationId: 'RES-001',
    saleItemId: 'ITEM-1',
    productId: 'MILK',
    locationId: 'ST-001',
    quantity: 2,
  });

  it('isCheckoutStatus recognises the four statuses only', () => {
    expect(
      ['PREPARED', 'COMPLETED', 'ABANDONED', 'CANCELLED'].every(
        isCheckoutStatus,
      ),
    ).toBe(true);
    expect(isCheckoutStatus('OPEN')).toBe(false);
  });

  it.each<[unknown, boolean]>([
    [0, true],
    [1210, true],
    [-1, false],
    [1.5, false],
    [Number.MAX_SAFE_INTEGER + 1, false],
    ['1', false],
  ])('isNonNegativeSafeInteger(%p) is %p', (value, expected) => {
    expect(isNonNegativeSafeInteger(value)).toBe(expected);
  });

  it('hasDuplicates', () => {
    expect(hasDuplicates(['A', 'B'])).toBe(false);
    expect(hasDuplicates(['A', 'B', 'A'])).toBe(true);
  });

  it('isActiveCheckoutFor: PREPARED and the same sale', () => {
    const checkout = { saleId: 'SAL-001', status: 'PREPARED' } as CheckoutState;
    expect(isActiveCheckoutFor(checkout, 'SAL-001')).toBe(true);
    expect(isActiveCheckoutFor(checkout, 'SAL-002')).toBe(false);
    expect(
      isActiveCheckoutFor({ ...checkout, status: 'ABANDONED' }, 'SAL-001'),
    ).toBe(false);
  });

  it('findProductById and findStockFor return null when absent', () => {
    const milk = { productId: 'MILK' } as never;
    expect(findProductById([milk], 'MILK')).toBe(milk);
    expect(findProductById([null as never], 'MILK')).toBeNull();
    const stock = {
      productId: 'MILK',
      locationId: 'ST-001',
      physicalQuantity: 1,
      reservedQuantity: 0,
    };
    expect(findStockFor([stock], 'MILK', 'ST-001')).toBe(stock);
    expect(findStockFor([stock], 'MILK', 'ST-002')).toBeNull();
  });

  it('findAssignedReservationId', () => {
    expect(
      findAssignedReservationId(
        [{ saleItemId: 'ITEM-1', reservationId: 'RES-001' }],
        'ITEM-1',
      ),
    ).toBe('RES-001');
  });

  it('buildCheckoutReservation takes the line quantity and the checkout location', () => {
    expect(
      buildCheckoutReservation(
        {
          saleItemId: 'ITEM-1',
          productId: 'MILK',
          productName: 'Milk',
          sku: 'MILK-SKU',
          quantity: 2,
          unitPrice: 1.5,
        },
        'RES-001',
        'ST-001',
      ),
    ).toEqual(reservation);
  });

  it('areCheckoutReservationsEqual compares field by field, in order', () => {
    expect(
      areCheckoutReservationsEqual([reservation], [{ ...reservation }]),
    ).toBe(true);
    expect(
      areCheckoutReservationsEqual(
        [reservation],
        [{ ...reservation, quantity: 3 }],
      ),
    ).toBe(false);
    expect(areCheckoutReservationsEqual([reservation], [])).toBe(false);
  });

  it('freezeCheckoutReservations returns frozen copies', () => {
    const source = [{ ...reservation }];
    const frozen = freezeCheckoutReservations(source);
    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen[0])).toBe(true);
    expect(frozen[0]).not.toBe(source[0]);
  });
});
