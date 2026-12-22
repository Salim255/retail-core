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
import { ProductLifecycleArchivalServiceImpl } from './product-lifecycle-archival.implementation.service.js';

describe('ProductLifecycleArchivalServiceImpl', () => {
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
  const step = new ProductLifecycleArchivalServiceImpl(lifecycleTransition);

  it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'INACTIVE'])(
    'moves a %s product to ARCHIVED',
    (status) => {
      const current = productIn(status);
      const change = step.archiveProduct(current);

      expect(change).toEqual({
        state: { ...current, status: 'ARCHIVED' },
        action: 'ARCHIVE',
        previousStatus: status,
        newStatus: 'ARCHIVED',
      });
      expect(Object.isFrozen(change)).toBe(true);
      expect(Object.isFrozen(change.state)).toBe(true);
      expect(current.status).toBe(status);
    },
  );

  it.each<ProductStatus>(['ARCHIVED'])('rejects a %s product', (status) => {
    expect(() => step.archiveProduct(productIn(status))).toThrow(
      errorWith(ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED),
    );
  });

  it('does not require a selling price', () => {
    expect(step.archiveProduct(productIn('ACTIVE', 0)).newStatus).toBe(
      'ARCHIVED',
    );
  });

  it('rejects an invalid product state', () => {
    expect(() =>
      step.archiveProduct({ ...productIn('ACTIVE'), name: '' }),
    ).toThrow(errorWith(ProductStateErrorCode.INVALID_NAME));
  });
});
