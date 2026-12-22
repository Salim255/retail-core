import { SALE_PRICING_ERROR_MESSAGES } from '../constants/sale-pricing-calculator.constants.js';
import { SalePricingErrorCode } from '../types/sale-pricing-error-code.enum.js';

/** Thrown when a pricing request breaks a sale pricing rule. */
export class InvalidSalePricingRequestError extends Error {
  constructor(readonly code: SalePricingErrorCode) {
    super(SALE_PRICING_ERROR_MESSAGES[code]);
    this.name = 'InvalidSalePricingRequestError';
  }
}
