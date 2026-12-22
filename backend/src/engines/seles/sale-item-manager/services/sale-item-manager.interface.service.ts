import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleItemAddition } from '../types/sale-item-addition.type.js';
import { SaleItemChangeResult } from '../types/sale-item-change-result.type.js';
import { SaleItemsClearResult } from '../types/sale-items-clear-result.type.js';

/**
 * Sale Item Manager: manages the products and quantities a customer
 * intends to purchase within an open sale. Sale State guarantees the sale
 * stays valid; the Sale Manager created it; the Sale Item Manager lets the
 * cashier populate it.
 *
 * It is the first Sales Engine component that uses the Product Catalog
 * (is the product sellable, at which name, SKU and price) and Inventory
 * (is enough stock available at the sale's location).
 *
 * Example: a customer arrives with milk, bread and coffee.
 *
 *   SAL-001  OPEN                       SAL-001  OPEN
 *   (empty)            EUR 0.00   ->    Milk    2 x EUR 1.50   EUR 3.00
 *                                       Bread   3 x EUR 1.20   EUR 3.60
 *                                       Coffee  1 x EUR 5.50   EUR 5.50
 *                                       Total                 EUR 12.10
 *
 * Every product addition, quantity change or removal goes through it:
 *
 *   Operation               Purpose
 *   addSaleItem             adds a product, or increases its line's quantity
 *   updateSaleItemQuantity  changes the quantity of an existing line
 *   removeSaleItem          removes one line
 *   clearSaleItems          removes all lines without cancelling the sale
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-item-invariants       the rules of every operation
 * - sale-item-addition         addSaleItem
 * - sale-item-quantity-update  updateSaleItemQuantity
 * - sale-item-removal          removeSaleItem
 * - sale-item-clearing         clearSaleItems
 *
 * One line per product; lines keep the name, SKU and price captured when
 * the product was added. Stock is checked, never reserved.
 *
 * Not responsible for (handled by other components):
 * - creating sales, customers (Sale Manager)
 * - checkout, payment, completion, cancellation
 * - reserving or deducting stock (Inventory, at checkout)
 * - looking up products or stock: the caller supplies them
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class SaleItemManagerService {
  /** @see SaleItemAdditionService.addSaleItem */
  abstract addSaleItem(
    sale: SaleState,
    request: SaleItemAddition,
    product: ProductState,
    stock: StockState,
  ): SaleItemChangeResult;

  /** @see SaleItemQuantityUpdateService.updateSaleItemQuantity */
  abstract updateSaleItemQuantity(
    sale: SaleState,
    saleItemId: string,
    quantity: number,
    stock: StockState,
  ): SaleItemChangeResult;

  /** @see SaleItemRemovalService.removeSaleItem */
  abstract removeSaleItem(
    sale: SaleState,
    saleItemId: string,
  ): SaleItemChangeResult;

  /** @see SaleItemClearingService.clearSaleItems */
  abstract clearSaleItems(sale: SaleState): SaleItemsClearResult;
}
