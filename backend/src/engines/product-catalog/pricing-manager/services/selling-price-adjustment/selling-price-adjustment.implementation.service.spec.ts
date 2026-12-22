import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { PriceAdjustment } from '../../types/price-adjustment.type.js';
import { PricingErrorCode } from '../../types/pricing-error-code.enum.js';
import { PricingInvariantsServiceImpl } from '../pricing-invariants/pricing-invariants.implementation.service.js';
import { PriceCalculationServiceImpl } from '../price-calculation/price-calculation.implementation.service.js';
import { SellingPriceChangeServiceImpl } from '../selling-price-change/selling-price-change.implementation.service.js';
import { SellingPriceAdjustmentServiceImpl } from './selling-price-adjustment.implementation.service.js';

describe('SellingPriceAdjustmentServiceImpl', () => {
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
  const adjustmentService = new SellingPriceAdjustmentServiceImpl(
    invariants,
    new PriceCalculationServiceImpl(invariants, productState),
    new SellingPriceChangeServiceImpl(invariants, transition),
  );
  const raiseBy15Percent: PriceAdjustment = {
    method: 'PERCENTAGE',
    direction: 'INCREASE',
    value: 15,
  };

  it('raises the price by a percentage', () => {
    const current = productIn('ACTIVE');
    const result = adjustmentService.adjustSellingPrice(
      current,
      raiseBy15Percent,
    );
    expect(result).toEqual({
      state: { ...current, sellingPrice: 1494.99 },
      previousPrice: 1299.99,
      newPrice: 1494.99,
      priceDifference: 195,
    });
    expect(current.sellingPrice).toBe(1299.99);
  });

  it('lowers the price by a fixed amount', () => {
    const result = adjustmentService.adjustSellingPrice(
      productIn('INACTIVE', 19.99),
      { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 5 },
    );
    expect(result.newPrice).toBe(14.99);
    expect(result.priceDifference).toBe(-5);
  });

  describe('check order', () => {
    it('checks the adjustment before the product', () => {
      expect(() =>
        adjustmentService.adjustSellingPrice(productIn('ARCHIVED'), {
          ...raiseBy15Percent,
          value: 0,
        }),
      ).toThrow(errorWith(PricingErrorCode.INVALID_ADJUSTMENT_VALUE));
    });

    it('rejects an archived product', () => {
      expect(() =>
        adjustmentService.adjustSellingPrice(
          productIn('ARCHIVED'),
          raiseBy15Percent,
        ),
      ).toThrow(errorWith(PricingErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects a result below the minimum price', () => {
      expect(() =>
        adjustmentService.adjustSellingPrice(productIn('ACTIVE', 10), {
          method: 'FIXED_AMOUNT',
          direction: 'DECREASE',
          value: 10,
        }),
      ).toThrow(errorWith(PricingErrorCode.PRICE_BELOW_MINIMUM));
    });

    it('rejects an invalid product state', () => {
      expect(() =>
        adjustmentService.adjustSellingPrice(
          { ...productIn('ACTIVE'), sku: 'bad sku' },
          raiseBy15Percent,
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SKU));
    });
  });
});
