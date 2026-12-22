import { ProductStateCapabilitiesServiceImpl } from '../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../product-state/services/product-state.implementation.service.js';
import { ProductLifecycleErrorCode } from '../types/product-lifecycle-error-code.enum.js';
import { ProductLifecycleActionsServiceImpl } from './product-lifecycle-actions/product-lifecycle-actions.implementation.service.js';
import { ProductLifecycleInvariantsServiceImpl } from './product-lifecycle-invariants/product-lifecycle-invariants.implementation.service.js';
import { ProductLifecycleTransitionServiceImpl } from './product-lifecycle-transition/product-lifecycle-transition.implementation.service.js';
import { ProductLifecycleActivationServiceImpl } from './product-lifecycle-activation/product-lifecycle-activation.implementation.service.js';
import { ProductLifecycleDeactivationServiceImpl } from './product-lifecycle-deactivation/product-lifecycle-deactivation.implementation.service.js';
import { ProductLifecycleManagerServiceImpl } from './product-lifecycle-manager.implementation.service.js';
import { ProductLifecycleReactivationServiceImpl } from './product-lifecycle-reactivation/product-lifecycle-reactivation.implementation.service.js';
import { ProductLifecycleArchivalServiceImpl } from './product-lifecycle-archival/product-lifecycle-archival.implementation.service.js';

describe('ProductLifecycleManagerServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const invariants = new ProductLifecycleInvariantsServiceImpl(productState);
  const transition = new ProductLifecycleTransitionServiceImpl(
    invariants,
    new ProductStateTransitionServiceImpl(stateInvariants),
  );
  const lifecycle = new ProductLifecycleManagerServiceImpl(
    new ProductLifecycleActivationServiceImpl(invariants, transition),
    new ProductLifecycleDeactivationServiceImpl(transition),
    new ProductLifecycleReactivationServiceImpl(invariants, transition),
    new ProductLifecycleArchivalServiceImpl(transition),
    new ProductLifecycleActionsServiceImpl(productState),
  );

  it('takes a product from creation to archival', () => {
    const unpriced = productState.createProductState({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      name: 'Laptop 15 Pro',
      sellingPrice: 0,
      currency: 'EUR',
    });
    // Created is not sellable: it must be prepared first.
    expect(productState.canSellProduct(unpriced)).toBe(false);
    expect(lifecycle.getAvailableLifecycleActions(unpriced)).toEqual([
      'ARCHIVE',
    ]);
    expect(() => lifecycle.activateProduct(unpriced)).toThrow(
      expect.objectContaining({
        code: ProductLifecycleErrorCode.SELLING_PRICE_REQUIRED,
      }),
    );

    const prepared = { ...unpriced, sellingPrice: 1299.99 };
    const active = lifecycle.activateProduct(prepared).state;
    expect(productState.canSellProduct(active)).toBe(true);

    const disabled = lifecycle.deactivateProduct(active).state;
    expect(productState.canSellProduct(disabled)).toBe(false);
    expect(productState.canStockProduct(disabled)).toBe(true);

    const reactivated = lifecycle.reactivateProduct(disabled).state;
    expect(productState.canSellProduct(reactivated)).toBe(true);

    const archived = lifecycle.archiveProduct(reactivated);
    expect(archived).toMatchObject({
      action: 'ARCHIVE',
      previousStatus: 'ACTIVE',
      newStatus: 'ARCHIVED',
    });
    expect(lifecycle.getAvailableLifecycleActions(archived.state)).toEqual([]);
    expect(() => lifecycle.reactivateProduct(archived.state)).toThrow(
      expect.objectContaining({
        code: ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED,
      }),
    );
  });
});
