import {
  DEFAULT_PAYMENT_CURRENCY,
  INITIAL_CONFIRMED_AMOUNT,
  INITIAL_PAYMENT_STATUS,
} from '../../constants/payment-state.constants.js';
import { InvalidPaymentStateError } from '../../errors/payment-state.errors.js';
import { CreatePaymentStateInput } from '../../types/create-payment-state-input.type.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import { PaymentStateInvariantsService } from '../payment-state-invariants/payment-state-invariants.interface.service.js';
import { PaymentStateCreationService } from './payment-state-creation.interface.service.js';

export class PaymentStateCreationServiceImpl extends PaymentStateCreationService {
  constructor(private readonly invariants: PaymentStateInvariantsService) {
    super();
  }

  createPaymentState(input: CreatePaymentStateInput): PaymentState {
    if (typeof input !== 'object' || input === null) {
      throw new InvalidPaymentStateError(
        PaymentStateErrorCode.INVALID_PAYMENT_STATE,
      );
    }
    const state: PaymentState = Object.freeze({
      paymentId: input.paymentId,
      saleId: input.saleId,
      checkoutId: input.checkoutId,
      method: input.method,
      currency: DEFAULT_PAYMENT_CURRENCY,
      requiredAmount: input.requiredAmount,
      receivedAmount: INITIAL_CONFIRMED_AMOUNT,
      appliedAmount: INITIAL_CONFIRMED_AMOUNT,
      changeAmount: INITIAL_CONFIRMED_AMOUNT,
      status: INITIAL_PAYMENT_STATUS,
    });
    this.invariants.validatePaymentState(state);
    return state;
  }
}
