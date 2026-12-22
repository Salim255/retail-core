import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CreatePaymentCommand } from '../types/create-payment-command.type.js';
import { PaymentCreationService } from './payment-creation/payment-creation.interface.service.js';
import { PaymentManagerService } from './payment-manager.interface.service.js';
import { PaymentRetrievalService } from './payment-retrieval/payment-retrieval.interface.service.js';

export class PaymentManagerServiceImpl extends PaymentManagerService {
  constructor(
    private readonly creation: PaymentCreationService,
    private readonly retrieval: PaymentRetrievalService,
  ) {
    super();
  }

  createPayment(
    command: CreatePaymentCommand,
    currentSale: SaleState,
    currentCheckout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): PaymentState {
    return this.creation.createPayment(
      command,
      currentSale,
      currentCheckout,
      existingPayments,
    );
  }

  findPaymentById(
    paymentId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined {
    return this.retrieval.findPaymentById(paymentId, payments);
  }

  getCheckoutPayments(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): readonly PaymentState[] {
    return this.retrieval.getCheckoutPayments(checkoutId, payments);
  }

  findSuccessfulCheckoutPayment(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined {
    return this.retrieval.findSuccessfulCheckoutPayment(checkoutId, payments);
  }
}
