import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { isValidSellingPrice } from '../../../product-state/utils/product-state.utils.js';
import {
  MINIMUM_SELLING_PRICE_IN_MINOR_UNITS,
  PRICE_LOCKED_PRODUCT_STATUSES,
} from '../../constants/pricing-manager.constants.js';
import { InvalidPricingError } from '../../errors/pricing-manager.errors.js';
import { PriceAdjustment } from '../../types/price-adjustment.type.js';
import { PricingErrorCode } from '../../types/pricing-error-code.enum.js';
import {
  isPositiveTwoDecimalNumber,
  isPriceAdjustmentDirection,
  isPriceAdjustmentMethod,
  toMinorUnits,
} from '../../utils/pricing-manager.utils.js';
import { PricingInvariantsService } from './pricing-invariants.interface.service.js';

export class PricingInvariantsServiceImpl extends PricingInvariantsService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  validateSellingPrice(price: number): void {
    if (typeof price !== 'number' || !Number.isFinite(price)) {
      this.reject(PricingErrorCode.INVALID_SELLING_PRICE);
    }
    if (toMinorUnits(price) < MINIMUM_SELLING_PRICE_IN_MINOR_UNITS) {
      this.reject(PricingErrorCode.PRICE_BELOW_MINIMUM);
    }
    if (!isValidSellingPrice(price)) {
      this.reject(PricingErrorCode.INVALID_SELLING_PRICE);
    }
  }

  validatePriceAdjustment(adjustment: PriceAdjustment): void {
    if (typeof adjustment !== 'object' || adjustment === null) {
      this.reject(PricingErrorCode.INVALID_PRICE_ADJUSTMENT);
    }
    if (!isPriceAdjustmentMethod(adjustment.method)) {
      this.reject(PricingErrorCode.INVALID_ADJUSTMENT_METHOD);
    }
    if (!isPriceAdjustmentDirection(adjustment.direction)) {
      this.reject(PricingErrorCode.INVALID_ADJUSTMENT_DIRECTION);
    }
    if (!isPositiveTwoDecimalNumber(adjustment.value)) {
      this.reject(PricingErrorCode.INVALID_ADJUSTMENT_VALUE);
    }
  }

  validateProductIsPriceable(state: ProductState): void {
    this.productState.validateProductState(state);
    if (PRICE_LOCKED_PRODUCT_STATUSES.includes(state.status)) {
      this.reject(PricingErrorCode.PRODUCT_ARCHIVED);
    }
  }

  private reject(code: PricingErrorCode): never {
    throw new InvalidPricingError(code);
  }
}
