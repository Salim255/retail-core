import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleItemAddition } from '../types/sale-item-addition.type.js';
import { SaleItemChangeResult } from '../types/sale-item-change-result.type.js';
import { SaleItemsClearResult } from '../types/sale-items-clear-result.type.js';
import { SaleItemAdditionService } from './sale-item-addition/sale-item-addition.interface.service.js';
import { SaleItemClearingService } from './sale-item-clearing/sale-item-clearing.interface.service.js';
import { SaleItemManagerService } from './sale-item-manager.interface.service.js';
import { SaleItemQuantityUpdateService } from './sale-item-quantity-update/sale-item-quantity-update.interface.service.js';
import { SaleItemRemovalService } from './sale-item-removal/sale-item-removal.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class SaleItemManagerServiceImpl extends SaleItemManagerService {
  constructor(
    private readonly addition: SaleItemAdditionService,
    private readonly quantityUpdate: SaleItemQuantityUpdateService,
    private readonly removal: SaleItemRemovalService,
    private readonly clearing: SaleItemClearingService,
  ) {
    super();
  }

  addSaleItem(
    sale: SaleState,
    request: SaleItemAddition,
    product: ProductState,
    stock: StockState,
  ): SaleItemChangeResult {
    return this.addition.addSaleItem(sale, request, product, stock);
  }

  updateSaleItemQuantity(
    sale: SaleState,
    saleItemId: string,
    quantity: number,
    stock: StockState,
  ): SaleItemChangeResult {
    return this.quantityUpdate.updateSaleItemQuantity(
      sale,
      saleItemId,
      quantity,
      stock,
    );
  }

  removeSaleItem(sale: SaleState, saleItemId: string): SaleItemChangeResult {
    return this.removal.removeSaleItem(sale, saleItemId);
  }

  clearSaleItems(sale: SaleState): SaleItemsClearResult {
    return this.clearing.clearSaleItems(sale);
  }
}
