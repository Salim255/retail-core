import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SalePricingErrorCode } from '../../types/sale-pricing-error-code.enum.js';
import { SalePricingInvariantsServiceImpl } from './sale-pricing-invariants.implementation.service.js';

describe('SalePricingInvariantsServiceImpl', () => {
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const invariants = new SalePricingInvariantsServiceImpl(
    new SaleStateServiceImpl(
      saleInvariants,
      new SaleStateCreationServiceImpl(saleInvariants),
      new SaleStateIdentityServiceImpl(saleInvariants),
      new SaleStateTotalsServiceImpl(saleInvariants),
    ),
  );
  const line = (
    saleItemId: string,
    productName: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId: productName.toUpperCase(),
      productName,
      sku: `${productName.toUpperCase()}-SKU`,
      quantity,
      unitPrice,
    });
  const milk = line('ITEM-1', 'Milk', 2, 1.5);
  const bread = line('ITEM-2', 'Bread', 3, 1.2);
  const coffee = line('ITEM-3', 'Coffee', 1, 5.5);
  const saleWith = (
    items: SaleItemState[],
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze(items),
    });
  /** SAL-001 at ST-001 in EUR: milk, bread and coffee. */
  const basket = saleWith([milk, bread, coffee]);
  const empty = saleWith([]);
  const invalidSale = { ...basket, currency: 'euro' };
  const errorWith = (code: string) => expect.objectContaining({ code });

  describe('validateSale', () => {
    it.each<SaleStatus>(['OPEN', 'PENDING_PAYMENT', 'COMPLETED'])(
      'accepts a valid %s sale',
      (status) => {
        expect(() =>
          invariants.validateSale(saleWith([milk], status)),
        ).not.toThrow();
      },
    );

    it('accepts an empty sale', () => {
      expect(() => invariants.validateSale(empty)).not.toThrow();
    });

    it('rejects an invalid sale', () => {
      expect(() => invariants.validateSale(invalidSale)).toThrow(
        errorWith('INVALID_CURRENCY'),
      );
    });
  });

  describe('validateSaleItemExists', () => {
    it('returns the line', () => {
      expect(invariants.validateSaleItemExists(basket, 'ITEM-2')).toBe(bread);
    });

    it('rejects an unknown line', () => {
      expect(() => invariants.validateSaleItemExists(basket, 'ITEM-9')).toThrow(
        errorWith(SalePricingErrorCode.SALE_ITEM_NOT_FOUND),
      );
    });

    it.each(['', ' ', null, 1])('rejects the sale item id %p', (saleItemId) => {
      expect(() =>
        invariants.validateSaleItemExists(
          basket,
          saleItemId as unknown as string,
        ),
      ).toThrow(errorWith(SalePricingErrorCode.INVALID_SALE_ITEM_ID));
    });

    it('checks the sale before the line', () => {
      expect(() => invariants.validateSaleItemExists(invalidSale, '')).toThrow(
        errorWith('INVALID_CURRENCY'),
      );
    });
  });

  it('coffee fixture is a valid line', () => {
    expect(() => invariants.validateSale(saleWith([coffee]))).not.toThrow();
  });
});
