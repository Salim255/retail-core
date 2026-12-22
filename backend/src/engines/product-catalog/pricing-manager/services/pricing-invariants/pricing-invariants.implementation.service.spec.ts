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
import { InvalidPricingError } from '../../errors/pricing-manager.errors.js';
import { PricingInvariantsServiceImpl } from './pricing-invariants.implementation.service.js';

describe('PricingInvariantsServiceImpl', () => {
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

  describe('validateSellingPrice', () => {
    it.each([0.01, 19.99, 1299, 1299.9])('accepts %s', (price) => {
      expect(() => invariants.validateSellingPrice(price)).not.toThrow();
    });

    it.each([Number.NaN, Number.POSITIVE_INFINITY, '19.99', null])(
      'rejects %s as INVALID_SELLING_PRICE',
      (price) => {
        expect(() => invariants.validateSellingPrice(price as never)).toThrow(
          errorWith(PricingErrorCode.INVALID_SELLING_PRICE),
        );
      },
    );

    it.each([19.999, 0.1 + 0.2, 1e21])(
      'rejects %s, which is not a 2-decimal amount',
      (price) => {
        expect(() => invariants.validateSellingPrice(price)).toThrow(
          errorWith(PricingErrorCode.INVALID_SELLING_PRICE),
        );
      },
    );

    it.each([0, 0.004, -1, -0.5])(
      'rejects %s as PRICE_BELOW_MINIMUM',
      (price) => {
        expect(() => invariants.validateSellingPrice(price)).toThrow(
          errorWith(PricingErrorCode.PRICE_BELOW_MINIMUM),
        );
      },
    );

    it('throws InvalidPricingError', () => {
      expect(() => invariants.validateSellingPrice(0)).toThrow(
        InvalidPricingError,
      );
    });
  });

  describe('validatePriceAdjustment', () => {
    it.each<PriceAdjustment>([
      { method: 'PERCENTAGE', direction: 'INCREASE', value: 15 },
      { method: 'PERCENTAGE', direction: 'DECREASE', value: 12.5 },
      { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 0.01 },
    ])('accepts %o', (adjustment) => {
      expect(() =>
        invariants.validatePriceAdjustment(adjustment),
      ).not.toThrow();
    });

    it('rejects a non-object as INVALID_PRICE_ADJUSTMENT', () => {
      expect(() => invariants.validatePriceAdjustment(null as never)).toThrow(
        errorWith(PricingErrorCode.INVALID_PRICE_ADJUSTMENT),
      );
    });

    it.each<[Record<string, unknown>, PricingErrorCode]>([
      [{ method: 'MULTIPLIER' }, PricingErrorCode.INVALID_ADJUSTMENT_METHOD],
      [{ direction: 'UP' }, PricingErrorCode.INVALID_ADJUSTMENT_DIRECTION],
      [{ value: 0 }, PricingErrorCode.INVALID_ADJUSTMENT_VALUE],
      [{ value: -10 }, PricingErrorCode.INVALID_ADJUSTMENT_VALUE],
      [{ value: 12.345 }, PricingErrorCode.INVALID_ADJUSTMENT_VALUE],
      [{ value: '15' }, PricingErrorCode.INVALID_ADJUSTMENT_VALUE],
    ])('rejects %o', (fields, code) => {
      const adjustment = {
        method: 'PERCENTAGE',
        direction: 'INCREASE',
        value: 15,
        ...fields,
      } as never;
      expect(() => invariants.validatePriceAdjustment(adjustment)).toThrow(
        errorWith(code),
      );
    });

    it('checks method, then direction, then value', () => {
      const adjustment = { method: 'X', direction: 'Y', value: 0 } as never;
      expect(() => invariants.validatePriceAdjustment(adjustment)).toThrow(
        errorWith(PricingErrorCode.INVALID_ADJUSTMENT_METHOD),
      );
    });
  });

  describe('validateProductIsPriceable', () => {
    it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'INACTIVE'])(
      'accepts a %s product',
      (status) => {
        expect(() =>
          invariants.validateProductIsPriceable(productIn(status)),
        ).not.toThrow();
      },
    );

    it('rejects an ARCHIVED product', () => {
      expect(() =>
        invariants.validateProductIsPriceable(productIn('ARCHIVED')),
      ).toThrow(errorWith(PricingErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects an invalid state before checking the status', () => {
      expect(() =>
        invariants.validateProductIsPriceable({
          ...productIn('ARCHIVED'),
          currency: 'euro',
        }),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_CURRENCY));
    });
  });
});
