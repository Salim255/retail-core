import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { SaleLifecycleManagerService } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.interface.service.js';
import { PaymentEvidence } from '../../types/payment-evidence.type.js';
import { CheckoutClosingService } from '../checkout-closing/checkout-closing.interface.service.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutStockFulfillmentService } from '../checkout-stock-fulfillment/checkout-stock-fulfillment.interface.service.js';
import { CheckoutCompletionService } from './checkout-completion.interface.service.js';

export class CheckoutCompletionServiceImpl extends CheckoutCompletionService {
  constructor(
    private readonly invariants: CheckoutInvariantsService,
    private readonly checkoutClosing: CheckoutClosingService,
    private readonly stockFulfillment: CheckoutStockFulfillmentService,
    private readonly saleLifecycle: SaleLifecycleManagerService,
  ) {
    super();
  }

  completeCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: PaymentEvidence,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult {
    // 1. checkout and sale
    this.checkoutClosing.validateCheckoutCanClose(sale, checkout);
    // 2. payment evidence
    this.invariants.validatePaymentEvidence(payment);
    this.invariants.validatePaymentIsForCheckout(checkout, payment);
    this.invariants.validatePaymentSucceeded(payment);
    this.invariants.validatePaymentCurrency(checkout, payment);
    this.invariants.validatePaymentAmount(checkout, payment);
    // 3. inventory
    const settlement = this.stockFulfillment.fulfillStock(
      checkout,
      reservations,
      stocks,
    );
    // 4. sale
    const completedSale = this.saleLifecycle.completeSale(sale, {
      saleId: sale.saleId,
    });
    // 5. checkout
    return Object.freeze({
      sale: completedSale,
      checkout: this.checkoutClosing.closeCheckout(checkout, 'COMPLETED'),
      stocks: settlement.stocks,
      reservations: settlement.reservations,
    });
  }
}
