import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PriceAdjustment } from '../../types/pricing-manager.types.js';
import {
  applyPriceAdjustmentInMinorUnits,
  fromMinorUnits,
  toMinorUnits,
} from '../../utils/pricing-manager.utils.js';
import { PricingInvariantsService } from '../pricing-invariants/pricing-invariants.interface.service.js';
import { PriceCalculationService } from './price-calculation.interface.service.js';

export class PriceCalculationServiceImpl extends PriceCalculationService {
  constructor(
    private readonly invariants: PricingInvariantsService,
    private readonly productState: ProductStateService,
  ) {
    super();
  }

  /** Adjustment -> product state -> calculate in cents -> result price. */
  calculateAdjustedPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): number {
    this.invariants.validatePriceAdjustment(adjustment);
    this.productState.validateProductState(state);

    const adjustedPrice = fromMinorUnits(
      applyPriceAdjustmentInMinorUnits(
        toMinorUnits(state.sellingPrice),
        adjustment,
      ),
    );
    this.invariants.validateSellingPrice(adjustedPrice);
    return adjustedPrice;
  }
}
