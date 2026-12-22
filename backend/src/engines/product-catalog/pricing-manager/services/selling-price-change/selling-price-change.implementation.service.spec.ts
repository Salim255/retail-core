import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { PricingErrorCode } from '../../types/pricing-error-code.enum.js';
import { PricingInvariantsServiceImpl } from '../pricing-invariants/pricing-invariants.implementation.service.js';
import { SellingPriceChangeServiceImpl } from './selling-price-change.implementation.service.js';

describe('SellingPriceChangeServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const invariants = new PricingInvariantsServiceImpl(productState);
  const productIn = (
    status: ProductStatus,
    sellingPrice = 1299.99,
  ): ProductState =>
    Object.freeze({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      barcode: null,
      name: 'Laptop 15 Pro',
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice,
      currency: 'EUR',
      status,
    });
  const errorWith = (code: PricingErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });
  const change = new SellingPriceChangeServiceImpl(invariants, transition);

  it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'INACTIVE'])(
    'changes the price of a %s product',
    (status) => {
      const current = productIn(status);
      const result = change.changeSellingPrice(current, 1199.99);

      expect(result).toEqual({
        state: { ...current, sellingPrice: 1199.99 },
        previousPrice: 1299.99,
        newPrice: 1199.99,
        priceDifference: -100,
      });
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.state)).toBe(true);
      expect(current.sellingPrice).toBe(1299.99);
    },
  );

  it('reports an exact difference', () => {
    const result = change.changeSellingPrice(productIn('ACTIVE', 0.1), 0.3);
    expect(result.priceDifference).toBe(0.2);
  });

  it('reports no difference for the same price', () => {
    const result = change.changeSellingPrice(productIn('ACTIVE'), 1299.99);
    expect(result.priceDifference).toBe(0);
  });

  it('changes nothing but the price', () => {
    const current = productIn('ACTIVE');
    const { state } = change.changeSellingPrice(current, 999);
    const { sellingPrice: _before, ...unchanged } = current;
    expect(state).toMatchObject(unchanged);
  });

  describe('check order', () => {
    it('checks the price before the product', () => {
      expect(() => change.changeSellingPrice(productIn('ARCHIVED'), 0)).toThrow(
        errorWith(PricingErrorCode.PRICE_BELOW_MINIMUM),
      );
    });

    it('rejects an archived product', () => {
      expect(() =>
        change.changeSellingPrice(productIn('ARCHIVED'), 999),
      ).toThrow(errorWith(PricingErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects a price with more than 2 decimals', () => {
      expect(() =>
        change.changeSellingPrice(productIn('ACTIVE'), 19.999),
      ).toThrow(errorWith(PricingErrorCode.INVALID_SELLING_PRICE));
    });
  });
});
