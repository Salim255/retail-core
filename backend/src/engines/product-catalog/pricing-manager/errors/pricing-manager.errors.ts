import { PRICING_ERROR_MESSAGES } from '../constants/pricing-manager.constants.js';
import { PricingErrorCode } from '../types/pricing-error-code.enum.js';

/** Thrown when a pricing operation breaks a rule. */
export class InvalidPricingError extends Error {
  constructor(readonly code: PricingErrorCode) {
    super(PRICING_ERROR_MESSAGES[code]);
    this.name = 'InvalidPricingError';
  }
}
