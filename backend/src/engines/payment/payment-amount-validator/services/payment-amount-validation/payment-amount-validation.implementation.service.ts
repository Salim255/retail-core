import { PaymentAmountInvariantsService } from '../payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountValidationService } from './payment-amount-validation.interface.service.js';

export class PaymentAmountValidationServiceImpl extends PaymentAmountValidationService {
  constructor(private readonly invariants: PaymentAmountInvariantsService) {
    super();
  }

  validateMonetaryAmount(amount: number): void {
    this.invariants.validateAmountIsNumber(amount);
    this.invariants.validateAmountIsWholeCents(amount);
    this.invariants.validateAmountIsSafe(amount);
    this.invariants.validateAmountIsNotNegative(amount);
  }

  validateRequiredAmount(requiredAmount: number): void {
    this.validateMonetaryAmount(requiredAmount);
    this.invariants.validateRequiredAmountIsPositive(requiredAmount);
  }
}
