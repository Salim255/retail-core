import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductLifecycleErrorCode } from '../../types/product-lifecycle-error-code.enum.js';
import {
  PRODUCT_LIFECYCLE_ACTIONS,
  PRODUCT_LIFECYCLE_RULES,
} from '../../constants/product-lifecycle-manager.constants.js';
import { InvalidProductLifecycleError } from '../../errors/product-lifecycle-manager.errors.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-action.type.js';
import { ProductLifecycleInvariantsServiceImpl } from './product-lifecycle-invariants.implementation.service.js';

describe('ProductLifecycleInvariantsServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const invariants = new ProductLifecycleInvariantsServiceImpl(productState);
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
  const errorWith = (code: ProductLifecycleErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });
  const STATUSES: ProductStatus[] = ['DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED'];
  const cases = PRODUCT_LIFECYCLE_ACTIONS.flatMap((action) =>
    STATUSES.map(
      (status) =>
        [
          action,
          status,
          PRODUCT_LIFECYCLE_RULES[action].from.includes(status),
        ] as [ProductLifecycleAction, ProductStatus, boolean],
    ),
  );

  describe('validateLifecycleAction', () => {
    it.each(cases)('%s from %s allowed: %s', (action, status, allowed) => {
      const check = () =>
        invariants.validateLifecycleAction(productIn(status), action);
      if (allowed) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(
          errorWith(ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED),
        );
      }
    });

    it('rejects an invalid state before checking the action', () => {
      expect(() =>
        invariants.validateLifecycleAction(
          { ...productIn('ARCHIVED'), sku: '' },
          'ACTIVATE',
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SKU));
    });

    it('throws InvalidProductLifecycleError', () => {
      expect(() =>
        invariants.validateLifecycleAction(productIn('ARCHIVED'), 'ARCHIVE'),
      ).toThrow(InvalidProductLifecycleError);
    });
  });

  describe('validateProductIsReadyForSale', () => {
    it.each([0.01, 19.99])('accepts a price of %s', (price) => {
      expect(() =>
        invariants.validateProductIsReadyForSale(productIn('DRAFT', price)),
      ).not.toThrow();
    });

    it('rejects a price of 0', () => {
      expect(() =>
        invariants.validateProductIsReadyForSale(productIn('DRAFT', 0)),
      ).toThrow(errorWith(ProductLifecycleErrorCode.SELLING_PRICE_REQUIRED));
    });
  });
});
