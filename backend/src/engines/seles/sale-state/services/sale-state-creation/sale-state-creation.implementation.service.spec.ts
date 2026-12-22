import { SaleStateErrorCode } from '../../types/sale-state.types.js';
import { SaleStateInvariantsServiceImpl } from '../sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from './sale-state-creation.implementation.service.js';

describe('SaleStateCreationServiceImpl', () => {
  const creation = new SaleStateCreationServiceImpl(
    new SaleStateInvariantsServiceImpl(),
  );
  const definition = {
    saleId: 'SALE-1',
    locationId: 'STORE-PARIS-01',
    cashierId: 'CASHIER-42',
    currency: 'EUR',
  };

  it('starts a frozen, empty OPEN sale', () => {
    const sale = creation.createSaleState(definition);
    expect(sale).toEqual({ ...definition, status: 'OPEN', items: [] });
    expect(Object.isFrozen(sale)).toBe(true);
    expect(Object.isFrozen(sale.items)).toBe(true);
  });

  it('ignores extra fields in the definition', () => {
    const sale = creation.createSaleState({
      ...definition,
      status: 'COMPLETED',
      items: [{ productId: 'X', quantity: 1, unitPrice: 1 }],
    } as never);
    expect(sale.status).toBe('OPEN');
    expect(sale.items).toEqual([]);
  });

  it.each<[unknown, SaleStateErrorCode]>([
    [null, SaleStateErrorCode.INVALID_SALE_STATE],
    [{ ...definition, saleId: '' }, SaleStateErrorCode.INVALID_SALE_ID],
    [
      { ...definition, locationId: undefined },
      SaleStateErrorCode.INVALID_LOCATION_ID,
    ],
    [{ ...definition, cashierId: '' }, SaleStateErrorCode.INVALID_CASHIER_ID],
    [{ ...definition, currency: 'euro' }, SaleStateErrorCode.INVALID_CURRENCY],
  ])('rejects %o', (input, code) => {
    expect(() => creation.createSaleState(input as never)).toThrow(
      expect.objectContaining({ code }),
    );
  });
});
