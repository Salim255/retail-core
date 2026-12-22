import { ProductStateCapabilitiesServiceImpl } from '../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../product-state/types/product-state-error-code.enum.js';
import { PricingErrorCode } from '../types/pricing-error-code.enum.js';
import { PricingInvariantsServiceImpl } from './pricing-invariants/pricing-invariants.implementation.service.js';
import { PriceCalculationServiceImpl } from './price-calculation/price-calculation.implementation.service.js';
import { PricingManagerServiceImpl } from './pricing-manager.implementation.service.js';
import { SellingPriceAdjustmentServiceImpl } from './selling-price-adjustment/selling-price-adjustment.implementation.service.js';
import { SellingPriceChangeServiceImpl } from './selling-price-change/selling-price-change.implementation.service.js';

describe('PricingManagerServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const invariants = new PricingInvariantsServiceImpl(productState);
  const calculation = new PriceCalculationServiceImpl(invariants, productState);
  const change = new SellingPriceChangeServiceImpl(invariants, transition);
  const pricingManager = new PricingManagerServiceImpl(
    change,
    new SellingPriceAdjustmentServiceImpl(invariants, calculation, change),
    calculation,
  );
  const errorWith = (code: PricingErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });

  it('prices a product through its life', () => {
    const draft: ProductState = productState.createProductState({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      name: 'Laptop 15 Pro',
      sellingPrice: 0,
      currency: 'EUR',
    });

    const priced = pricingManager.changeSellingPrice(draft, 1299.99).state;
    const active = transition.transitionProductState(priced, {
      ...priced,
      status: 'ACTIVE',
    });

    const sale = {
      method: 'PERCENTAGE',
      direction: 'DECREASE',
      value: 20,
    } as const;
    expect(pricingManager.calculateAdjustedPrice(active, sale)).toBe(1039.99);
    expect(active.sellingPrice).toBe(1299.99);

    const onSale = pricingManager.adjustSellingPrice(active, sale);
    expect(onSale.newPrice).toBe(1039.99);
    expect(onSale.priceDifference).toBe(-260);

    const archived = transition.transitionProductState(onSale.state, {
      ...onSale.state,
      status: 'ARCHIVED',
    });
    expect(() => pricingManager.changeSellingPrice(archived, 999)).toThrow(
      errorWith(PricingErrorCode.PRODUCT_ARCHIVED),
    );
  });
});
