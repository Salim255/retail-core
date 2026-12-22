import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import {
  filterCheckoutPayments,
  isSuccessfulPayment,
} from '../../utils/payment-manager.utils.js';
import { PaymentManagerInvariantsService } from '../payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentRetrievalService } from './payment-retrieval.interface.service.js';

export class PaymentRetrievalServiceImpl extends PaymentRetrievalService {
  constructor(private readonly invariants: PaymentManagerInvariantsService) {
    super();
  }

  findPaymentById(
    paymentId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined {
    this.invariants.validatePaymentId(paymentId);
    this.invariants.validatePaymentCollection(payments);
    return payments.find((payment) => payment.paymentId === paymentId);
  }

  getCheckoutPayments(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): readonly PaymentState[] {
    this.invariants.validateCheckoutId(checkoutId);
    this.invariants.validatePaymentCollection(payments);
    return Object.freeze([...filterCheckoutPayments(payments, checkoutId)]);
  }

  findSuccessfulCheckoutPayment(
    checkoutId: string,
    payments: readonly PaymentState[],
  ): PaymentState | undefined {
    const checkoutPayments = this.getCheckoutPayments(checkoutId, payments);
    this.invariants.validateAtMostOneSuccessfulPayment(checkoutPayments);
    return checkoutPayments.find(isSuccessfulPayment);
  }
}
