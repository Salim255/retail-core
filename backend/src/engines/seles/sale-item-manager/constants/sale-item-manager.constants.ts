import { SaleItemChangeErrorCode } from '../types/sale-item-change-error-code.enum.js';

export const SALE_ITEM_CHANGE_ERROR_MESSAGES: Readonly<
  Record<SaleItemChangeErrorCode, string>
> = Object.freeze({
  [SaleItemChangeErrorCode.INVALID_SALE_ITEM_ADDITION]:
    'A sale item addition must be an object with a sale item id and a quantity',
  [SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID]:
    'The sale item id must be a non-blank string',
  [SaleItemChangeErrorCode.INVALID_QUANTITY]:
    'The quantity must be a positive whole number',
  [SaleItemChangeErrorCode.SALE_NOT_OPEN]:
    'Purchase lines can only change while the sale is open',
  [SaleItemChangeErrorCode.SALE_ITEM_NOT_FOUND]:
    'The sale has no purchase line with this sale item id',
  [SaleItemChangeErrorCode.DUPLICATE_SALE_ITEM_ID]:
    'Another purchase line of this sale already uses this sale item id',
  [SaleItemChangeErrorCode.SALE_HAS_NO_ITEMS]:
    'The sale has no purchase lines to clear',
  [SaleItemChangeErrorCode.PRODUCT_NOT_SELLABLE]:
    'This product cannot be sold in its current status',
  [SaleItemChangeErrorCode.CURRENCY_MISMATCH]:
    'The product is priced in another currency than the sale',
  [SaleItemChangeErrorCode.STOCK_MISMATCH]:
    "The stock given is not this product's stock at the sale's location",
  [SaleItemChangeErrorCode.INSUFFICIENT_STOCK]:
    'Not enough stock is available at this location for the requested quantity',
});
