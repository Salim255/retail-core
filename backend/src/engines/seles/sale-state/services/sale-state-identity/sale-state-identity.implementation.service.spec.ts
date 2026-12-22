import { SaleItemState } from '../../types/sale-item-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../types/sale-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateIdentityServiceImpl } from './sale-state-identity.implementation.service.js';

describe('SaleStateIdentityServiceImpl', () => {
  const identity = new SaleStateIdentityServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
  const saleWith = (
    items: SaleItemState[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SALE-1',
      locationId: 'STORE-PARIS-01',
      cashierId: 'CASHIER-42',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(items.map((item) => Object.freeze(item))),
    });
  const laptopItem: SaleItemState = {
    saleItemId: 'ITEM-LAPTOP',
    productId: 'LAPTOP',
    productName: 'Laptop',
    sku: 'LAPTOP-SKU',
    quantity: 1,
    unitPrice: 1299.99,
  };
  const mouseItem: SaleItemState = {
    saleItemId: 'ITEM-MOUSE',
    productId: 'MOUSE',
    productName: 'Mouse',
    sku: 'MOUSE-SKU',
    quantity: 3,
    unitPrice: 19.99,
  };
  const errorWith = (code: SaleStateErrorCode) =>
    expect.objectContaining({ code });

  it.each<SaleStatus>(['OPEN', 'PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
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
