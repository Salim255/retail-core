import { ProductState } from '../../product-state/types/product-state.type.js';

/** The outcome of a price change, in the product's currency. */
export interface PriceChangeResult {
  readonly state: ProductState;
  readonly previousPrice: number;
  readonly newPrice: number;
  /** newPrice - previousPrice: negative for a decrease, 0 if unchanged. */
  readonly priceDifference: number;
}
