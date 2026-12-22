import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.type.js';
import { ProductStatus } from '../../types/product-status.type.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCapabilitiesServiceImpl } from './product-state-capabilities.implementation.service.js';

describe('ProductStateCapabilitiesServiceImpl', () => {
  const capabilities = new ProductStateCapabilitiesServiceImpl(
    new ProductStateInvariantsServiceImpl(),
  );
  const productIn = (status: ProductStatus): ProductState => ({
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    barcode: null,
    name: 'Laptop 15 Pro',
    description: '',
    categoryId: null,
    unitOfMeasure: 'PIECE',
    sellingPrice: 1299.99,
    currency: 'EUR',
    status,
  });

  it.each<[ProductStatus, boolean, boolean, boolean]>([
    ['DRAFT', false, false, false],
    ['ACTIVE', true, true, true],
    ['INACTIVE', true, false, false],
    ['ARCHIVED', false, false, false],
  ])(
    '%s -> stock %s, sell %s, purchase %s',
    (status, canBeStocked, canBeSold, canBePurchased) => {
      const state = productIn(status);
      expect(capabilities.getProductCapabilities(state)).toEqual({
        canBeStocked,
        canBeSold,
        canBePurchased,
      });
      expect(capabilities.canStockProduct(state)).toBe(canBeStocked);
      expect(capabilities.canSellProduct(state)).toBe(canBeSold);
      expect(capabilities.canPurchaseProduct(state)).toBe(canBePurchased);
    },
  );

  it('returns frozen capabilities', () => {
    expect(
      Object.isFrozen(capabilities.getProductCapabilities(productIn('ACTIVE'))),
    ).toBe(true);
  });

  it('rejects an invalid state', () => {
    const invalid = { ...productIn('ACTIVE'), currency: 'euro' };
    expect(() => capabilities.canSellProduct(invalid)).toThrow(
      InvalidProductStateError,
    );
  });
});
