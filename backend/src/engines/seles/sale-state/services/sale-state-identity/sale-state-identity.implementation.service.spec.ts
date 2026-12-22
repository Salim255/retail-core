import {
  SaleItem,
  SaleState,
  SaleStateErrorCode,
  SaleStatus,
} from '../../types/sale-state.types.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateIdentityServiceImpl } from './sale-state-identity.implementation.service.js';

describe('SaleStateIdentityServiceImpl', () => {
  const identity = new SaleStateIdentityServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
  const saleWith = (
    items: SaleItem[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
      status,
      items: Object.freeze(items.map((item) => Object.freeze(item))),
    });
  const laptopItem: SaleItem = {
    productId: 'LAPTOP',
    quantity: 1,
    unitPrice: 1299.99,
  };
  const mouseItem: SaleItem = {
    productId: 'MOUSE',
    quantity: 3,
    unitPrice: 19.99,
  };
  const errorWith = (code: SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it.each<SaleStatus>(['OPEN', 'COMPLETED', 'CANCELLED'])(
    'returns the frozen identity of a %s sale',
    (status) => {
      const result = identity.getSaleIdentity(saleWith([laptopItem], status));
      expect(result).toEqual({
        saleId: 'SALE-1',
        locationId: 'STORE-PARIS-01',
        cashierId: 'CASHIER-42',
      });
      expect(Object.isFrozen(result)).toBe(true);
    },
  );

  it('rejects an invalid sale', () => {
    expect(() =>
      identity.getSaleIdentity({ ...saleWith([mouseItem]), locationId: '' }),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_LOCATION_ID));
  });
});
