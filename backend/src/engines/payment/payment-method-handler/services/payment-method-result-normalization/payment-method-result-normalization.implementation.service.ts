import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { UNCONFIRMED_AMOUNT } from '../../constants/payment-method-handler.constants.js';
import { PaymentMethodOutcome } from '../../types/payment-method-outcome.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodInvariantsService } from '../payment-method-invariants/payment-method-invariants.interface.service.js';
import {
  ConfirmedPaymentAmounts,
  PaymentMethodResultNormalizationService,
} from './payment-method-result-normalization.interface.service.js';

const NO_CONFIRMED_AMOUNTS: ConfirmedPaymentAmounts = Object.freeze({
  receivedAmount: UNCONFIRMED_AMOUNT,
  appliedAmount: UNCONFIRMED_AMOUNT,
  changeAmount: UNCONFIRMED_AMOUNT,
});

export class PaymentMethodResultNormalizationServiceImpl extends PaymentMethodResultNormalizationService {
  constructor(private readonly invariants: PaymentMethodInvariantsService) {
    super();
  }

  normalizeSucceeded(
    payment: PaymentState,
    amounts: ConfirmedPaymentAmounts,
  ): PaymentMethodResult {
    return this.normalize(payment, 'SUCCEEDED', amounts, null);
  }

  normalizeFailed(payment: PaymentState, reason: string): PaymentMethodResult {
    return this.normalize(payment, 'FAILED', NO_CONFIRMED_AMOUNTS, reason);
  }

  normalizeUncertain(
    payment: PaymentState,
    reason: string,
  ): PaymentMethodResult {
    return this.normalize(payment, 'UNCERTAIN', NO_CONFIRMED_AMOUNTS, reason);
  }

  private normalize(
    payment: PaymentState,
    outcome: PaymentMethodOutcome,
    amounts: ConfirmedPaymentAmounts,
    reason: string | null,
  ): PaymentMethodResult {
    const result: PaymentMethodResult = Object.freeze({
      paymentId: payment.paymentId,
      saleId: payment.saleId,
      checkoutId: payment.checkoutId,
      method: payment.method,
      currency: payment.currency,
      requiredAmount: payment.requiredAmount,
      outcome,
      receivedAmount: amounts.receivedAmount,
      appliedAmount: amounts.appliedAmount,
      changeAmount: amounts.changeAmount,
      reason,
    });
    this.invariants.validateResultMatchesPayment(payment, result);
    this.invariants.validateResultOutcome(result);
    this.invariants.validateResultAmounts(result);
    this.invariants.validateSuccessfulResultAmounts(result);
    this.invariants.validateCardResultHasNoChange(result);
    this.invariants.validateUnsuccessfulResultHasNoAmounts(result);
    this.invariants.validateResultReason(result);
    return result;
  }
}
