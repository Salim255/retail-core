import { SalePricingErrorCode } from '../types/sale-pricing-error-code.enum.js';

export const SALE_PRICING_ERROR_MESSAGES: Readonly<
  Record<SalePricingErrorCode, string>
> = Object.freeze({
  [SalePricingErrorCode.INVALID_SALE_ITEM_ID]:
    'The sale item id must be a non-blank string',
  [SalePricingErrorCode.SALE_ITEM_NOT_FOUND]:
    'The sale has no purchase line with this sale item id',
});
