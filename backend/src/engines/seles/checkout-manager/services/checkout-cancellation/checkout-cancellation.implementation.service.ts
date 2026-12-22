import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { SaleLifecycleManagerService } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.interface.service.js';
import { CheckoutClosingService } from '../checkout-closing/checkout-closing.interface.service.js';
import { CheckoutStockReleaseService } from '../checkout-stock-release/checkout-stock-release.interface.service.js';
import { CheckoutCancellationService } from './checkout-cancellation.interface.service.js';

export class CheckoutCancellationServiceImpl extends CheckoutCancellationService {
  constructor(
    private readonly checkoutClosing: CheckoutClosingService,
    private readonly stockRelease: CheckoutStockReleaseService,
    private readonly saleLifecycle: SaleLifecycleManagerService,
  ) {
    super();
  }

  cancelCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult {
    // 1. checkout and sale
    this.checkoutClosing.validateCheckoutCanClose(sale, checkout);
    // 2. payment
    this.checkoutClosing.validatePaymentAllowsClosing(
      checkout,
      payment,
      'CANCELLED',
    );
    // 3. inventory
    const settlement = this.stockRelease.releaseStock(
      checkout,
      reservations,
      stocks,
    );
    // 4. sale
    const nextSale = this.saleLifecycle.cancelSale(sale, {
      saleId: sale.saleId,
    });
    // 5. checkout
    return Object.freeze({
      sale: nextSale,
      checkout: this.checkoutClosing.closeCheckout(checkout, 'CANCELLED'),
      stocks: settlement.stocks,
      reservations: settlement.reservations,
    });
  }
}
