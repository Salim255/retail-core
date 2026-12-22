import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../types/checkout-closing-result.type.js';
import { CheckoutPreparationRequest } from '../types/checkout-preparation-request.type.js';
import { CheckoutPreparationResult } from '../types/checkout-preparation-result.type.js';
import { CheckoutState } from '../types/checkout-state.type.js';
import { CheckoutPaymentAssessment } from '../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutAbandonmentService } from './checkout-abandonment/checkout-abandonment.interface.service.js';
import { CheckoutCancellationService } from './checkout-cancellation/checkout-cancellation.interface.service.js';
import { CheckoutCompletionService } from './checkout-completion/checkout-completion.interface.service.js';
import { CheckoutManagerService } from './checkout-manager.interface.service.js';
import { CheckoutPreparationService } from './checkout-preparation/checkout-preparation.interface.service.js';

export class CheckoutManagerServiceImpl extends CheckoutManagerService {
  constructor(
    private readonly preparation: CheckoutPreparationService,
    private readonly completion: CheckoutCompletionService,
    private readonly abandonment: CheckoutAbandonmentService,
    private readonly cancellation: CheckoutCancellationService,
  ) {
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

  completeCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult {
    return this.completion.completeCheckout(
      sale,
      checkout,
      payment,
      reservations,
      stocks,
    );
  }

  abandonCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult {
    return this.abandonment.abandonCheckout(
      sale,
      checkout,
      payment,
      reservations,
      stocks,
    );
  }

  cancelCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult {
    return this.cancellation.cancelCheckout(
      sale,
      checkout,
      payment,
      reservations,
      stocks,
    );
  }
}
