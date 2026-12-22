import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import {
  ProductState,
  ProductStateErrorCode,
  ProductStatus,
} from '../../../product-state/types/product-state.types.js';
import { InvalidProductChangeError } from '../../errors/product-manager.errors.js';
import { ProductChangeErrorCode } from '../../types/product-manager.types.js';
import { ProductChangeInvariantsServiceImpl } from './product-change-invariants.implementation.service.js';

describe('ProductChangeInvariantsServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const invariants = new ProductChangeInvariantsServiceImpl(
    new ProductStateServiceImpl(
      stateInvariants,
      new ProductStateCreationServiceImpl(stateInvariants),
      new ProductStateIdentityServiceImpl(stateInvariants),
      new ProductStateCapabilitiesServiceImpl(stateInvariants),
    ),
  );
  const productIn = (status: ProductStatus): ProductState =>
    Object.freeze({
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
  const errorWith = (code: ProductChangeErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });

  describe('validateProductDetailsUpdate', () => {
    it.each([{ name: 'Laptop' }, { description: '' }])(
      'accepts %o',
      (request) => {
        expect(() =>
          invariants.validateProductDetailsUpdate(request),
        ).not.toThrow();
      },
    );

    it.each([null, undefined, 'name', 42])(
      'rejects %s as INVALID_REQUEST',
      (request) => {
        expect(() =>
          invariants.validateProductDetailsUpdate(request as never),
        ).toThrow(errorWith(ProductChangeErrorCode.INVALID_REQUEST));
      },
    );

    it('rejects a request without detail fields as NO_FIELDS_TO_UPDATE', () => {
      const request = { categoryId: 'LAPTOPS', name: undefined } as never;
      expect(() => invariants.validateProductDetailsUpdate(request)).toThrow(
        errorWith(ProductChangeErrorCode.NO_FIELDS_TO_UPDATE),
      );
    });

    it('throws InvalidProductChangeError', () => {
      expect(() => invariants.validateProductDetailsUpdate({})).toThrow(
        InvalidProductChangeError,
      );
    });
  });

  describe('validateProductIdentifiersUpdate', () => {
    it.each([{ sku: 'NEW-SKU' }, { barcode: null }])(
      'accepts %o',
      (request) => {
        expect(() =>
          invariants.validateProductIdentifiersUpdate(request),
        ).not.toThrow();
      },
    );

    it('rejects a non-object as INVALID_REQUEST', () => {
      expect(() =>
        invariants.validateProductIdentifiersUpdate(null as never),
      ).toThrow(errorWith(ProductChangeErrorCode.INVALID_REQUEST));
    });

    it('rejects a request without identifier fields as NO_FIELDS_TO_UPDATE', () => {
      const request = { name: 'Laptop' } as never;
      expect(() =>
        invariants.validateProductIdentifiersUpdate(request),
      ).toThrow(errorWith(ProductChangeErrorCode.NO_FIELDS_TO_UPDATE));
    });
  });

  describe('validateProductCategoryAssignment', () => {
    it.each(['LAPTOPS', null])('accepts %s', (categoryId) => {
      expect(() =>
        invariants.validateProductCategoryAssignment(categoryId),
      ).not.toThrow();
    });

    it.each([undefined, 42, {}, ['LAPTOPS']])(
      'rejects %s as INVALID_CATEGORY_ASSIGNMENT',
      (categoryId) => {
        expect(() =>
          invariants.validateProductCategoryAssignment(categoryId as never),
        ).toThrow(
          errorWith(ProductChangeErrorCode.INVALID_CATEGORY_ASSIGNMENT),
        );
      },
    );
  });

  describe('validateProductIsModifiable', () => {
    it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'INACTIVE'])(
      'accepts a %s product',
      (status) => {
        expect(() =>
          invariants.validateProductIsModifiable(productIn(status)),
        ).not.toThrow();
      },
    );

    it('rejects an ARCHIVED product as PRODUCT_ARCHIVED', () => {
      expect(() =>
        invariants.validateProductIsModifiable(productIn('ARCHIVED')),
      ).toThrow(errorWith(ProductChangeErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects an invalid state before checking the status', () => {
      const broken = { ...productIn('ARCHIVED'), sku: 'bad sku' };
      expect(() => invariants.validateProductIsModifiable(broken)).toThrow(
        errorWith(ProductStateErrorCode.INVALID_SKU),
      );
    });
  });
});
