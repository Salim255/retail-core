import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { ProductIdentifierInvariantsServiceImpl } from '../product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { InvalidProductIdentifierError } from '../../errors/product-identifier-manager.errors.js';

describe('ProductIdentifierInvariantsServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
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

  it('rejects a collection that is not a list', () => {
    expect(() => invariants.validateProductCollection({} as never)).toThrow(
      errorWith(ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION),
    );
  });

  describe('validateProductIsRegistered', () => {
    it('accepts a product in the catalog', () => {
      expect(() =>
        invariants.validateProductIsRegistered(phone, catalog),
      ).not.toThrow();
    });

    it('rejects a product that is not in the catalog', () => {
      expect(() =>
        invariants.validateProductIsRegistered(
          product('PRODUCT-9', 'NEW', null, 'DRAFT'),
          catalog,
        ),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_NOT_REGISTERED));
    });

    it('checks the collection, then the state', () => {
      expect(() =>
        invariants.validateProductIsRegistered(null as never, null as never),
      ).toThrow(
        errorWith(ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION),
      );
      expect(() =>
        invariants.validateProductIsRegistered(
          { ...phone, sku: 'bad sku' },
          [],
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SKU));
    });
  });

  describe('validateIdentifiersAreModifiable', () => {
    it.each([laptop, phone])('accepts %o', (subject) => {
      expect(() =>
        invariants.validateIdentifiersAreModifiable(subject),
      ).not.toThrow();
    });

    it('rejects an archived product', () => {
      expect(() =>
        invariants.validateIdentifiersAreModifiable(oldTablet),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_ARCHIVED));
    });
  });

  describe('uniqueness', () => {
    it('rejects a product id already in the catalog', () => {
      expect(() =>
        invariants.validateProductIdIsUnique(
          product('PRODUCT-2', 'NEW', null, 'DRAFT'),
          catalog,
        ),
      ).toThrow(
        errorWith(ProductIdentifierErrorCode.PRODUCT_ID_ALREADY_IN_USE),
      );
    });

    it.each([
      ['an active product', 'PHONE-X'],
      ['an archived product', 'TABLET-OLD'],
    ])('rejects a SKU used by %s', (_label, sku) => {
      expect(() =>
        invariants.validateSkuIsUnique(
          product('PRODUCT-9', sku, null, 'DRAFT'),
          catalog,
        ),
      ).toThrow(errorWith(ProductIdentifierErrorCode.SKU_ALREADY_IN_USE));
    });

    it.each([
      ['an active product', '5901234123457'],
      ['an archived product', '9780201379624'],
    ])('rejects a barcode used by %s', (_label, barcode) => {
      expect(() =>
        invariants.validateBarcodeIsUnique(
          product('PRODUCT-9', 'NEW', barcode, 'DRAFT'),
          catalog,
        ),
      ).toThrow(errorWith(ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE));
    });

    it('does not compare a product with itself', () => {
      expect(() =>
        invariants.validateSkuIsUnique(phone, catalog),
      ).not.toThrow();
      expect(() =>
        invariants.validateBarcodeIsUnique(phone, catalog),
      ).not.toThrow();
    });

    it('never treats a missing barcode as a clash', () => {
      expect(() =>
        invariants.validateBarcodeIsUnique(
          product('PRODUCT-9', 'NEW', null, 'DRAFT'),
          catalog,
        ),
      ).not.toThrow();
    });

    it('throws InvalidProductIdentifierError', () => {
      expect(() =>
        invariants.validateSkuIsUnique(
          product('PRODUCT-9', 'PHONE-X', null, 'DRAFT'),
          catalog,
        ),
      ).toThrow(InvalidProductIdentifierError);
    });
  });
});
