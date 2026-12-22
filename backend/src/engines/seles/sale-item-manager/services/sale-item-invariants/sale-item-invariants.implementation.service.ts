import { InventoryAvailabilityService } from '../../../../inventory/inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateService } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductStateService } from '../../../../product-catalog/product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { MODIFIABLE_SALE_STATUSES } from '../../../sale-state/constants/sale-state.constants.js';
import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { InvalidSaleItemChangeError } from '../../errors/sale-item-manager.errors.js';
import { SaleItemAddition } from '../../types/sale-item-addition.type.js';
import { SaleItemChangeErrorCode } from '../../types/sale-item-change-error-code.enum.js';
import {
  findSaleItemById,
  isNonBlankString,
  isPositiveWholeNumber,
} from '../../utils/sale-item-manager.utils.js';
import { SaleItemInvariantsService } from './sale-item-invariants.interface.service.js';

export class SaleItemInvariantsServiceImpl extends SaleItemInvariantsService {
  constructor(
    private readonly saleState: SaleStateService,
    private readonly productState: ProductStateService,
    private readonly stockState: InventoryStockStateService,
    private readonly availability: InventoryAvailabilityService,
  ) {
    super();
  }

  validateSaleItemAddition(request: SaleItemAddition): void {
    if (typeof request !== 'object' || request === null) {
      this.fail(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ADDITION);
    }
    if (!isNonBlankString(request.saleItemId)) {
      this.fail(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID);
    }
    this.validateQuantity(request.quantity);
  }

  validateQuantity(quantity: number): void {
    if (!isPositiveWholeNumber(quantity)) {
      this.fail(SaleItemChangeErrorCode.INVALID_QUANTITY);
    }
  }

  validateSaleIsOpen(sale: SaleState): void {
    this.saleState.validateSaleState(sale);
    if (!MODIFIABLE_SALE_STATUSES.includes(sale.status)) {
      this.fail(SaleItemChangeErrorCode.SALE_NOT_OPEN);
    }
  }

  validateSaleItemExists(sale: SaleState, saleItemId: string): SaleItemState {
    if (!isNonBlankString(saleItemId)) {
      this.fail(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID);
    }
    const item = findSaleItemById(sale.items, saleItemId);
    if (item === null) {
      this.fail(SaleItemChangeErrorCode.SALE_ITEM_NOT_FOUND);
    }
    return item;
  }

  validateSaleItemIdIsUnique(sale: SaleState, saleItemId: string): void {
    if (findSaleItemById(sale.items, saleItemId) !== null) {
      this.fail(SaleItemChangeErrorCode.DUPLICATE_SALE_ITEM_ID);
    }
  }

  validateSaleHasItems(sale: SaleState): void {
    if (sale.items.length === 0) {
      this.fail(SaleItemChangeErrorCode.SALE_HAS_NO_ITEMS);
    }
  }

  validateProductIsSellable(product: ProductState): void {
    this.productState.validateProductState(product);
    if (!this.productState.canSellProduct(product)) {
      this.fail(SaleItemChangeErrorCode.PRODUCT_NOT_SELLABLE);
    }
  }

  validateProductCurrency(sale: SaleState, product: ProductState): void {
    if (product.currency !== sale.currency) {
      this.fail(SaleItemChangeErrorCode.CURRENCY_MISMATCH);
    }
  }

  validateStockMatches(
    stock: StockState,
    productId: string,
    locationId: string,
  ): void {
    this.stockState.validateStockState(stock);
    if (stock.productId !== productId || stock.locationId !== locationId) {
      this.fail(SaleItemChangeErrorCode.STOCK_MISMATCH);
    }
  }

  validateStockIsSufficient(stock: StockState, quantity: number): void {
    if (!this.availability.hasSufficientStock(stock, quantity)) {
      this.fail(SaleItemChangeErrorCode.INSUFFICIENT_STOCK);
    }
  }

  private fail(code: SaleItemChangeErrorCode): never {
    throw new InvalidSaleItemChangeError(code);
  }
}
