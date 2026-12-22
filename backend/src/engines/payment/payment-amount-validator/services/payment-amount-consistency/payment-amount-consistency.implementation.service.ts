import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';
import { PaymentAmountInvariantsService } from '../payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountValidationService } from '../payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountConsistencyService } from './payment-amount-consistency.interface.service.js';

export class PaymentAmountConsistencyServiceImpl extends PaymentAmountConsistencyService {
  constructor(
    private readonly invariants: PaymentAmountInvariantsService,
    private readonly validation: PaymentAmountValidationService,
  ) {
    super();
  }

  validatePaymentAmountConsistency(input: PaymentAmountConsistencyInput): void {
    this.invariants.validateConsistencyInput(input);
    this.invariants.validatePaymentMethod(input.method);
    this.invariants.validatePaymentStatus(input.status);
    this.validation.validateRequiredAmount(input.requiredAmount);
    this.validation.validateMonetaryAmount(input.receivedAmount);
    this.validation.validateMonetaryAmount(input.appliedAmount);
    this.validation.validateMonetaryAmount(input.changeAmount);
    this.invariants.validateAppliedDoesNotExceedRequired(input);
    this.invariants.validateSumIsSafe(input.appliedAmount, input.changeAmount);
    this.invariants.validateReceivedIsAccountedFor(input);
    this.invariants.validateCardHasNoChange(input);
    this.invariants.validateSuccessfulPaymentIsComplete(input);
    this.invariants.validateUnsuccessfulPaymentHasNoAmounts(input);
  }
}
