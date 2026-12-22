import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { ProductIdentifierInvariantsServiceImpl } from '../product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { ProductIdentifierSkuChangeServiceImpl } from './product-identifier-sku-change.implementation.service.js';

describe('ProductIdentifierSkuChangeServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const invariants = new ProductIdentifierInvariantsServiceImpl(productState);
  const product = (
    productId: string,
    sku: string,
    barcode: string | null,
    status: ProductStatus,
  ): ProductState =>
    Object.freeze({
      productId,
      sku,
      barcode,
      name: sku,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice: 99.99,
      currency: 'EUR',
      status,
    });
  const laptop = product(
    'PRODUCT-1',
    'LAPTOP-15-PRO',
    '4006381333931',
    'DRAFT',
  );
  const phone = product('PRODUCT-2', 'PHONE-X', '5901234123457', 'ACTIVE');
  const mouse = product('PRODUCT-3', 'MOUSE-01', null, 'ACTIVE');
  const oldTablet = product(
    'PRODUCT-4',
    'TABLET-OLD',
    '9780201379624',
    'ARCHIVED',
  );
  const catalog: readonly ProductState[] = Object.freeze([
    laptop,
    phone,
    mouse,
    oldTablet,
  ]);
  const errorWith = (
    code: ProductIdentifierErrorCode | ProductStateErrorCode,
  ) => expect.objectContaining({ code });
  const skuChange = new ProductIdentifierSkuChangeServiceImpl(
    invariants,
    transition,
  );

  it('changes the SKU of a DRAFT product to an unused one', () => {
    const change = skuChange.changeProductSku(
      laptop,
      'LAPTOP-15-PRO-2026',
      catalog,
    );
    expect(change).toEqual({
      state: { ...laptop, sku: 'LAPTOP-15-PRO-2026' },
      identifierType: 'SKU',
      previousValue: 'LAPTOP-15-PRO',
      newValue: 'LAPTOP-15-PRO-2026',
    });
    expect(Object.isFrozen(change)).toBe(true);
    expect(laptop.sku).toBe('LAPTOP-15-PRO');
  });

  it('accepts restating the current SKU', () => {
    expect(
      skuChange.changeProductSku(laptop, 'LAPTOP-15-PRO', catalog).newValue,
    ).toBe('LAPTOP-15-PRO');
  });

  it.each(['PHONE-X', 'TABLET-OLD'])(
    'rejects the SKU %s used by another product',
    (sku) => {
      expect(() => skuChange.changeProductSku(laptop, sku, catalog)).toThrow(
        errorWith(ProductIdentifierErrorCode.SKU_ALREADY_IN_USE),
      );
    },
  );

  describe('check order', () => {
    it('rejects a product that is not registered', () => {
      expect(() =>
        skuChange.changeProductSku(laptop, 'PHONE-X', [phone]),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_NOT_REGISTERED));
    });

    it('rejects an archived product', () => {
      expect(() =>
        skuChange.changeProductSku(oldTablet, 'PHONE-X', catalog),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects an invalid SKU before checking uniqueness', () => {
      expect(() =>
        skuChange.changeProductSku(laptop, 'bad sku', catalog),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SKU));
    });

    it('rejects a SKU change once the product left DRAFT', () => {
      expect(() =>
        skuChange.changeProductSku(phone, 'PHONE-X-2', catalog),
      ).toThrow(errorWith(ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED));
    });
  });
});
