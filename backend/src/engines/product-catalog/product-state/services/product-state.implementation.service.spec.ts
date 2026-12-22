import { ProductStateCapabilitiesServiceImpl } from './product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from './product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from './product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from './product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from './product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from './product-state.implementation.service.js';

describe('ProductStateServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    invariants,
    new ProductStateCreationServiceImpl(invariants),
    new ProductStateIdentityServiceImpl(invariants),
    new ProductStateCapabilitiesServiceImpl(invariants),
  );
  const transition = new ProductStateTransitionServiceImpl(invariants);

  it('follows a product from definition to archive', () => {
    const draft = productState.createProductState({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      name: 'Laptop 15 Pro',
      sellingPrice: 1299.99,
      currency: 'EUR',
    });
    expect(productState.canStockProduct(draft)).toBe(false);

    const active = transition.transitionProductState(draft, {
      ...draft,
      status: 'ACTIVE',
    });
    expect(productState.getProductCapabilities(active)).toEqual({
      canBeStocked: true,
      canBeSold: true,
      canBePurchased: true,
    });

    const inactive = transition.transitionProductState(active, {
      ...active,
      status: 'INACTIVE',
    });
    expect(productState.canStockProduct(inactive)).toBe(true);
    expect(productState.canSellProduct(inactive)).toBe(false);

    const archived = transition.transitionProductState(inactive, {
      ...inactive,
      status: 'ARCHIVED',
    });
    expect(productState.getProductCapabilities(archived)).toEqual({
      canBeStocked: false,
      canBeSold: false,
      canBePurchased: false,
    });
    expect(() => productState.validateProductState(archived)).not.toThrow();
    expect(productState.getProductIdentity(archived)).toEqual(
      productState.getProductIdentity(draft),
    );
  });

  it('does not expose transitions', () => {
    expect('transitionProductState' in productState).toBe(false);
  });
});
