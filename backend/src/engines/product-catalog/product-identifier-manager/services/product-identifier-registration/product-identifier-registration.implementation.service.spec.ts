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
import { ProductIdentifierRegistrationServiceImpl } from './product-identifier-registration.implementation.service.js';

describe('ProductIdentifierRegistrationServiceImpl', () => {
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
  const registration = new ProductIdentifierRegistrationServiceImpl(
    invariants,
    productState,
  );

  it.each([
    product('PRODUCT-9', 'KEYBOARD-01', '96385074', 'DRAFT'),
    product('PRODUCT-9', 'KEYBOARD-01', null, 'DRAFT'),
  ])('accepts a new product with unused identifiers: %o', (newProduct) => {
    expect(() =>
      registration.validateNewProductIdentifiers(newProduct, catalog),
    ).not.toThrow();
  });

  it('accepts the first product of an empty catalog', () => {
    expect(() =>
      registration.validateNewProductIdentifiers(laptop, []),
    ).not.toThrow();
  });

  describe('check order', () => {
    it('checks the collection first', () => {
      expect(() =>
        registration.validateNewProductIdentifiers(
          null as never,
          null as never,
        ),
      ).toThrow(
        errorWith(ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION),
      );
    });

    it('then the state', () => {
      expect(() =>
        registration.validateNewProductIdentifiers(
          { ...phone, barcode: '123' },
          catalog,
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_BARCODE));
    });

    it('then the product id', () => {
      expect(() =>
        registration.validateNewProductIdentifiers(phone, catalog),
      ).toThrow(
        errorWith(ProductIdentifierErrorCode.PRODUCT_ID_ALREADY_IN_USE),
      );
    });

    it('then the SKU', () => {
      expect(() =>
        registration.validateNewProductIdentifiers(
          product('PRODUCT-9', 'PHONE-X', '5901234123457', 'DRAFT'),
          catalog,
        ),
      ).toThrow(errorWith(ProductIdentifierErrorCode.SKU_ALREADY_IN_USE));
    });

    it('then the barcode', () => {
      expect(() =>
        registration.validateNewProductIdentifiers(
          product('PRODUCT-9', 'NEW', '5901234123457', 'DRAFT'),
          catalog,
        ),
      ).toThrow(errorWith(ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE));
    });
  });
});
