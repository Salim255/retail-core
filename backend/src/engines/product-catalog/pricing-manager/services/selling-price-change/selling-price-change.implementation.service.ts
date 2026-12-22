import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { PriceChangeResult } from '../../types/price-change-result.type.js';
import { buildPriceChangeResult } from '../../utils/pricing-manager.utils.js';
import { PricingInvariantsService } from '../pricing-invariants/pricing-invariants.interface.service.js';
import { SellingPriceChangeService } from './selling-price-change.interface.service.js';

export class SellingPriceChangeServiceImpl extends SellingPriceChangeService {
  constructor(
    private readonly invariants: PricingInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  /** Price -> priceable product -> Product State transition. */
  changeSellingPrice(
    state: ProductState,
    newSellingPrice: number,
  ): PriceChangeResult {
    this.invariants.validateSellingPrice(newSellingPrice);
    this.invariants.validateProductIsPriceable(state);

    const { productId: _productId, ...proposal } = state;
    const next = this.productStateTransition.transitionProductState(state, {
      ...proposal,
      sellingPrice: newSellingPrice,
    });
    return buildPriceChangeResult(state, next);
  }
}
