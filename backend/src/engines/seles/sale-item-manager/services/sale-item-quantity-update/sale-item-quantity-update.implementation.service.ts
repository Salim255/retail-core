import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';
import {
  buildProposedSaleWithItems,
  buildSaleItemChangeResult,
  replaceSaleItemQuantity,
} from '../../utils/sale-item-manager.utils.js';
import { SaleItemInvariantsService } from '../sale-item-invariants/sale-item-invariants.interface.service.js';
import { SaleItemQuantityUpdateService } from './sale-item-quantity-update.interface.service.js';

export class SaleItemQuantityUpdateServiceImpl extends SaleItemQuantityUpdateService {
  constructor(
    private readonly invariants: SaleItemInvariantsService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /** Quantity -> sale open -> line exists -> stock matches -> stock sufficient -> transition. */
  updateSaleItemQuantity(
    sale: SaleState,
    saleItemId: string,
    quantity: number,
    stock: StockState,
  ): SaleItemChangeResult {
    this.invariants.validateQuantity(quantity);
    this.invariants.validateSaleIsOpen(sale);
    const item = this.invariants.validateSaleItemExists(sale, saleItemId);
    this.invariants.validateStockMatches(
      stock,
      item.productId,
      sale.locationId,
    );
    if (quantity > item.quantity) {
      this.invariants.validateStockIsSufficient(stock, quantity);
    }

    const next = this.saleStateTransition.transitionSaleState(
      sale,
      buildProposedSaleWithItems(
        sale,
        replaceSaleItemQuantity(sale.items, saleItemId, quantity),
      ),
    );
    return buildSaleItemChangeResult(sale, next, saleItemId);
  }
}
