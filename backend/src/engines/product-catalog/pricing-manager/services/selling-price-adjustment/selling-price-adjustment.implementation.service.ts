import { ProductState } from '../../../product-state/types/product-state.types.js';
import {
  PriceAdjustment,
  PriceChangeResult,
} from '../../types/pricing-manager.types.js';
import { PriceCalculationService } from '../price-calculation/price-calculation.interface.service.js';
import { PricingInvariantsService } from '../pricing-invariants/pricing-invariants.interface.service.js';
import { SellingPriceChangeService } from '../selling-price-change/selling-price-change.interface.service.js';
import { SellingPriceAdjustmentService } from './selling-price-adjustment.interface.service.js';

export class SellingPriceAdjustmentServiceImpl extends SellingPriceAdjustmentService {
  constructor(
    private readonly invariants: PricingInvariantsService,
    private readonly priceCalculation: PriceCalculationService,
    private readonly sellingPriceChange: SellingPriceChangeService,
  ) {
    super();
  }

  /** Adjustment -> priceable product -> calculate -> change. */
  adjustSellingPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): PriceChangeResult {
    this.invariants.validatePriceAdjustment(adjustment);
    this.invariants.validateProductIsPriceable(state);

    const adjustedPrice = this.priceCalculation.calculateAdjustedPrice(
      state,
      adjustment,
    );
    return this.sellingPriceChange.changeSellingPrice(state, adjustedPrice);
  }
}
