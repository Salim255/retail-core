import { ProductStatus } from '../types/product-state.types.js';
import { ProductStateCapabilitiesServiceImpl } from './product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from './product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from './product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from './product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from './product-state.implementation.service.js';

describe('ProductStateServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    invariants,
    new ProductStateCreationServiceImpl(invariants),
    new ProductStateCapabilitiesServiceImpl(invariants),
  );
  const transition = new ProductStateTransitionServiceImpl(invariants);

  it('follows a product from definition to discontinuation', () => {
    const draft = productState.createProductState({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      name: 'Laptop 15 Pro',
    });
    expect(productState.canStockProduct(draft)).toBe(false);

    const active = transition.transitionProductState(draft, {
      ...draft,
      status: ProductStatus.ACTIVE,
    });
    expect(productState.getProductCapabilities(active)).toEqual({
      canBeStocked: true,
      canBeSold: true,
      canBePurchased: true,
    });

    const discontinued = transition.transitionProductState(active, {
      ...active,
      status: ProductStatus.DISCONTINUED,
    });
    expect(productState.canSellProduct(discontinued)).toBe(true);
    expect(productState.canPurchaseProduct(discontinued)).toBe(false);
    expect(() => productState.validateProductState(discontinued)).not.toThrow();
  });

  it('does not expose transitions', () => {
    expect('transitionProductState' in productState).toBe(false);
  });
});
