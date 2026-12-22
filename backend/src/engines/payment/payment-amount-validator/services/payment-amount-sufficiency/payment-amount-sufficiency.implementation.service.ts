import { NO_OUTSTANDING_AMOUNT } from '../../constants/payment-amount-validator.constants.js';
import { PaymentAmountInvariantsService } from '../payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountValidationService } from '../payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountSufficiencyService } from './payment-amount-sufficiency.interface.service.js';

export class PaymentAmountSufficiencyServiceImpl extends PaymentAmountSufficiencyService {
  constructor(
    private readonly invariants: PaymentAmountInvariantsService,
    private readonly validation: PaymentAmountValidationService,
  ) {
    super();
  }

  hasSufficientAmount(requiredAmount: number, providedAmount: number): boolean {
    this.validateAmounts(requiredAmount, providedAmount);
    return this.invariants.coversRequiredAmount(requiredAmount, providedAmount);
  }

  calculateOutstandingAmount(
    requiredAmount: number,
    providedAmount: number,
  ): number {
    this.validateAmounts(requiredAmount, providedAmount);
    return Math.max(NO_OUTSTANDING_AMOUNT, requiredAmount - providedAmount);
  }

  private validateAmounts(
    requiredAmount: number,
    providedAmount: number,
  ): void {
    this.validation.validateRequiredAmount(requiredAmount);
    this.validation.validateMonetaryAmount(providedAmount);
  }
}
