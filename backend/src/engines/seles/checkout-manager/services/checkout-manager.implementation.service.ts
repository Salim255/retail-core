import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { CheckoutPreparationRequest } from '../types/checkout-preparation-request.type.js';
import { CheckoutPreparationResult } from '../types/checkout-preparation-result.type.js';
import { CheckoutState } from '../types/checkout-state.type.js';
import { CheckoutManagerService } from './checkout-manager.interface.service.js';
import { CheckoutPreparationService } from './checkout-preparation/checkout-preparation.interface.service.js';

export class CheckoutManagerServiceImpl extends CheckoutManagerService {
  constructor(private readonly preparation: CheckoutPreparationService) {
    super();
  }

  prepareCheckout(
    sale: SaleState,
    request: CheckoutPreparationRequest,
    products: readonly ProductState[],
    stocks: readonly StockState[],
    existingCheckouts: readonly CheckoutState[],
  ): CheckoutPreparationResult {
    return this.preparation.prepareCheckout(
      sale,
      request,
      products,
      stocks,
      existingCheckouts,
    );
  }
}
