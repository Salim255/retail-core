import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemAddition } from '../../types/sale-item-addition.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';
import {
  buildProposedSaleWithItems,
  buildSaleItemChangeResult,
  buildSaleItemFromProduct,
  findSaleItemByProductId,
  replaceSaleItemQuantity,
} from '../../utils/sale-item-manager.utils.js';
import { SaleItemInvariantsService } from '../sale-item-invariants/sale-item-invariants.interface.service.js';
import { SaleItemAdditionService } from './sale-item-addition.interface.service.js';

export class SaleItemAdditionServiceImpl extends SaleItemAdditionService {
  constructor(
    private readonly invariants: SaleItemInvariantsService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /**
   * Request -> sale open -> product sellable -> currency -> stock matches
   * -> new line id unique -> stock sufficient -> transition.
   */
  addSaleItem(
    sale: SaleState,
    request: SaleItemAddition,
    product: ProductState,
    stock: StockState,
  ): SaleItemChangeResult {
    this.invariants.validateSaleItemAddition(request);
    this.invariants.validateSaleIsOpen(sale);
    this.invariants.validateProductIsSellable(product);
    this.invariants.validateProductCurrency(sale, product);
    this.invariants.validateStockMatches(
      stock,
      product.productId,
      sale.locationId,
    );

    const existing = findSaleItemByProductId(sale.items, product.productId);
    if (existing === null) {
      this.invariants.validateSaleItemIdIsUnique(sale, request.saleItemId);
    }
    const quantity = (existing?.quantity ?? 0) + request.quantity;
    this.invariants.validateStockIsSufficient(stock, quantity);

    const items =
      existing === null
        ? [
            ...sale.items,
            buildSaleItemFromProduct(request.saleItemId, product, quantity),
          ]
        : replaceSaleItemQuantity(sale.items, existing.saleItemId, quantity);
    const next = this.saleStateTransition.transitionSaleState(
      sale,
      buildProposedSaleWithItems(sale, items),
    );
    return buildSaleItemChangeResult(
      sale,
      next,
      existing?.saleItemId ?? request.saleItemId,
    );
  }
}
