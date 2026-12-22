import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-action.type.js';
import { ProductLifecycleActionsServiceImpl } from './product-lifecycle-actions.implementation.service.js';

describe('ProductLifecycleActionsServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const lifecycleActions = new ProductLifecycleActionsServiceImpl(
    new ProductStateServiceImpl(
      stateInvariants,
      new ProductStateCreationServiceImpl(stateInvariants),
      new ProductStateIdentityServiceImpl(stateInvariants),
      new ProductStateCapabilitiesServiceImpl(stateInvariants),
    ),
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

  it.each<[ProductStatus, number, ProductLifecycleAction[]]>([
    ['DRAFT', 1299.99, ['ACTIVATE', 'ARCHIVE']],
    ['DRAFT', 0, ['ARCHIVE']],
    ['ACTIVE', 1299.99, ['DEACTIVATE', 'ARCHIVE']],
    ['INACTIVE', 1299.99, ['REACTIVATE', 'ARCHIVE']],
    ['INACTIVE', 0, ['ARCHIVE']],
    ['ARCHIVED', 1299.99, []],
  ])('a %s product priced %s can: %o', (status, price, expected) => {
    const actions = lifecycleActions.getAvailableLifecycleActions(
      productIn(status, price),
    );
    expect(actions).toEqual(expected);
    expect(Object.isFrozen(actions)).toBe(true);
  });

  it('rejects an invalid product state', () => {
    expect(() =>
      lifecycleActions.getAvailableLifecycleActions({
        ...productIn('DRAFT'),
        currency: '',
      }),
    ).toThrow(
      expect.objectContaining({ code: ProductStateErrorCode.INVALID_CURRENCY }),
    );
  });
});
