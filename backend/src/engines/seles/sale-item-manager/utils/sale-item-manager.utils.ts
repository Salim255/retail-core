import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { ProposedSaleState } from '../../sale-state/types/proposed-sale-state.type.js';
import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleItemChangeResult } from '../types/sale-item-change-result.type.js';
import { SaleItemsClearResult } from '../types/sale-items-clear-result.type.js';

/** A string with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** A whole number of at least 1. */
export function isPositiveWholeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

/** The purchase line with this sale item id, or null. */
export function findSaleItemById(
  items: readonly SaleItemState[],
  saleItemId: string,
): SaleItemState | null {
  return items.find((item) => item.saleItemId === saleItemId) ?? null;
}

/** The purchase line for this product, or null (one line per product). */
export function findSaleItemByProductId(
  items: readonly SaleItemState[],
  productId: string,
): SaleItemState | null {
  return items.find((item) => item.productId === productId) ?? null;
}

/**
 * A new purchase line for a product, capturing its name, SKU and selling
 * price now, so later catalog changes do not alter the sale.
 */
export function buildSaleItemFromProduct(
  saleItemId: string,
  product: ProductState,
  quantity: number,
): SaleItemState {
  return {
    saleItemId,
    productId: product.productId,
    productName: product.name,
    sku: product.sku,
    quantity,
    unitPrice: product.sellingPrice,
  };
}

/** The items with one line's quantity replaced; order is kept. */
export function replaceSaleItemQuantity(
  items: readonly SaleItemState[],
  saleItemId: string,
  quantity: number,
): SaleItemState[] {
  return items.map((item) =>
    item.saleItemId === saleItemId ? { ...item, quantity } : item,
  );
}

/** The items without one line; order is kept. */
export function withoutSaleItem(
  items: readonly SaleItemState[],
  saleItemId: string,
): SaleItemState[] {
  return items.filter((item) => item.saleItemId !== saleItemId);
}

/** A proposal identical to the current sale except for its items. */
export function buildProposedSaleWithItems(
  current: SaleState,
  items: readonly SaleItemState[],
): ProposedSaleState {
  return {
    currency: current.currency,
    customerId: current.customerId,
    status: current.status,
    items,
  };
}

/** Builds the frozen result for one purchase line's change. */
export function buildSaleItemChangeResult(
  before: SaleState,
  after: SaleState,
  saleItemId: string,
): SaleItemChangeResult {
  const previous = findSaleItemById(before.items, saleItemId);
  const current = findSaleItemById(after.items, saleItemId);
  const line = (current ?? previous) as SaleItemState;
  return Object.freeze({
    state: after,
    saleItemId,
    productId: line.productId,
    previousQuantity: previous?.quantity ?? 0,
    quantity: current?.quantity ?? 0,
  });
}

/** Builds the frozen result of clearing a sale. */
export function buildSaleItemsClearResult(
  before: SaleState,
  after: SaleState,
): SaleItemsClearResult {
  return Object.freeze({ state: after, removedItems: before.items });
}
