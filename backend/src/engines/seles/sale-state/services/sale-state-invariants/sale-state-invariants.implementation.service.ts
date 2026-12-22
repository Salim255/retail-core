import {
  CURRENCY_PATTERN,
  NON_EMPTY_SALE_STATUSES,
} from '../../constants/sale-state.constants.js';
import { InvalidSaleStateError } from '../../errors/sale-state.errors.js';
import {
  SaleItem,
  SaleState,
  SaleStateErrorCode,
} from '../../types/sale-state.types.js';
import {
  isNonBlankString,
  isPositiveWholeNumber,
  isSaleStatus,
  isValidMonetaryAmount,
} from '../../utils/sale-state.utils.js';
import { SaleStateInvariantsService } from './sale-state-invariants.interface.service.js';

export class SaleStateInvariantsServiceImpl extends SaleStateInvariantsService {
  validateSaleState(state: SaleState): void {
    this.assertStructure(state);
    this.assertItems(state.items);
    if (
      NON_EMPTY_SALE_STATUSES.includes(state.status) &&
      state.items.length === 0
    ) {
      this.fail(SaleStateErrorCode.EMPTY_COMPLETED_SALE);
    }
  }

  /** Object -> saleId -> locationId -> cashierId -> currency -> status -> items list. */
  private assertStructure(state: SaleState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(SaleStateErrorCode.INVALID_SALE_STATE);
    }
    if (!isNonBlankString(state.saleId)) {
      this.fail(SaleStateErrorCode.INVALID_SALE_ID);
    }
    if (!isNonBlankString(state.locationId)) {
      this.fail(SaleStateErrorCode.INVALID_LOCATION_ID);
    }
    if (!isNonBlankString(state.cashierId)) {
      this.fail(SaleStateErrorCode.INVALID_CASHIER_ID);
    }
    if (
      typeof state.currency !== 'string' ||
      !CURRENCY_PATTERN.test(state.currency)
    ) {
      this.fail(SaleStateErrorCode.INVALID_CURRENCY);
    }
    if (!isSaleStatus(state.status)) {
      this.fail(SaleStateErrorCode.INVALID_SALE_STATUS);
    }
    if (!Array.isArray(state.items)) {
      this.fail(SaleStateErrorCode.INVALID_SALE_ITEMS);
    }
  }

  /** Each item in order: object -> product -> quantity -> price; then no duplicates. */
  private assertItems(items: readonly SaleItem[]): void {
    const seenProducts = new Set<string>();
    for (const item of items) {
      if (typeof item !== 'object' || item === null) {
        this.fail(SaleStateErrorCode.INVALID_SALE_ITEM);
      }
      if (!isNonBlankString(item.productId)) {
        this.fail(SaleStateErrorCode.INVALID_ITEM_PRODUCT_ID);
      }
      if (!isPositiveWholeNumber(item.quantity)) {
        this.fail(SaleStateErrorCode.INVALID_ITEM_QUANTITY);
      }
      if (!isValidMonetaryAmount(item.unitPrice)) {
        this.fail(SaleStateErrorCode.INVALID_ITEM_UNIT_PRICE);
      }
      if (seenProducts.has(item.productId)) {
        this.fail(SaleStateErrorCode.DUPLICATE_ITEM_PRODUCT);
      }
      seenProducts.add(item.productId);
    }
  }

  private fail(code: SaleStateErrorCode): never {
    throw new InvalidSaleStateError(code);
  }
}
