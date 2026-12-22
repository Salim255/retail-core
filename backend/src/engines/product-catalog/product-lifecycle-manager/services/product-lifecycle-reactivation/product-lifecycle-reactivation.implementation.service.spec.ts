import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductLifecycleErrorCode } from '../../types/product-lifecycle-error-code.enum.js';
import { ProductLifecycleInvariantsServiceImpl } from '../product-lifecycle-invariants/product-lifecycle-invariants.implementation.service.js';
import { ProductLifecycleTransitionServiceImpl } from '../product-lifecycle-transition/product-lifecycle-transition.implementation.service.js';
import { ProductLifecycleReactivationServiceImpl } from './product-lifecycle-reactivation.implementation.service.js';

describe('ProductLifecycleReactivationServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const invariants = new ProductLifecycleInvariantsServiceImpl(productState);
  const lifecycleTransition = new ProductLifecycleTransitionServiceImpl(
    invariants,
    new ProductStateTransitionServiceImpl(stateInvariants),
  );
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
  const step = new ProductLifecycleReactivationServiceImpl(
    invariants,
    lifecycleTransition,
  );

  it.each<ProductStatus>(['INACTIVE'])(
    'moves a %s product to ACTIVE',
    (status) => {
      const current = productIn(status);
      const change = step.reactivateProduct(current);

      expect(change).toEqual({
        state: { ...current, status: 'ACTIVE' },
        action: 'REACTIVATE',
        previousStatus: status,
        newStatus: 'ACTIVE',
      });
      expect(Object.isFrozen(change)).toBe(true);
      expect(Object.isFrozen(change.state)).toBe(true);
      expect(current.status).toBe(status);
    },
  );

  it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'ARCHIVED'])(
    'rejects a %s product',
    (status) => {
      expect(() => step.reactivateProduct(productIn(status))).toThrow(
        errorWith(ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED),
      );
    },
  );

  it('rejects a product without a selling price', () => {
    expect(() => step.reactivateProduct(productIn('INACTIVE', 0))).toThrow(
      errorWith(ProductLifecycleErrorCode.SELLING_PRICE_REQUIRED),
    );
  });

  it('checks the status before readiness', () => {
    expect(() => step.reactivateProduct(productIn('ARCHIVED', 0))).toThrow(
      errorWith(ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED),
    );
  });

  it('rejects an invalid product state', () => {
    expect(() =>
      step.reactivateProduct({ ...productIn('INACTIVE'), name: '' }),
    ).toThrow(errorWith(ProductStateErrorCode.INVALID_NAME));
  });
});
