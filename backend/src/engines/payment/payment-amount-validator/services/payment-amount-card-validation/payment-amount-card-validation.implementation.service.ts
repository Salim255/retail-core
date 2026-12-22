import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';
import { PaymentAmountInvariantsService } from '../payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountValidationService } from '../payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountCardValidationService } from './payment-amount-card-validation.interface.service.js';

export class PaymentAmountCardValidationServiceImpl extends PaymentAmountCardValidationService {
  constructor(
    private readonly invariants: PaymentAmountInvariantsService,
    private readonly validation: PaymentAmountValidationService,
  ) {
    super();
  }

  validateCardPaymentAmount(input: CardAmountValidationInput): void {
    this.invariants.validateCardAmountInput(input);
    this.validation.validateRequiredAmount(input.requiredAmount);
    this.validation.validateMonetaryAmount(input.chargedAmount);
    this.invariants.validateCurrencyIsSupported(input.requiredCurrency);
    this.invariants.validateChargedCurrencyMatches(input);
    this.invariants.validateChargedAmountMatches(input);
  }
}
