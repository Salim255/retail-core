import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import {
  ProductState,
  ProductStatus,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCapabilitiesServiceImpl } from './product-state-capabilities.implementation.service.js';

describe('ProductStateCapabilitiesServiceImpl', () => {
  const capabilities = new ProductStateCapabilitiesServiceImpl(
    new ProductStateInvariantsServiceImpl(),
  );
  const productIn = (status: ProductStatus): ProductState => ({
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    name: 'Laptop 15 Pro',
    description: '',
    status,
  });

  it.each([
    [ProductStatus.DRAFT, false, false, false],
    [ProductStatus.ACTIVE, true, true, true],
    [ProductStatus.DISCONTINUED, true, true, false],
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
      Object.isFrozen(
        capabilities.getProductCapabilities(productIn(ProductStatus.ACTIVE)),
      ),
    ).toBe(true);
  });

  it('rejects an invalid state', () => {
    const invalid = { ...productIn(ProductStatus.ACTIVE), sku: 'bad sku' };
    expect(() => capabilities.canSellProduct(invalid)).toThrow(
      InvalidProductStateError,
    );
  });
});
