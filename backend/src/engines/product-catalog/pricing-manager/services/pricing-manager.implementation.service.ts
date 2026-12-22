import { ProductState } from '../../product-state/types/product-state.type.js';
import { PriceAdjustment } from '../types/price-adjustment.type.js';
import { PriceChangeResult } from '../types/price-change-result.type.js';
import { PriceCalculationService } from './price-calculation/price-calculation.interface.service.js';
import { PricingManagerService } from './pricing-manager.interface.service.js';
import { SellingPriceAdjustmentService } from './selling-price-adjustment/selling-price-adjustment.interface.service.js';
import { SellingPriceChangeService } from './selling-price-change/selling-price-change.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class PricingManagerServiceImpl extends PricingManagerService {
  constructor(
    private readonly sellingPriceChange: SellingPriceChangeService,
    private readonly sellingPriceAdjustment: SellingPriceAdjustmentService,
    private readonly priceCalculation: PriceCalculationService,
  ) {
    super();
  }

  changeSellingPrice(
    state: ProductState,
    newSellingPrice: number,
  ): PriceChangeResult {
    return this.sellingPriceChange.changeSellingPrice(state, newSellingPrice);
  }

  adjustSellingPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): PriceChangeResult {
    return this.sellingPriceAdjustment.adjustSellingPrice(state, adjustment);
  }

  calculateAdjustedPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): number {
    return this.priceCalculation.calculateAdjustedPrice(state, adjustment);
  }
}
