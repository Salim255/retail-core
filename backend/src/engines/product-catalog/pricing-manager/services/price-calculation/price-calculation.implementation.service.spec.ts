import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { PriceAdjustment } from '../../types/price-adjustment.type.js';
import { PricingErrorCode } from '../../types/pricing-error-code.enum.js';
import { PricingInvariantsServiceImpl } from '../pricing-invariants/pricing-invariants.implementation.service.js';
import { PriceCalculationServiceImpl } from './price-calculation.implementation.service.js';

describe('PriceCalculationServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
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
  const calculation = new PriceCalculationServiceImpl(invariants, productState);

  it.each<[number, PriceAdjustment, number]>([
    [
      1299.99,
      { method: 'PERCENTAGE', direction: 'INCREASE', value: 15 },
      1494.99,
    ],
    [
      1299.99,
      { method: 'PERCENTAGE', direction: 'DECREASE', value: 12.5 },
      1137.49,
    ],
    [19.99, { method: 'PERCENTAGE', direction: 'DECREASE', value: 10 }, 17.99],
    [19.99, { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 5 }, 14.99],
    [0.2, { method: 'FIXED_AMOUNT', direction: 'INCREASE', value: 0.1 }, 0.3],
  ])('%s with %o -> %s', (price, adjustment, expected) => {
    expect(
      calculation.calculateAdjustedPrice(
        productIn('ACTIVE', price),
        adjustment,
      ),
    ).toBe(expected);
  });

  it('calculates for an archived product, since nothing changes', () => {
    expect(
      calculation.calculateAdjustedPrice(productIn('ARCHIVED', 100), {
        method: 'PERCENTAGE',
        direction: 'DECREASE',
        value: 20,
      }),
    ).toBe(80);
  });

  it.each<PriceAdjustment>([
    { method: 'PERCENTAGE', direction: 'DECREASE', value: 100 },
    { method: 'PERCENTAGE', direction: 'DECREASE', value: 150 },
    { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 19.99 },
    { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 25 },
  ])('rejects %o on 19.99 as PRICE_BELOW_MINIMUM', (adjustment) => {
    expect(() =>
      calculation.calculateAdjustedPrice(
        productIn('ACTIVE', 19.99),
        adjustment,
      ),
    ).toThrow(errorWith(PricingErrorCode.PRICE_BELOW_MINIMUM));
  });

  it('checks the adjustment before the product', () => {
    expect(() =>
      calculation.calculateAdjustedPrice(null as never, null as never),
    ).toThrow(errorWith(PricingErrorCode.INVALID_PRICE_ADJUSTMENT));
  });

  it('rejects an invalid product state', () => {
    expect(() =>
      calculation.calculateAdjustedPrice(
        { ...productIn('ACTIVE'), sellingPrice: -1 },
        { method: 'PERCENTAGE', direction: 'INCREASE', value: 10 },
      ),
    ).toThrow(errorWith(ProductStateErrorCode.INVALID_SELLING_PRICE));
  });
});
